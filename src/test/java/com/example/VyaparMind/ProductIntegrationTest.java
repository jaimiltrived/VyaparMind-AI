package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Business;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Product;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import com.example.VyaparMind.Repository.BusinessRepository;
import com.example.VyaparMind.Repository.CustomerRepository;
import com.example.VyaparMind.Repository.InvitationRepository;
import com.example.VyaparMind.Repository.PasswordResetOtpRepository;
import com.example.VyaparMind.Repository.ProductRepository;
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
class ProductIntegrationTest {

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
    private ProductRepository productRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private JavaMailSender mailSender;

    private Business businessA;
    private Business businessB;

    @BeforeEach
    void setUp() {
        productRepository.deleteAll();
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
    void createListGetUpdateAndArchiveProduct_enforcesSkuUniquenessTenancyAndPermissions() throws Exception {
        String ownerAToken = login("ownera@example.com");
        String employeeAToken = login("employeea@example.com");
        String ownerBToken = login("ownerb@example.com");

        // Owner A creates product
        MvcResult createResult = mockMvc.perform(post("/api/v1/products")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bearing 6204",
                                  "sku": "BRG-6204",
                                  "category": "Bearings",
                                  "unit": "PCS",
                                  "salePrice": 450.00,
                                  "purchasePrice": 360.00,
                                  "taxRate": 18.00
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Bearing 6204"))
                .andExpect(jsonPath("$.data.sku").value("BRG-6204"))
                .andExpect(jsonPath("$.data.salePrice").value(450.0))
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.version").value(0))
                .andReturn();

        long productId = ((Number) JsonPath.read(createResult.getResponse().getContentAsString(), "$.data.id")).longValue();

        // Duplicate SKU in same business -> 409 DUPLICATE
        mockMvc.perform(post("/api/v1/products")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bearing Duplicate",
                                  "sku": "brg-6204",
                                  "unit": "PCS",
                                  "salePrice": 500.00,
                                  "purchasePrice": 400.00,
                                  "taxRate": 18.00
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE"));

        // Same SKU in Business B is allowed -> 201 Created
        mockMvc.perform(post("/api/v1/products")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerBToken)
                        .header("X-Business-Id", businessB.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bearing 6204",
                                  "sku": "BRG-6204",
                                  "unit": "PCS",
                                  "salePrice": 460.00,
                                  "purchasePrice": 370.00,
                                  "taxRate": 18.00
                                }
                                """))
                .andExpect(status().isCreated());

        // Search & pagination in Business A
        mockMvc.perform(get("/api/v1/products?q=bearing&status=ACTIVE&page=0&size=20")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.items[0].sku").value("BRG-6204"))
                .andExpect(jsonPath("$.data.totalItems").value(1));

        // Cross-tenant isolation: Owner B querying Business A's product under Business B -> 404 NOT_FOUND
        mockMvc.perform(get("/api/v1/products/" + productId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerBToken)
                        .header("X-Business-Id", businessB.getId()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));

        // Update with valid version -> 200 (version increments to 1)
        mockMvc.perform(put("/api/v1/products/" + productId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Bearing 6204 Heavy Duty",
                                  "sku": "BRG-6204",
                                  "category": "Bearings",
                                  "unit": "PCS",
                                  "salePrice": 475.00,
                                  "purchasePrice": 375.00,
                                  "taxRate": 18.00,
                                  "version": 0
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Bearing 6204 Heavy Duty"))
                .andExpect(jsonPath("$.data.version").value(1));

        // Stale version -> 409 STALE_VERSION
        mockMvc.perform(put("/api/v1/products/" + productId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Stale Update",
                                  "sku": "BRG-6204",
                                  "unit": "PCS",
                                  "salePrice": 475.00,
                                  "purchasePrice": 375.00,
                                  "taxRate": 18.00,
                                  "version": 0
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("STALE_VERSION"));

        // EMPLOYEE cannot archive product -> 403 FORBIDDEN
        mockMvc.perform(delete("/api/v1/products/" + productId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // OWNER archives product -> 200 and status becomes ARCHIVED
        mockMvc.perform(delete("/api/v1/products/" + productId)
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        Product archived = productRepository.findByIdAndBusinessId(productId, businessA.getId()).orElseThrow();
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
