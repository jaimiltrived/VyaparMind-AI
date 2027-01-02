package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.AuthMeResponse;
import com.example.VyaparMind.DTO.AuthSessionResponse;
import com.example.VyaparMind.DTO.ChangePasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordResponse;
import com.example.VyaparMind.DTO.LoginRequest;
import com.example.VyaparMind.DTO.LoginResponse;
import com.example.VyaparMind.DTO.RefreshResponse;
import com.example.VyaparMind.DTO.RegisterRequest;
import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.DTO.ResetPasswordRequest;
import com.example.VyaparMind.DTO.UpdateProfileRequest;
import com.example.VyaparMind.DTO.UserBusinessSummary;
import com.example.VyaparMind.DTO.VerifyEmailRequest;
import com.example.VyaparMind.DTO.VerifyOtpRequest;
import com.example.VyaparMind.DTO.VerifyOtpResponse;
import com.example.VyaparMind.DTOMapper.AuthMapper;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.PasswordResetOtp;
import com.example.VyaparMind.Entity.RefreshToken;
import com.example.VyaparMind.Entity.ResetPasswordToken;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.TokenType;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserActionToken;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.GlobalExceptionHandler.ResourceNotFoundException;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import com.example.VyaparMind.Repository.PasswordResetOtpRepository;
import com.example.VyaparMind.Repository.RefreshTokenRepository;
import com.example.VyaparMind.Repository.ResetPasswordTokenRepository;
import com.example.VyaparMind.Repository.UserActionTokenRepository;
import com.example.VyaparMind.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final UserActionTokenRepository userActionTokenRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final ResetPasswordTokenRepository resetPasswordTokenRepository;
    private final BusinessMembershipRepository businessMembershipRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final JwtService jwtService;
    private final ApplicationEventPublisher eventPublisher;
    private final AuthMapper authMapper;

    @Value("${app.verification.token-expiry-hours:24}")
    private long tokenExpiryHours;

    @Value("${app.jwt.refresh-expiration-days:7}")
    private long refreshExpirationDays;

    @Value("${app.auth.otp-expiry-minutes:10}")
    private long otpExpiryMinutes;

    @Value("${app.auth.otp-max-attempts:5}")
    private int otpMaxAttempts;

    @Value("${app.auth.otp-lock-minutes:15}")
    private long otpLockMinutes;

    @Value("${app.auth.reset-token-expiry-minutes:15}")
    private long resetTokenExpiryMinutes;

    @Value("${app.auth.login-max-attempts:5}")
    private int loginMaxAttempts;

    @Value("${app.auth.login-lock-minutes:15}")
    private long loginLockMinutes;

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public RegisterResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            log.warn("Registration rejected due to duplicate email");
            throw new BusinessLogicException(ErrorCode.DUPLICATE, "An account with this email already exists");
        }

        Role assignedRole = request.role() != null ? request.role() : Role.EMPLOYEE;
        if (assignedRole == Role.BUSINESS_OWNER || assignedRole == Role.BUSINESS_ADMIN) {
            throw new BusinessLogicException(
                    ErrorCode.FORBIDDEN,
                    "Cannot self-assign privileged role during public registration"
            );
        }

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
        eventPublisher.publishEvent(
                new EmailEvents.VerificationEmailEvent(savedUser.getEmail(), savedUser.getName(), rawToken)
        );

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

    @Override
    @Transactional(
            propagation = Propagation.REQUIRED,
            isolation = Isolation.READ_COMMITTED,
            noRollbackFor = BusinessLogicException.class
    )
    public LoginResult login(LoginRequest request, String userAgent) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        Instant now = Instant.now();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BusinessLogicException(ErrorCode.BAD_CREDENTIALS, "Invalid email or password"));

        if (user.isTemporarilyLocked(now)) {
            throw new BusinessLogicException(
                    ErrorCode.ACCOUNT_LOCKED,
                    "Account is temporarily blocked. Please try again later."
            );
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            int updatedAttempts = user.getFailedLoginAttempts() + 1;
            user.setFailedLoginAttempts(updatedAttempts);
            if (updatedAttempts >= loginMaxAttempts) {
                user.setLockedUntil(now.plus(loginLockMinutes, ChronoUnit.MINUTES));
                userRepository.save(user);
                log.warn("Temporarily blocked userId={} for {} minutes after {} failed login attempts",
                        user.getId(), loginLockMinutes, updatedAttempts);
                throw new BusinessLogicException(
                        ErrorCode.ACCOUNT_LOCKED,
                        "Too many failed login attempts. Account temporarily blocked."
                );
            }
            userRepository.save(user);
            log.warn("Failed login attempt {} of {} for userId={}", updatedAttempts, loginMaxAttempts, user.getId());
            throw new BusinessLogicException(ErrorCode.BAD_CREDENTIALS, "Invalid email or password");
        }

        validateUserCanAuthenticate(user);

        if (user.getFailedLoginAttempts() > 0 || user.getLockedUntil() != null) {
            user.setFailedLoginAttempts(0);
            user.setLockedUntil(null);
            userRepository.save(user);
        }

        String accessToken = jwtService.generateAccessToken(user);
        String familyId = UUID.randomUUID().toString();
        String rawRefreshToken = issueRefreshToken(user, familyId, userAgent, now);

        log.info("User logged in userId={} role={}", user.getId(), user.getRole());

        LoginResponse response = new LoginResponse(
                accessToken,
                jwtService.getAccessExpirationSeconds(),
                authMapper.toAuthUserSummary(user)
        );
        return new LoginResult(response, rawRefreshToken);
    }

    @Override
    @Transactional(
            propagation = Propagation.REQUIRED,
            isolation = Isolation.READ_COMMITTED,
            noRollbackFor = BusinessLogicException.class
    )
    public RefreshResult refresh(String rawRefreshToken, String userAgent) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new BusinessLogicException(ErrorCode.UNAUTHENTICATED, "Refresh token is missing");
        }

        String tokenHash = tokenService.hashToken(rawRefreshToken.trim());
        RefreshToken storedToken = refreshTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BusinessLogicException(ErrorCode.UNAUTHENTICATED, "Invalid refresh token"));

        Instant now = Instant.now();

        if (storedToken.isRevoked()) {
            refreshTokenRepository.revokeAllByFamilyId(storedToken.getFamilyId(), now);
            log.warn("Refresh token reuse detected for familyId={}; revoked session", storedToken.getFamilyId());
            throw new BusinessLogicException(ErrorCode.UNAUTHENTICATED, "Refresh token reuse detected");
        }

        if (storedToken.isExpired(now)) {
            storedToken.setRevokedAt(now);
            refreshTokenRepository.save(storedToken);
            throw new BusinessLogicException(ErrorCode.UNAUTHENTICATED, "Refresh token has expired");
        }

        User user = storedToken.getUser();
        if (user.getStatus() != UserStatus.ACTIVE) {
            refreshTokenRepository.revokeAllByFamilyId(storedToken.getFamilyId(), now);
            throw new BusinessLogicException(ErrorCode.UNAUTHENTICATED, "Account is not active");
        }

        storedToken.setRevokedAt(now);
        storedToken.setLastUsedAt(now);
        refreshTokenRepository.save(storedToken);

        String newRawRefreshToken = issueRefreshToken(user, storedToken.getFamilyId(), userAgent, now);
        String newAccessToken = jwtService.generateAccessToken(user);

        log.info("Rotated refresh token for userId={} familyId={}", user.getId(), storedToken.getFamilyId());

        RefreshResponse response = new RefreshResponse(newAccessToken, jwtService.getAccessExpirationSeconds());
        return new RefreshResult(response, newRawRefreshToken);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String tokenHash = tokenService.hashToken(rawRefreshToken.trim());
        refreshTokenRepository.findByTokenHash(tokenHash).ifPresent(token -> {
            refreshTokenRepository.revokeAllByFamilyId(token.getFamilyId(), Instant.now());
            log.info("Revoked refresh token session familyId={}", token.getFamilyId());
        });
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        String resetRequestId = UUID.randomUUID().toString();
        Instant now = Instant.now();

        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            if (user.isTemporarilyLocked(now)) {
                throw new BusinessLogicException(
                        ErrorCode.ACCOUNT_LOCKED,
                        "Account is temporarily blocked. Please try again later."
                );
            }

            passwordResetOtpRepository.invalidateUnverifiedByUserId(user.getId(), now);

            String rawOtp = tokenService.generateNumericOtp();
            String otpHash = tokenService.hashToken(rawOtp);

            PasswordResetOtp otpEntity = PasswordResetOtp.builder()
                    .user(user)
                    .resetRequestId(resetRequestId)
                    .otpHash(otpHash)
                    .attempts(0)
                    .verified(false)
                    .expiry(now.plus(otpExpiryMinutes, ChronoUnit.MINUTES))
                    .build();

            passwordResetOtpRepository.save(otpEntity);
            eventPublisher.publishEvent(new EmailEvents.PasswordResetOtpEmailEvent(
                    user.getEmail(),
                    user.getName(),
                    rawOtp,
                    otpExpiryMinutes
            ));
            log.info("Generated password reset OTP request resetRequestId={} for userId={}", resetRequestId, user.getId());
        });

        return new ForgotPasswordResponse(
                resetRequestId,
                "If an account exists for that email, a password reset OTP has been sent."
        );
    }

    @Override
    @Transactional(
            propagation = Propagation.REQUIRED,
            isolation = Isolation.READ_COMMITTED,
            noRollbackFor = BusinessLogicException.class
    )
    public VerifyOtpResponse verifyOtp(VerifyOtpRequest request) {
        Instant now = Instant.now();
        PasswordResetOtp otpEntity = passwordResetOtpRepository
                .findByResetRequestId(request.resetRequestId().trim())
                .orElseThrow(() -> new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Invalid reset request"));

        User user = otpEntity.getUser();
        if (user.isTemporarilyLocked(now)) {
            throw new BusinessLogicException(
                    ErrorCode.ACCOUNT_LOCKED,
                    "Account is temporarily blocked. Please try again later."
            );
        }

        if (otpEntity.isVerified()) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "OTP has already been verified");
        }
        if (otpEntity.isExpired(now)) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "OTP has expired");
        }
        if (otpEntity.getAttempts() >= otpMaxAttempts) {
            user.setLockedUntil(now.plus(otpLockMinutes, ChronoUnit.MINUTES));
            userRepository.save(user);
            throw new BusinessLogicException(
                    ErrorCode.ACCOUNT_LOCKED,
                    "Maximum OTP attempts exceeded. Account temporarily blocked."
            );
        }

        String candidateHash = tokenService.hashToken(request.otp().trim());
        if (!tokenService.constantTimeEquals(candidateHash, otpEntity.getOtpHash())) {
            int updatedAttempts = otpEntity.getAttempts() + 1;
            otpEntity.setAttempts(updatedAttempts);
            passwordResetOtpRepository.save(otpEntity);

            if (updatedAttempts >= otpMaxAttempts) {
                user.setLockedUntil(now.plus(otpLockMinutes, ChronoUnit.MINUTES));
                userRepository.save(user);
                log.warn("Temporarily blocked userId={} for {} minutes after {} failed OTP attempts",
                        user.getId(), otpLockMinutes, updatedAttempts);
                throw new BusinessLogicException(
                        ErrorCode.ACCOUNT_LOCKED,
                        "Maximum OTP attempts exceeded. Account temporarily blocked."
                );
            }

            int remaining = otpMaxAttempts - updatedAttempts;
            throw new BusinessLogicException(
                    ErrorCode.INVALID_TOKEN,
                    "Invalid OTP. Remaining attempts: " + remaining
            );
        }

        otpEntity.setVerified(true);
        passwordResetOtpRepository.save(otpEntity);

        String rawResetToken = tokenService.generateRawToken();
        ResetPasswordToken resetTokenEntity = ResetPasswordToken.builder()
                .user(user)
                .resetTokenHash(tokenService.hashToken(rawResetToken))
                .expiresAt(now.plus(resetTokenExpiryMinutes, ChronoUnit.MINUTES))
                .build();
        resetPasswordTokenRepository.save(resetTokenEntity);

        log.info("Verified OTP for userId={} resetRequestId={}", user.getId(), otpEntity.getResetRequestId());
        return new VerifyOtpResponse(rawResetToken);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void resetPassword(ResetPasswordRequest request) {
        Instant now = Instant.now();
        String tokenHash = tokenService.hashToken(request.token().trim());

        ResetPasswordToken resetToken = resetPasswordTokenRepository.findByResetTokenHash(tokenHash)
                .orElseThrow(() -> new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Invalid reset token"));

        if (resetToken.isUsed()) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Reset token has already been used");
        }
        if (resetToken.isExpired(now)) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Reset token has expired");
        }

        User user = resetToken.getUser();
        if (user.isTemporarilyLocked(now)) {
            throw new BusinessLogicException(
                    ErrorCode.ACCOUNT_LOCKED,
                    "Account is temporarily blocked. Please try again later."
            );
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsedAt(now);
        resetPasswordTokenRepository.save(resetToken);

        refreshTokenRepository.revokeAllByUserId(user.getId(), now);
        log.info("Password reset completed and active sessions revoked for userId={}", user.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public AuthMeResponse getMe(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        return toAuthMeWithBusinesses(user);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public AuthMeResponse updateMe(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        user.setName(request.name().trim());
        User updatedUser = userRepository.save(user);
        log.info("Updated profile for userId={}", userId);
        return toAuthMeWithBusinesses(updatedUser);
    }

    private AuthMeResponse toAuthMeWithBusinesses(User user) {
        List<UserBusinessSummary> businesses = businessMembershipRepository
                .findAllByUserIdAndStatusOrderByIdAsc(user.getId(), MembershipStatus.ACTIVE)
                .stream()
                .map(membership -> new UserBusinessSummary(
                        membership.getBusiness().getId(),
                        membership.getBusiness().getName(),
                        membership.getRole()
                ))
                .toList();
        AuthMeResponse base = authMapper.toAuthMeResponse(user);
        return new AuthMeResponse(base.id(), base.name(), base.email(), businesses);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuthSessionResponse> getSessions(Long userId, String rawRefreshToken) {
        String currentFamilyId = resolveCurrentFamilyId(userId, rawRefreshToken);
        List<RefreshToken> activeTokens = refreshTokenRepository
                .findAllByUserIdAndRevokedAtIsNullAndExpiresAtAfterOrderByLastUsedAtDesc(userId, Instant.now());

        Map<String, AuthSessionResponse> sessionsByFamily = new LinkedHashMap<>();
        for (RefreshToken token : activeTokens) {
            sessionsByFamily.computeIfAbsent(token.getFamilyId(), familyId -> {
                Instant lastUsedAt = token.getLastUsedAt() != null ? token.getLastUsedAt() : token.getCreatedAt();
                boolean isCurrent = familyId.equals(currentFamilyId);
                return new AuthSessionResponse(familyId, token.getUserAgent(), lastUsedAt, isCurrent);
            });
        }
        return List.copyOf(sessionsByFamily.values());
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public boolean revokeSession(Long userId, String sessionId, String rawRefreshToken) {
        String trimmedSessionId = sessionId.trim();
        int revoked = refreshTokenRepository.revokeAllByFamilyIdAndUserId(trimmedSessionId, userId, Instant.now());
        if (revoked == 0) {
            throw new ResourceNotFoundException("Session", "id", trimmedSessionId);
        }
        String currentFamilyId = resolveCurrentFamilyId(userId, rawRefreshToken);
        log.info("Revoked session familyId={} for userId={}", trimmedSessionId, userId);
        return trimmedSessionId.equals(currentFamilyId);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BusinessLogicException(ErrorCode.BAD_CREDENTIALS, "Current password is incorrect");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw new BusinessLogicException(
                    ErrorCode.VALIDATION_ERROR,
                    "New password must be different from current password"
            );
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        refreshTokenRepository.revokeAllByUserId(userId, Instant.now());
        log.info("Changed password and revoked active sessions for userId={}", userId);
    }

    private String resolveCurrentFamilyId(Long userId, String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return null;
        }
        String tokenHash = tokenService.hashToken(rawRefreshToken.trim());
        return refreshTokenRepository.findByTokenHash(tokenHash)
                .filter(token -> token.getUser().getId().equals(userId))
                .map(RefreshToken::getFamilyId)
                .orElse(null);
    }

    private void validateUserCanAuthenticate(User user) {
        if (user.isTemporarilyLocked(Instant.now())) {
            throw new BusinessLogicException(
                    ErrorCode.ACCOUNT_LOCKED,
                    "Account is temporarily blocked. Please try again later."
            );
        }
        switch (user.getStatus()) {
            case PENDING_VERIFICATION ->
                    throw new BusinessLogicException(ErrorCode.EMAIL_NOT_VERIFIED, "Email address is not verified");
            case LOCKED ->
                    throw new BusinessLogicException(ErrorCode.ACCOUNT_LOCKED, "Account is locked");
            case DISABLED ->
                    throw new BusinessLogicException(ErrorCode.FORBIDDEN, "Account is disabled");
            case ACTIVE -> {
                
            }
        }
    }

    private String issueRefreshToken(User user, String familyId, String userAgent, Instant now) {
        String rawRefreshToken = tokenService.generateRawToken();
        String tokenHash = tokenService.hashToken(rawRefreshToken);

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .tokenHash(tokenHash)
                .familyId(familyId)
                .expiresAt(now.plus(refreshExpirationDays, ChronoUnit.DAYS))
                .userAgent(truncateUserAgent(userAgent))
                .lastUsedAt(now)
                .build();

        refreshTokenRepository.save(refreshToken);
        return rawRefreshToken;
    }

    private String truncateUserAgent(String userAgent) {
        if (userAgent == null) {
            return null;
        }
        return userAgent.length() <= 255 ? userAgent : userAgent.substring(0, 255);
    }
}
