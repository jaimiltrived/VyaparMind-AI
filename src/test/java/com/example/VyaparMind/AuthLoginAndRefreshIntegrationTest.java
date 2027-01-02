package com.example.VyaparMind;

import com.example.VyaparMind.Entity.RefreshToken;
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
import com.example.VyaparMind.Service.JwtService;
import com.example.VyaparMind.Service.TokenService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthLoginAndRefreshIntegrationTest {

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

    @Autowired
    private JwtService jwtService;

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

        activeUser = userRepository.save(User.builder()
                .name("Ravi Patel")
                .email("ravi@example.com")
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(Role.BUSINESS_OWNER)
                .status(UserStatus.ACTIVE)
                .build());
    }

    @Test
    void login_verifiedUser_returnsJwtAndHttpOnlyStrictRefreshCookie() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header(HttpHeaders.USER_AGENT, "JUnit-Agent")
                        .content("""
                                {
                                  "email": "Ravi@Example.com",
                                  "password": "S3cure!pass99"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.statusCode").value(200))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.expiresIn").value(900))
                .andExpect(jsonPath("$.data.user.id").value(activeUser.getId()))
                .andExpect(jsonPath("$.data.user.name").value("Ravi Patel"))
                .andReturn();

        String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertThat(setCookie).isNotNull();
        assertThat(setCookie).contains("refreshToken=");
        assertThat(setCookie).contains("HttpOnly");
        assertThat(setCookie).contains("Secure");
        assertThat(setCookie).contains("SameSite=Strict");

        String rawRefreshToken = extractCookieValue(setCookie, "refreshToken");
        RefreshToken stored = refreshTokenRepository
                .findByTokenHash(tokenService.hashToken(rawRefreshToken))
                .orElseThrow();
        assertThat(stored.getTokenHash()).isNotEqualTo(rawRefreshToken);
        assertThat(stored.isRevoked()).isFalse();

        String responseJson = result.getResponse().getContentAsString();
        String accessToken = com.jayway.jsonpath.JsonPath.read(responseJson, "$.data.accessToken");
        Claims claims = jwtService.parseAndValidate(accessToken);
        assertThat(claims.getSubject()).isEqualTo(String.valueOf(activeUser.getId()));
        assertThat(claims.get("role")).isNull();
    }

    @Test
    void login_unverifiedUser_returns403EmailNotVerified() throws Exception {
        userRepository.save(User.builder()
                .name("Pending User")
                .email("pending@example.com")
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(Role.ACCOUNTANT)
                .status(UserStatus.PENDING_VERIFICATION)
                .build());

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "pending@example.com",
                                  "password": "S3cure!pass99"
                                }
                                """))
                .andExpect(status().isForbidden())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("EMAIL_NOT_VERIFIED"));
    }

    @Test
    void login_wrongPassword_returns401BadCredentials() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "ravi@example.com",
                                  "password": "WrongPassword1!"
                                }
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"));
    }

    @Test
    void refresh_validCookie_rotatesTokenAndRevokesPrevious() throws Exception {
        MvcResult loginResult = performLogin();
        String token1 = extractCookieValue(loginResult.getResponse().getHeader(HttpHeaders.SET_COOKIE), "refreshToken");

        MvcResult refreshResult = mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", token1))
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.data.expiresIn").value(900))
                .andReturn();

        String token2 = extractCookieValue(refreshResult.getResponse().getHeader(HttpHeaders.SET_COOKIE), "refreshToken");
        assertThat(token2).isNotEqualTo(token1);

        RefreshToken oldEntity = refreshTokenRepository.findByTokenHash(tokenService.hashToken(token1)).orElseThrow();
        RefreshToken newEntity = refreshTokenRepository.findByTokenHash(tokenService.hashToken(token2)).orElseThrow();

        assertThat(oldEntity.isRevoked()).isTrue();
        assertThat(newEntity.isRevoked()).isFalse();
        assertThat(newEntity.getFamilyId()).isEqualTo(oldEntity.getFamilyId());
    }

    @Test
    void refresh_reusedOldToken_revokesEntireSessionFamily() throws Exception {
        MvcResult loginResult = performLogin();
        String token1 = extractCookieValue(loginResult.getResponse().getHeader(HttpHeaders.SET_COOKIE), "refreshToken");

        MvcResult refreshResult = mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", token1)))
                .andExpect(status().isOk())
                .andReturn();
        String token2 = extractCookieValue(refreshResult.getResponse().getHeader(HttpHeaders.SET_COOKIE), "refreshToken");

        // Replay old revoked token1 -> triggers family revocation
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", token1)))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));

        // Now token2 (same family) must also be revoked
        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", token2)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));

        List<RefreshToken> allTokens = refreshTokenRepository.findAll();
        assertThat(allTokens).allMatch(RefreshToken::isRevoked);
    }

    @Test
    void refresh_disallowedOrigin_returns403Forbidden() throws Exception {
        MvcResult loginResult = performLogin();
        String token1 = extractCookieValue(loginResult.getResponse().getHeader(HttpHeaders.SET_COOKIE), "refreshToken");

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", token1))
                        .header(HttpHeaders.ORIGIN, "https://evil.example.com"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    @Test
    void logout_revokesSessionAndClearsCookie() throws Exception {
        MvcResult loginResult = performLogin();
        String token1 = extractCookieValue(loginResult.getResponse().getHeader(HttpHeaders.SET_COOKIE), "refreshToken");

        MvcResult logoutResult = mockMvc.perform(post("/api/v1/auth/logout")
                        .cookie(new Cookie("refreshToken", token1))
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andReturn();

        String setCookie = logoutResult.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertThat(setCookie).contains("Max-Age=0");

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", token1)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_fiveFailedAttempts_locksAccountTemporarily() throws Exception {
        for (int attempt = 1; attempt <= 4; attempt++) {
            mockMvc.perform(post("/api/v1/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"email\":\"ravi@example.com\",\"password\":\"WrongPassword1!\"}"))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value("BAD_CREDENTIALS"));
        }

        // 5th failed attempt locks account -> 423 ACCOUNT_LOCKED
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\",\"password\":\"WrongPassword1!\"}"))
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));

        // Even with correct password, account remains temporarily locked
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ravi@example.com\",\"password\":\"S3cure!pass99\"}"))
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LOCKED"));
    }

    private MvcResult performLogin() throws Exception {
        return mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "email": "ravi@example.com",
                                  "password": "S3cure!pass99"
                                }
                                """))
                .andExpect(status().isOk())
                .andReturn();
    }

    private String extractCookieValue(String setCookieHeader, String name) {
        assertThat(setCookieHeader).isNotNull();
        String prefix = name + "=";
        int start = setCookieHeader.indexOf(prefix);
        assertThat(start).isGreaterThanOrEqualTo(0);
        int valueStart = start + prefix.length();
        int end = setCookieHeader.indexOf(';', valueStart);
        return end > 0 ? setCookieHeader.substring(valueStart, end) : setCookieHeader.substring(valueStart);
    }
}
