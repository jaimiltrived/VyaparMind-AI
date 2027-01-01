package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.RegisterRequest;
import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.DTO.VerifyEmailRequest;
import com.example.VyaparMind.DTOMapper.AuthMapper;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.TokenType;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserActionToken;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.Repository.UserActionTokenRepository;
import com.example.VyaparMind.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserActionTokenRepository userActionTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final EmailService emailService;
    private final AuthMapper authMapper;

    @Value("${app.verification.token-expiry-hours:24}")
    private long tokenExpiryHours;

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public RegisterResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            log.warn("Registration rejected due to duplicate email: {}", normalizedEmail);
            throw new BusinessLogicException(ErrorCode.DUPLICATE, "An account with this email already exists");
        }

        Role assignedRole = request.role() != null ? request.role() : Role.BUSINESS_OWNER;

        User user = User.builder()
                .name(request.name().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(assignedRole)
                .status(UserStatus.PENDING_VERIFICATION)
                .build();

        User savedUser = userRepository.save(user);

        String rawToken = tokenService.generateRawToken();
        String tokenHash = tokenService.hashToken(rawToken);
        Instant expiresAt = Instant.now().plus(tokenExpiryHours, ChronoUnit.HOURS);

        UserActionToken verificationToken = UserActionToken.builder()
                .user(savedUser)
                .type(TokenType.EMAIL_VERIFICATION)
                .tokenHash(tokenHash)
                .expiresAt(expiresAt)
                .build();

        userActionTokenRepository.save(verificationToken);
        emailService.sendVerificationEmail(savedUser.getEmail(), savedUser.getName(), rawToken);

        log.info("Registered userId={} with role={} and status={}",
                savedUser.getId(), savedUser.getRole(), savedUser.getStatus());

        return authMapper.toRegisterResponse(savedUser);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void verifyEmail(VerifyEmailRequest request) {
        String tokenHash = tokenService.hashToken(request.token().trim());

        UserActionToken actionToken = userActionTokenRepository
                .findByTokenHashAndType(tokenHash, TokenType.EMAIL_VERIFICATION)
                .orElseThrow(() -> new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Invalid verification token"));

        Instant now = Instant.now();
        if (actionToken.isUsed()) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Verification token has already been used");
        }
        if (actionToken.isExpired(now)) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Verification token has expired");
        }

        actionToken.setUsedAt(now);
        userActionTokenRepository.save(actionToken);

        User user = actionToken.getUser();
        user.setStatus(UserStatus.ACTIVE);
        userRepository.save(user);

        log.info("Verified email for userId={}", user.getId());
    }
}
