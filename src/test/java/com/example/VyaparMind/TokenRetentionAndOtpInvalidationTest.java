package com.example.VyaparMind;

import com.example.VyaparMind.DTO.ForgotPasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordResponse;
import com.example.VyaparMind.Entity.PasswordResetOtp;
import com.example.VyaparMind.Entity.RefreshToken;
import com.example.VyaparMind.Entity.ResetPasswordToken;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.TokenType;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserActionToken;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.Repository.PasswordResetOtpRepository;
import com.example.VyaparMind.Repository.RefreshTokenRepository;
import com.example.VyaparMind.Repository.ResetPasswordTokenRepository;
import com.example.VyaparMind.Repository.UserActionTokenRepository;
import com.example.VyaparMind.Repository.UserRepository;
import com.example.VyaparMind.Service.AuthService;
import com.example.VyaparMind.Service.TokenCleanupScheduler;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class TokenRetentionAndOtpInvalidationTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private TokenCleanupScheduler tokenCleanupScheduler;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordResetOtpRepository passwordResetOtpRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private UserActionTokenRepository userActionTokenRepository;

    @Autowired
    private ResetPasswordTokenRepository resetPasswordTokenRepository;

    @MockitoBean
    private JavaMailSender javaMailSender;

    private User user;

    @BeforeEach
    void setUp() {
        resetPasswordTokenRepository.deleteAll();
        passwordResetOtpRepository.deleteAll();
        userActionTokenRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();

        user = userRepository.save(User.builder()
                .name("Test User")
                .email("otp-cleanup@example.com")
                .passwordHash("hash")
                .role(Role.BUSINESS_OWNER)
                .status(UserStatus.ACTIVE)
                .build());
    }

    @Test
    void forgotPassword_invalidatesPriorUnverifiedOtp() {
        ForgotPasswordResponse first = authService.forgotPassword(new ForgotPasswordRequest(user.getEmail()));
        ForgotPasswordResponse second = authService.forgotPassword(new ForgotPasswordRequest(user.getEmail()));

        PasswordResetOtp firstOtp = passwordResetOtpRepository.findByResetRequestId(first.resetRequestId()).orElseThrow();
        PasswordResetOtp secondOtp = passwordResetOtpRepository.findByResetRequestId(second.resetRequestId()).orElseThrow();

        Instant now = Instant.now();
        assertThat(firstOtp.isExpired(now)).isTrue();
        assertThat(secondOtp.isExpired(now)).isFalse();
    }

    @Test
    void purgeExpiredTokens_deletesExpiredAndKeepsActiveRecords() {
        Instant past = Instant.now().minus(1, ChronoUnit.HOURS);
        Instant future = Instant.now().plus(1, ChronoUnit.HOURS);

        refreshTokenRepository.save(RefreshToken.builder()
                .user(user).tokenHash("expired-rt").familyId("f1").expiresAt(past).build());
        refreshTokenRepository.save(RefreshToken.builder()
                .user(user).tokenHash("active-rt").familyId("f2").expiresAt(future).build());

        userActionTokenRepository.save(UserActionToken.builder()
                .user(user).type(TokenType.EMAIL_VERIFICATION).tokenHash("expired-uat").expiresAt(past).build());
        userActionTokenRepository.save(UserActionToken.builder()
                .user(user).type(TokenType.EMAIL_VERIFICATION).tokenHash("active-uat").expiresAt(future).build());

        passwordResetOtpRepository.save(PasswordResetOtp.builder()
                .user(user).resetRequestId("expired-otp").otpHash("h1").attempts(0).verified(false).expiry(past).build());
        passwordResetOtpRepository.save(PasswordResetOtp.builder()
                .user(user).resetRequestId("active-otp").otpHash("h2").attempts(0).verified(false).expiry(future).build());

        resetPasswordTokenRepository.save(ResetPasswordToken.builder()
                .user(user).resetTokenHash("expired-rpt").expiresAt(past).build());
        resetPasswordTokenRepository.save(ResetPasswordToken.builder()
                .user(user).resetTokenHash("active-rpt").expiresAt(future).build());

        tokenCleanupScheduler.purgeExpiredTokens();

        assertThat(refreshTokenRepository.findByTokenHash("expired-rt")).isEmpty();
        assertThat(refreshTokenRepository.findByTokenHash("active-rt")).isPresent();

        assertThat(userActionTokenRepository.findByTokenHashAndType("expired-uat", TokenType.EMAIL_VERIFICATION)).isEmpty();
        assertThat(userActionTokenRepository.findByTokenHashAndType("active-uat", TokenType.EMAIL_VERIFICATION)).isPresent();

        assertThat(passwordResetOtpRepository.findByResetRequestId("expired-otp")).isEmpty();
        assertThat(passwordResetOtpRepository.findByResetRequestId("active-otp")).isPresent();

        assertThat(resetPasswordTokenRepository.findByResetTokenHash("expired-rpt")).isEmpty();
        assertThat(resetPasswordTokenRepository.findByResetTokenHash("active-rpt")).isPresent();
    }
}
