package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Business;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.Supplier;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import com.example.VyaparMind.Repository.BusinessRepository;
import com.example.VyaparMind.Repository.CustomerRepository;
import com.example.VyaparMind.Repository.InvitationRepository;
import com.example.VyaparMind.Repository.PasswordResetOtpRepository;
import com.example.VyaparMind.Repository.RefreshTokenRepository;
import com.example.VyaparMind.Repository.ResetPasswordTokenRepository;
import com.example.VyaparMind.Repository.SupplierRepository;
import com.example.VyaparMind.Repository.UserActionTokenRepository;
import com.example.VyaparMind.Repository.UserRepository;
import com.jayway.jsonpath.JsonPath;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SupplierIntegrationTest {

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
    private CustomerRepository customerRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private JavaMailSender mailSender;

    private Business businessA;
    private Business businessB;

    @BeforeEach
    void setUp() {
        supplierRepository.deleteAll();
        customerRepository.deleteAll();
        invitationRepository.deleteAll();
        membershipRepository.deleteAll();
        businessRepository.deleteAll();
        resetPasswordTokenRepository.deleteAll();
        passwordResetOtpRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userActionTokenRepository.deleteAll();
        userRepository.deleteAll();

        User ownerA = createUser("Owner A", "ownera@example.com", Role.BUSINESS_OWNER);
        User employeeA = createUser("Employee A", "employeea@example.com", Role.EMPLOYEE);
        User ownerB = createUser("Owner B", "ownerb@example.com", Role.BUSINESS_OWNER);

        businessA = createBusiness("Business A");
        businessB = createBusiness("Business B");

        addMember(businessA, ownerA, Role.BUSINESS_OWNER);
        addMember(businessA, employeeA, Role.EMPLOYEE);
        addMember(businessB, ownerB, Role.BUSINESS_OWNER);
    }

    @Test
    void createListGetUpdateAndArchiveSupplier_enforcesTenancyPermissionsAndVersion() throws Exception {
        String ownerAToken = login("ownera@example.com");
        String employeeAToken = login("employeea@example.com");
        String ownerBToken = login("ownerb@example.com");

        // Missing X-Business-Id -> 400
        mockMvc.perform(get("/api/v1/suppliers")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        // Owner A creates supplier
        MvcResult createResult = mockMvc.perform(post("/api/v1/suppliers")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Gujarat Steel Supply",
                                  "phone": "9822222222",
                                  "gstin": null,
                                  "category": "RAW_MATERIAL",
                                  "creditDays": 45
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Gujarat Steel Supply"))
                .andExpect(jsonPath("$.data.category").value("RAW_MATERIAL"))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.version").value(0))
                .andReturn();

        long supplierId = ((Number) JsonPath.read(createResult.getResponse().getContentAsString(), "$.data.id")).longValue();

        // Create second supplier via Employee A
        mockMvc.perform(post("/api/v1/suppliers")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Saurashtra Packaging",
                                  "phone": "9833333333",
                                  "category": "PACKAGING",
                                  "creditDays": 30
                                }
                                """))
                .andExpect(status().isCreated());

        // Search & pagination
        mockMvc.perform(get("/api/v1/suppliers?q=steel&status=ACTIVE&page=0&size=20")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.items[0].name").value("Gujarat Steel Supply"))
                .andExpect(jsonPath("$.data.totalItems").value(1));

        // GET /suppliers/{id} returns detail + summary (billed, paid, outstanding, overdue)
        mockMvc.perform(get("/api/v1/suppliers/" + supplierId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.summary.billed").value(0.0))
                .andExpect(jsonPath("$.data.summary.paid").value(0.0))
                .andExpect(jsonPath("$.data.summary.outstanding").value(0.0))
                .andExpect(jsonPath("$.data.summary.overdue").value(0.0));

        // Cross-tenant isolation: Owner B querying Business A's supplier under Business B -> 404 NOT_FOUND
        mockMvc.perform(get("/api/v1/suppliers/" + supplierId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerBToken)
                        .header("X-Business-Id", businessB.getId()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));

        // Non-member accessing Business A -> 403 NOT_A_MEMBER
        mockMvc.perform(get("/api/v1/suppliers")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerBToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_A_MEMBER"));

        // Update with valid version -> 200 (version increments to 1)
        mockMvc.perform(put("/api/v1/suppliers/" + supplierId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Gujarat Steel Supply Pvt Ltd",
                                  "phone": "9822222222",
                                  "category": "RAW_MATERIAL",
                                  "creditDays": 60,
                                  "version": 0
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Gujarat Steel Supply Pvt Ltd"))
                .andExpect(jsonPath("$.data.version").value(1));

        // Stale version -> 409 STALE_VERSION
        mockMvc.perform(put("/api/v1/suppliers/" + supplierId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Stale Update",
                                  "creditDays": 30,
                                  "version": 0
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STALE_VERSION"));

        // EMPLOYEE cannot archive supplier -> 403 FORBIDDEN
        mockMvc.perform(delete("/api/v1/suppliers/" + supplierId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // OWNER archives supplier -> 200 and status becomes ARCHIVED
        mockMvc.perform(delete("/api/v1/suppliers/" + supplierId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        Supplier archived = supplierRepository.findByIdAndBusinessId(supplierId, businessA.getId()).orElseThrow();
        assertThat(archived.getStatus()).isEqualTo(PartyStatus.ARCHIVED);
    }

    private User createUser(String name, String email, Role role) {
        return userRepository.save(User.builder()
                .name(name)
                .email(email)
                .passwordHash(passwordEncoder.encode("S3cure!pass99"))
                .role(role)
                .status(UserStatus.ACTIVE)
                .build());
    }

    private Business createBusiness(String name) {
        return businessRepository.save(Business.builder()
                .name(name)
                .type("WHOLESALE")
                .country("IN")
                .currency("INR")
                .fyStartMonth(4)
                .status(BusinessStatus.ACTIVE)
                .build());
    }

    private void addMember(Business business, User user, Role role) {
        membershipRepository.save(BusinessMembership.builder()
                .business(business)
                .user(user)
                .role(role)
                .status(MembershipStatus.ACTIVE)
                .build());
    }

    private String login(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format("{\"email\":\"%s\",\"password\":\"S3cure!pass99\"}", email)))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.data.accessToken");
    }
}
