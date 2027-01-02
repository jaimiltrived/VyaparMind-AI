package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.TokenType;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserActionToken;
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

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Properties;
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
class AuthRegistrationIntegrationTest {

    private static final Pattern TOKEN_PARAM_PATTERN = Pattern.compile("token=([A-Za-z0-9_-]+)");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserActionTokenRepository tokenRepository;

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
    private TokenService tokenService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private JavaMailSender mailSender;

    @BeforeEach
    void cleanDatabase() {
        invitationRepository.deleteAll();
        businessMembershipRepository.deleteAll();
        businessRepository.deleteAll();
        resetPasswordTokenRepository.deleteAll();
        passwordResetOtpRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        tokenRepository.deleteAll();
        userRepository.deleteAll();
        reset(mailSender);
        when(mailSender.createMimeMessage()).thenAnswer(
                invocation -> new MimeMessage(Session.getInstance(new Properties()))
        );
    }

    @Test
    void register_defaultsToEmployee_storesHashedTokenAndSendsEmail() throws Exception {
        String body = """
                {
                  "name": "Ravi Patel",
                  "email": "Ravi@Example.com",
                  "password": "S3cure!pass99"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.statusCode").value(201))
                .andExpect(jsonPath("$.data.id").isNumber())
                .andExpect(jsonPath("$.data.name").value("Ravi Patel"))
                .andExpect(jsonPath("$.data.email").value("ravi@example.com"))
                .andExpect(jsonPath("$.data.role").value("EMPLOYEE"))
                .andExpect(jsonPath("$.data.status").value("PENDING_VERIFICATION"));

        User savedUser = userRepository.findByEmailIgnoreCase("ravi@example.com").orElseThrow();
        assertThat(savedUser.getPasswordHash()).isNotEqualTo("S3cure!pass99");
        assertThat(passwordEncoder.matches("S3cure!pass99", savedUser.getPasswordHash())).isTrue();

        ArgumentCaptor<MimeMessage> mailCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(mailCaptor.capture());
        MimeMessage sentMail = mailCaptor.getValue();
        assertThat(sentMail.getAllRecipients()[0].toString()).isEqualTo("ravi@example.com");

        String htmlContent = extractTextFromMimeMessage(sentMail);
        assertThat(htmlContent).contains("VyaparMind AI");
        assertThat(htmlContent).contains("#0E9F6E");
        String rawToken = extractTokenFromEmail(htmlContent);
        String expectedHash = tokenService.hashToken(rawToken);

        UserActionToken storedToken = tokenRepository
                .findByTokenHashAndType(expectedHash, TokenType.EMAIL_VERIFICATION)
                .orElseThrow();
        assertThat(storedToken.getTokenHash()).isEqualTo(expectedHash);
        assertThat(storedToken.getTokenHash()).isNotEqualTo(rawToken);
        assertThat(storedToken.getUsedAt()).isNull();
        assertThat(storedToken.getExpiresAt()).isAfter(Instant.now());
    }

    @Test
    void register_withDifferentRoles_assignsRequestedRole() throws Exception {
        String accountantBody = """
                {
                  "name": "Meera Shah",
                  "email": "meera@example.com",
                  "password": "S3cure!pass99",
                  "role": "ACCOUNTANT"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(accountantBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.role").value("ACCOUNTANT"));

        String employeeBody = """
                {
                  "name": "Amit Joshi",
                  "email": "amit@example.com",
                  "password": "S3cure!pass99",
                  "role": "EMPLOYEE"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(employeeBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.role").value("EMPLOYEE"));

        String adminAliasBody = """
                {
                  "name": "Neha Desai",
                  "email": "neha@example.com",
                  "password": "S3cure!pass99",
                  "role": "ADMIN"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminAliasBody))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void register_duplicateEmail_returns409ProblemDetail() throws Exception {
        String body = """
                {
                  "name": "Ravi Patel",
                  "email": "ravi@example.com",
                  "password": "S3cure!pass99"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("DUPLICATE"))
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.traceId").isNotEmpty());
    }

    @Test
    void register_invalidInput_returns400ValidationProblemDetail() throws Exception {
        String invalidBody = """
                {
                  "name": "",
                  "email": "not-an-email",
                  "password": "short"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidBody))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.errors").isArray());
    }

    @Test
    void verifyEmail_validToken_activatesUserAndRejectsReuse() throws Exception {
        String body = """
                {
                  "name": "Ravi Patel",
                  "email": "ravi@example.com",
                  "password": "S3cure!pass99"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        ArgumentCaptor<MimeMessage> mailCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(mailCaptor.capture());
        String rawToken = extractTokenFromEmail(extractTextFromMimeMessage(mailCaptor.getValue()));

        String verifyBody = String.format("{\"token\":\"%s\"}", rawToken);

        mockMvc.perform(post("/api/v1/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(verifyBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.statusCode").value(200));

        User verifiedUser = userRepository.findByEmailIgnoreCase("ravi@example.com").orElseThrow();
        assertThat(verifiedUser.getStatus()).isEqualTo(UserStatus.ACTIVE);

        UserActionToken usedToken = tokenRepository
                .findByTokenHashAndType(tokenService.hashToken(rawToken), TokenType.EMAIL_VERIFICATION)
                .orElseThrow();
        assertThat(usedToken.getUsedAt()).isNotNull();

        mockMvc.perform(post("/api/v1/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(verifyBody))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("INVALID_TOKEN"));
    }

    @Test
    void verifyEmail_expiredToken_returns400InvalidToken() throws Exception {
        User user = userRepository.save(User.builder()
                .name("Test User")
                .email("expired@example.com")
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(Role.EMPLOYEE)
                .status(UserStatus.PENDING_VERIFICATION)
                .build());

        String rawToken = "expired-raw-token";
        tokenRepository.save(UserActionToken.builder()
                .user(user)
                .type(TokenType.EMAIL_VERIFICATION)
                .tokenHash(tokenService.hashToken(rawToken))
                .expiresAt(Instant.now().minus(1, ChronoUnit.HOURS))
                .build());

        mockMvc.perform(post("/api/v1/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"token\":\"expired-raw-token\"}"))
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

    private String extractTokenFromEmail(String emailText) {
        assertThat(emailText).isNotNull();
        Matcher matcher = TOKEN_PARAM_PATTERN.matcher(emailText);
        assertThat(matcher.find()).isTrue();
        return matcher.group(1);
    }
}
