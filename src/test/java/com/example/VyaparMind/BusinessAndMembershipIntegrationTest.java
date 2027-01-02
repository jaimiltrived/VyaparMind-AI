package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Invitation;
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
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BusinessAndMembershipIntegrationTest {

    private static final Pattern TOKEN_PARAM_PATTERN = Pattern.compile("token=([A-Za-z0-9_-]+)");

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
    private BusinessMembershipRepository membershipRepository;

    @Autowired
    private BusinessRepository businessRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private TokenService tokenService;

    @MockitoBean
    private JavaMailSender mailSender;

    @BeforeEach
    void setUp() {
        invitationRepository.deleteAll();
        membershipRepository.deleteAll();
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

        createActiveUser("Ravi Patel", "ravi@example.com", Role.BUSINESS_OWNER);
        createActiveUser("Meera Shah", "meera@example.com", Role.ACCOUNTANT);
        createActiveUser("Outsider User", "outsider@example.com", Role.BUSINESS_OWNER);
    }

    @Test
    void createListGetAndUpdateBusiness_withOptimisticLockAndTenantIsolation() throws Exception {
        String ownerToken = loginAndGetAccessToken("ravi@example.com");
        String outsiderToken = loginAndGetAccessToken("outsider@example.com");

        MvcResult createResult = mockMvc.perform(post("/api/v1/businesses")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Patel Traders",
                                  "type": "WHOLESALE",
                                  "email": "accounts@example.com",
                                  "phone": "9800000000",
                                  "address": "Ring Road",
                                  "state": "Gujarat",
                                  "country": "IN",
                                  "currency": "INR",
                                  "gstin": null,
                                  "fyStartMonth": 4
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Patel Traders"))
                .andExpect(jsonPath("$.data.role").value("BUSINESS_OWNER"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andReturn();

        Number businessIdNum = JsonPath.read(createResult.getResponse().getContentAsString(), "$.data.id");
        long businessId = businessIdNum.longValue();

        // GET /businesses lists it and GET /auth/me includes it
        mockMvc.perform(get("/api/v1/businesses")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].id").value(businessId));

        mockMvc.perform(get("/api/v1/auth/me")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.businesses.length()").value(1))
                .andExpect(jsonPath("$.data.businesses[0].businessId").value(businessId));

        // Outsider gets 403 NOT_A_MEMBER
        mockMvc.perform(get("/api/v1/businesses/" + businessId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + outsiderToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_A_MEMBER"));

        // Owner GET and PUT
        mockMvc.perform(get("/api/v1/businesses/" + businessId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.version").value(0));

        mockMvc.perform(put("/api/v1/businesses/" + businessId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Patel Traders LLP",
                                  "type": "WHOLESALE",
                                  "email": "accounts@example.com",
                                  "phone": "9800000000",
                                  "address": "Ring Road",
                                  "state": "Gujarat",
                                  "country": "IN",
                                  "currency": "INR",
                                  "gstin": "24ABCDE1234F1Z5",
                                  "fyStartMonth": 4,
                                  "version": 0
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Patel Traders LLP"))
                .andExpect(jsonPath("$.data.version").value(1));

        // Stale version returns 409 STALE_VERSION
        mockMvc.perform(put("/api/v1/businesses/" + businessId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Stale Update",
                                  "type": "WHOLESALE",
                                  "fyStartMonth": 4,
                                  "version": 0
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STALE_VERSION"));
    }

    @Test
    void inviteAcceptUpdateRoleAndRemoveMember_enforcesHierarchyAndLastOwnerRule() throws Exception {
        String ownerToken = loginAndGetAccessToken("ravi@example.com");
        String meeraToken = loginAndGetAccessToken("meera@example.com");
        String outsiderToken = loginAndGetAccessToken("outsider@example.com");

        MvcResult createResult = mockMvc.perform(post("/api/v1/businesses")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Patel Traders\",\"type\":\"WHOLESALE\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long businessId = ((Number) JsonPath.read(createResult.getResponse().getContentAsString(), "$.data.id")).longValue();

        // Owner invites Meera as ACCOUNTANT
        mockMvc.perform(post("/api/v1/businesses/" + businessId + "/members")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"meera@example.com\",\"role\":\"ACCOUNTANT\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.email").value("meera@example.com"))
                .andExpect(jsonPath("$.data.role").value("ACCOUNTANT"));

        ArgumentCaptor<MimeMessage> mailCaptor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender).send(mailCaptor.capture());
        String rawInviteToken = extractTokenFromEmail(extractTextFromMimeMessage(mailCaptor.getValue()));

        Invitation storedInvite = invitationRepository.findByTokenHash(tokenService.hashToken(rawInviteToken)).orElseThrow();
        assertThat(storedInvite.getTokenHash()).isNotEqualTo(rawInviteToken);

        // Wrong user cannot accept Meera's invitation
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + outsiderToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"token\":\"%s\"}", rawInviteToken)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // Meera accepts invitation
        mockMvc.perform(post("/api/v1/invitations/accept")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + meeraToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"token\":\"%s\"}", rawInviteToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.businessId").value(businessId))
                .andExpect(jsonPath("$.data.role").value("ACCOUNTANT"));

        // ACCOUNTANT can read business settings, but cannot update or view members
        mockMvc.perform(get("/api/v1/businesses/" + businessId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + meeraToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/businesses/" + businessId + "/members")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + meeraToken))
                .andExpect(status().isForbidden());

        // Owner lists members and gets ownerMemberId + meeraMemberId
        MvcResult membersResult = mockMvc.perform(get("/api/v1/businesses/" + businessId + "/members")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2))
                .andReturn();

        String membersJson = membersResult.getResponse().getContentAsString();
        long ownerMemberId = ((Number) ((java.util.List<?>) JsonPath.read(
                membersJson, "$.data[?(@.role == 'BUSINESS_OWNER')].id")).get(0)).longValue();
        long meeraMemberId = ((Number) ((java.util.List<?>) JsonPath.read(
                membersJson, "$.data[?(@.role == 'ACCOUNTANT')].id")).get(0)).longValue();

        // Owner promotes Meera to BUSINESS_ADMIN
        mockMvc.perform(patch("/api/v1/businesses/" + businessId + "/members/" + meeraMemberId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"BUSINESS_ADMIN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("BUSINESS_ADMIN"));

        // BUSINESS_ADMIN cannot remove or demote OWNER
        mockMvc.perform(delete("/api/v1/businesses/" + businessId + "/members/" + ownerMemberId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + meeraToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // Even OWNER cannot remove the last active owner -> 409 INVALID_STATE
        mockMvc.perform(delete("/api/v1/businesses/" + businessId + "/members/" + ownerMemberId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVALID_STATE"));

        // Owner removes Meera -> Meera loses access
        mockMvc.perform(delete("/api/v1/businesses/" + businessId + "/members/" + meeraMemberId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/businesses/" + businessId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + meeraToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_A_MEMBER"));
    }

    private void createActiveUser(String name, String email, Role role) {
        userRepository.save(User.builder()
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    private String loginAndGetAccessToken(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"email\":\"%s\",\"password\":\"S3cure!pass99\"}", email)))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.data.accessToken");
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
        Matcher matcher = TOKEN_PARAM_PATTERN.matcher(emailText);
        assertThat(matcher.find()).isTrue();
        return matcher.group(1);
    }
}
