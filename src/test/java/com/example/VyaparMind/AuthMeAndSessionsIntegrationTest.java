package com.example.VyaparMind;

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
import com.jayway.jsonpath.JsonPath;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthMeAndSessionsIntegrationTest {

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

    @MockitoBean
    private JavaMailSender mailSender;

    private User userA;
    private User userB;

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

        userA = userRepository.save(User.builder()
                .name("Ravi Patel")
                .email("ravi@example.com")
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(Role.BUSINESS_OWNER)
                .status(UserStatus.ACTIVE)
                .build());

        userB = userRepository.save(User.builder()
                .name("Meera Shah")
                .email("meera@example.com")
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(Role.ACCOUNTANT)
                .status(UserStatus.ACTIVE)
                .build());
    }

    @Test
    void getMe_unauthenticated_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void getMe_and_updateMe_returnsAndPersistsProfile() throws Exception {
        LoginSession session = login("ravi@example.com", "Chrome");

        mockMvc.perform(get("/api/v1/auth/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(userA.getId()))
                .andExpect(jsonPath("$.data.name").value("Ravi Patel"))
                .andExpect(jsonPath("$.data.email").value("ravi@example.com"))
                .andExpect(jsonPath("$.data.businesses").isArray());

        mockMvc.perform(patch("/api/v1/auth/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Ravi K Patel\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Ravi K Patel"));

        mockMvc.perform(get("/api/v1/auth/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Ravi K Patel"));
    }

    @Test
    void getSessions_and_revokeSession_managesActiveSessionsAndPreventsCrossUserAccess() throws Exception {
        LoginSession session1 = login("ravi@example.com", "Chrome on Windows");
        LoginSession session2 = login("ravi@example.com", "Mobile App");
        LoginSession userBSession = login("meera@example.com", "Safari");

        MvcResult sessionsResult = mockMvc.perform(get("/api/v1/auth/sessions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session1.accessToken())
                        .cookie(new Cookie("refreshToken", session2.refreshToken())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(2))
                .andReturn();

        String body = sessionsResult.getResponse().getContentAsString();
        String currentSessionId = JsonPath.read(body, "$.data[?(@.current == true)].id").toString();
        assertThat(currentSessionId).isNotEmpty();

        // Extract plain session IDs without JSONArray brackets
        java.util.List<String> nonCurrentIds = JsonPath.read(body, "$.data[?(@.current == false)].id");
        java.util.List<String> currentIds = JsonPath.read(body, "$.data[?(@.current == true)].id");
        assertThat(nonCurrentIds).hasSize(1);
        assertThat(currentIds).hasSize(1);

        String otherSessionId = nonCurrentIds.get(0);
        String activeSessionId = currentIds.get(0);

        // User B cannot revoke User A's session -> 404
        mockMvc.perform(delete("/api/v1/auth/sessions/" + activeSessionId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + userBSession.accessToken()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));

        // User A revokes non-current session1 -> session1 refresh token becomes invalid
        mockMvc.perform(delete("/api/v1/auth/sessions/" + otherSessionId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session1.accessToken())
                        .cookie(new Cookie("refreshToken", session2.refreshToken())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(new Cookie("refreshToken", session1.refreshToken())))
                .andExpect(status().isUnauthorized());

        // User A revokes current session2 -> cookie cleared and only 0 sessions remain
        MvcResult revokeCurrent = mockMvc.perform(delete("/api/v1/auth/sessions/" + activeSessionId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session2.accessToken())
                        .cookie(new Cookie("refreshToken", session2.refreshToken())))
                .andExpect(status().isOk())
                .andReturn();

        assertThat(revokeCurrent.getResponse().getHeader(HttpHeaders.SET_COOKIE)).contains("Max-Age=0");

        mockMvc.perform(get("/api/v1/auth/sessions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + session2.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(0));
    }

    private LoginSession login(String email, String userAgent) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header(HttpHeaders.USER_AGENT, userAgent)
                        .content(String.format("{\"email\":\"%s\",\"password\":\"S3cure!pass99\"}", email)))
                .andExpect(status().isOk())
                .andReturn();

        String json = result.getResponse().getContentAsString();
        String accessToken = JsonPath.read(json, "$.data.accessToken");
        String setCookie = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        String refreshToken = extractCookieValue(setCookie, "refreshToken");
        return new LoginSession(accessToken, refreshToken);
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

    private record LoginSession(String accessToken, String refreshToken) {
    }
}
