package com.example.VyaparMind;

import com.example.VyaparMind.Entity.PasswordResetOtp;
import com.example.VyaparMind.Entity.RefreshToken;
import com.example.VyaparMind.Entity.ResetPasswordToken;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import com.example.VyaparMind.Repository.BusinessRepository;
import com.example.VyaparMind.Repository.InvitationRepository;
import com.example.VyaparMind.Repository.PasswordResetOtpRepository;
import com.example.VyaparMind.Repository.RefreshTokenRepository;
import com.example.VyaparMind.Repository.ResetPasswordTokenRepository;
import com.example.VyaparMind.Repository.UserActionTokenRepository;
import com.example.VyaparMind.Repository.UserRepository;
import com.example.VyaparMind.Service.TokenService;
import com.jayway.jsonpath.JsonPath;
import jakarta.mail.BodyPart;
import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Properties;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthForgotPasswordOtpIntegrationTest {

    private static final Pattern OTP_PATTERN = Pattern.compile(">\\s*(\\d{6})\\s*</p>");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserActionTokenRepository userActionTokenRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private PasswordResetOtpRepository passwordResetOtpRepository;

    @Autowired
    private ResetPasswordTokenRepository resetPasswordTokenRepository;

    @Autowired
    private InvitationRepository invitationRepository;

    @Autowired
    private BusinessMembershipRepository businessMembershipRepository;

    @Autowired
    private BusinessRepository businessRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TokenService tokenService;

    @MockitoBean
    private JavaMailSender mailSender;

    private User activeUser;

    @BeforeEach
    void setUp() {
        invitationRepository.deleteAll();
        businessMembershipRepository.deleteAll();
        businessRepository.deleteAll();
        resetPasswordTokenRepository.deleteAll();
        passwordResetOtpRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userActionTokenRepository.deleteAll();
        userRepository.deleteAll();

        reset(mailSender);
        when(mailSender.createMimeMessage()).thenAnswer(
                invocation -> new MimeMessage(Session.getInstance(new Properties()))
        );

        activeUser = userRepository.save(User.builder()
                .name("Ravi Patel")
                .email("ravi@example.com")
                .passwordHash(passwordEncoder.encode("OldPass!123"))
                .role(Role.BUSINESS_OWNER)
                .status(UserStatus.ACTIVE)
                .build());
    }

    @Test
    void forgotPassword_verifyOtp_resetPassword_endToEnd() throws Exception {
        // Create an existing active refresh token to verify it gets revoked on password reset
        RefreshToken existingSession = refreshTokenRepository.save(RefreshToken.builder()
                .user(activeUser)
                .tokenHash(tokenService.hashToken("existing-session-token"))
                .familyId(UUID.randomUUID().toString())
                .expiresAt(Instant.now().plus(7, ChronoUnit.DAYS))
                .build());

        MvcResult forgotResult = mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.resetRequestId").isNotEmpty())
                .andReturn();

        String resetRequestId = JsonPath.read(forgotResult.getResponse().getContentAsString(), "$.data.resetRequestId");

        ArgumentCaptor<MimeMessage> mailCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(mailCaptor.capture());
        String htmlContent = extractTextFromMimeMessage(mailCaptor.getValue());
        assertThat(htmlContent).contains("#0E9F6E");
        String rawOtp = extractOtpFromHtml(htmlContent);

        PasswordResetOtp storedOtp = passwordResetOtpRepository.findByResetRequestId(resetRequestId).orElseThrow();
        assertThat(storedOtp.getOtpHash()).isEqualTo(tokenService.hashToken(rawOtp));
        assertThat(storedOtp.getOtpHash()).isNotEqualTo(rawOtp);
        assertThat(storedOtp.getAttempts()).isZero();
        assertThat(storedOtp.isVerified()).isFalse();

        MvcResult verifyOtpResult = mockMvc.perform(post("/api/v1/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"resetRequestId\":\"%s\",\"otp\":\"%s\"}", resetRequestId, rawOtp)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.resetToken").isNotEmpty())
                .andReturn();

        String resetToken = JsonPath.read(verifyOtpResult.getResponse().getContentAsString(), "$.data.resetToken");

        PasswordResetOtp verifiedOtp = passwordResetOtpRepository.findByResetRequestId(resetRequestId).orElseThrow();
        assertThat(verifiedOtp.isVerified()).isTrue();

        ResetPasswordToken storedResetToken = resetPasswordTokenRepository
                .findByResetTokenHash(tokenService.hashToken(resetToken))
                .orElseThrow();
        assertThat(storedResetToken.getResetTokenHash()).isNotEqualTo(resetToken);
        assertThat(storedResetToken.isUsed()).isFalse();

        mockMvc.perform(post("/api/v1/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"token\":\"%s\",\"newPassword\":\"NewPass!456\"}", resetToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.statusCode").value(200));

        // Old password fails; new password succeeds
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\",\"password\":\"OldPass!123\"}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\",\"password\":\"NewPass!456\"}"))
                .andExpect(status().isOk());

        // Existing refresh session was revoked
        RefreshToken revokedSession = refreshTokenRepository.findById(existingSession.getId()).orElseThrow();
        assertThat(revokedSession.isRevoked()).isTrue();
    }

    @Test
    void verifyOtp_fiveFailedAttempts_blocksUserTemporarily() throws Exception {
        MvcResult forgotResult = mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\"}"))
                .andExpect(status().isOk())
                .andReturn();

        String resetRequestId = JsonPath.read(forgotResult.getResponse().getContentAsString(), "$.data.resetRequestId");

        ArgumentCaptor<MimeMessage> mailCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(mailCaptor.capture());
        String realOtp = extractOtpFromHtml(extractTextFromMimeMessage(mailCaptor.getValue()));
        String wrongOtp = realOtp.equals("000000") ? "999999" : "000000";

        // Attempts 1 through 4 fail with 400 INVALID_TOKEN
        for (int attempt = 1; attempt <= 4; attempt++) {
            mockMvc.perform(post("/api/v1/auth/verify-otp")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(String.format("{\"resetRequestId\":\"%s\",\"otp\":\"%s\"}", resetRequestId, wrongOtp)))
                    .andExpect(status().isBadRequest())
                    .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                    .andExpect(jsonPath("$.code").value("INVALID_TOKEN"));

            PasswordResetOtp otpState = passwordResetOtpRepository.findByResetRequestId(resetRequestId).orElseThrow();
            assertThat(otpState.getAttempts()).isEqualTo(attempt);
        }

        // 5th failed attempt blocks the user temporarily with 423 ACCOUNT_LOCKED
        mockMvc.perform(post("/api/v1/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"resetRequestId\":\"%s\",\"otp\":\"%s\"}", resetRequestId, wrongOtp)))
                .andExpect(status().isLocked())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));

        User lockedUser = userRepository.findById(activeUser.getId()).orElseThrow();
        assertThat(lockedUser.isTemporarilyLocked(Instant.now())).isTrue();

        // Login and new forgot-password requests are blocked while temporarily locked
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\",\"password\":\"OldPass!123\"}"))
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));

        mockMvc.perform(post("/api/v1/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\"}"))
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
    }

    @Test
    void verifyOtp_expiredOtp_returns400InvalidToken() throws Exception {
        String resetRequestId = UUID.randomUUID().toString();
        passwordResetOtpRepository.save(PasswordResetOtp.builder()
                .user(activeUser)
                .resetRequestId(resetRequestId)
                .otpHash(tokenService.hashToken("123456"))
                .attempts(0)
                .verified(false)
                .expiry(Instant.now().minus(1, ChronoUnit.MINUTES))
                .build());

        mockMvc.perform(post("/api/v1/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"resetRequestId\":\"%s\",\"otp\":\"123456\"}", resetRequestId)))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("INVALID_TOKEN"));
    }

    private String extractTextFromMimeMessage(MimeMessage message) throws Exception {
        Object content = message.getContent();
        if (content instanceof String text) {
            return text;
        }
        if (content instanceof Multipart multipart) {
            return extractTextFromMultipart(multipart);
        }
        return "";
    }

    private String extractTextFromMultipart(Multipart multipart) throws Exception {
        StringBuilder builder = new StringBuilder();
        for (int i = 0; i < multipart.getCount(); i++) {
            BodyPart part = multipart.getBodyPart(i);
            Object partContent = part.getContent();
            if (partContent instanceof String text) {
                builder.append(text);
            } else if (partContent instanceof Multipart nested) {
                builder.append(extractTextFromMultipart(nested));
            }
        }
        return builder.toString();
    }

    private String extractOtpFromHtml(String html) {
        Matcher matcher = OTP_PATTERN.matcher(html);
        assertThat(matcher.find()).isTrue();
        return matcher.group(1);
    }
}
