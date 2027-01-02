package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Business;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.Customer;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Product;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.Supplier;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import com.example.VyaparMind.Repository.BusinessRepository;
import com.example.VyaparMind.Repository.CustomerRepository;
import com.example.VyaparMind.Repository.ImportJobRepository;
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

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.asyncDispatch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ExportIntegrationTest {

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
    private ImportJobRepository importJobRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @MockitoBean
    private JavaMailSender mailSender;

    private Business businessA;
    private Business businessB;

    @BeforeEach
    void setUp() {
        importJobRepository.deleteAll();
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

        customerRepository.save(Customer.builder()
                .businessId(businessA.getId())
                .name("Shree Hardware")
                .phone("9811111111")
                .creditDays(30)
                .status(PartyStatus.ACTIVE)
                .build());
        customerRepository.save(Customer.builder()
                .businessId(businessB.getId())
                .name("Other Tenant Customer")
                .phone("9899999999")
                .creditDays(15)
                .status(PartyStatus.ACTIVE)
                .build());

        supplierRepository.save(Supplier.builder()
                .businessId(businessA.getId())
                .name("Gujarat Steel")
                .category("RAW_MATERIAL")
                .creditDays(45)
                .status(PartyStatus.ACTIVE)
                .build());

        productRepository.save(Product.builder()
                .businessId(businessA.getId())
                .name("Bearing 6204")
                .sku("BRG-6204")
                .unit("PCS")
                .salePrice(new BigDecimal("450.00"))
                .purchasePrice(new BigDecimal("360.00"))
                .taxRate(new BigDecimal("18.00"))
                .status(PartyStatus.ACTIVE)
                .build());
    }

    @Test
    void exportCsv_returnsTenantScopedCsvForMasterDataAndFinanceTypes() throws Exception {
        String ownerAToken = login("ownera@example.com");

        // Customers CSV only includes Business A's customer
        MvcResult customersAsync = mockMvc.perform(get("/api/v1/exports/customers?format=csv")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(request().asyncStarted())
                .andReturn();
        MvcResult customersResult = mockMvc.perform(asyncDispatch(customersAsync))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"customers.csv\""))
                .andReturn();

        String customersCsv = customersResult.getResponse().getContentAsString();
        assertThat(customersCsv).contains("Shree Hardware");
        assertThat(customersCsv).doesNotContain("Other Tenant Customer");

        // Suppliers CSV
        assertThat(fetchCsv("suppliers", ownerAToken, businessA.getId())).contains("Gujarat Steel");

        // Products CSV
        assertThat(fetchCsv("products", ownerAToken, businessA.getId())).contains("BRG-6204");

        // Invoices CSV (empty header for now)
        assertThat(fetchCsv("invoices", ownerAToken, businessA.getId())).contains("id,type,number,partyId");
    }

    @Test
    void exportCsv_enforcesPermissionsTenancyAndValidation() throws Exception {
        String ownerAToken = login("ownera@example.com");
        String employeeAToken = login("employeea@example.com");
        String ownerBToken = login("ownerb@example.com");

        // EMPLOYEE cannot export -> 403 FORBIDDEN
        mockMvc.perform(get("/api/v1/exports/customers?format=csv")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // Non-member -> 403 NOT_A_MEMBER
        mockMvc.perform(get("/api/v1/exports/customers?format=csv")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerBToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_A_MEMBER"));

        // Invalid export type -> 400 VALIDATION_ERROR
        mockMvc.perform(get("/api/v1/exports/unknown?format=csv")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    void exportCsv_neutralizesFormulaInjectionPayloads() throws Exception {
        customerRepository.save(Customer.builder()
                .businessId(businessA.getId())
                .name("=CMD|'/C calc'!A0")
                .address("+SUM(A1:A2)")
                .creditDays(0)
                .status(PartyStatus.ACTIVE)
                .build());

        String ownerAToken = login("ownera@example.com");
        String csv = fetchCsv("customers", ownerAToken, businessA.getId());
        assertThat(csv).contains("'=CMD|'/C calc'!A0");
        assertThat(csv).contains("'+SUM(A1:A2)");
    }

    private String fetchCsv(String type, String token, Long businessId) throws Exception {
        MvcResult asyncResult = mockMvc.perform(get("/api/v1/exports/" + type + "?format=csv")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header("X-Business-Id", businessId))
                .andExpect(request().asyncStarted())
                .andReturn();
        MvcResult result = mockMvc.perform(asyncDispatch(asyncResult))
                .andExpect(status().isOk())
                .andReturn();
        return result.getResponse().getContentAsString();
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
