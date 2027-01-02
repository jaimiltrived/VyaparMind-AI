package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Business;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.Role;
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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ImportIntegrationTest {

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
    }

    @Test
    void uploadPreviewAndConfirmCustomers_importsValidRowsAndSkipsInvalid() throws Exception {
        String ownerAToken = login("ownera@example.com");

        String csvContent = """
                Name,Mobile,Email
                Shree Hardware,9811111111,shree@example.com
                Patel Traders,9822222222,patel@example.com
                Bad Row,123,bad@example.com
                """;
        MockMultipartFile csvFile = new MockMultipartFile(
                "file",
                "customers.csv",
                "text/csv",
                csvContent.getBytes(StandardCharsets.UTF_8)
        );

        MvcResult uploadResult = mockMvc.perform(multipart("/api/v1/imports")
                        .file(csvFile)
                        .param("type", "CUSTOMER")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("UPLOADED"))
                .andExpect(jsonPath("$.data.columns[0]").value("Name"))
                .andExpect(jsonPath("$.data.suggestedMapping.Name").value("name"))
                .andExpect(jsonPath("$.data.suggestedMapping.Mobile").value("phone"))
                .andReturn();

        long importId = ((Number) JsonPath.read(uploadResult.getResponse().getContentAsString(), "$.data.id")).longValue();

        // Preview
        mockMvc.perform(post("/api/v1/imports/" + importId + "/preview")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "mapping": {
                                    "Name": "name",
                                    "Mobile": "phone",
                                    "Email": "email"
                                  }
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PREVIEWED"))
                .andExpect(jsonPath("$.data.validRows").value(2))
                .andExpect(jsonPath("$.data.invalidRows.length()").value(1))
                .andExpect(jsonPath("$.data.invalidRows[0].row").value(4))
                .andExpect(jsonPath("$.data.invalidRows[0].errors[0]").value("phone is invalid"));

        // Confirm with skipInvalid=false -> 400 VALIDATION_ERROR
        mockMvc.perform(post("/api/v1/imports/" + importId + "/confirm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skipInvalid\":false}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        // Confirm with skipInvalid=true -> 200 COMPLETED
        mockMvc.perform(post("/api/v1/imports/" + importId + "/confirm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skipInvalid\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("COMPLETED"))
                .andExpect(jsonPath("$.data.imported").value(2))
                .andExpect(jsonPath("$.data.skipped").value(1));

        assertThat(customerRepository.count()).isEqualTo(2);

        // Re-confirming completed import -> 409 INVALID_STATE
        mockMvc.perform(post("/api/v1/imports/" + importId + "/confirm")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"skipInvalid\":true}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVALID_STATE"));
    }

    @Test
    void import_enforcesPermissionsBadCsvAndCrossTenantIsolation() throws Exception {
        String ownerAToken = login("ownera@example.com");
        String employeeAToken = login("employeea@example.com");
        String ownerBToken = login("ownerb@example.com");

        // EMPLOYEE cannot upload -> 403 FORBIDDEN
        MockMultipartFile validCsv = new MockMultipartFile(
                "file",
                "customers.csv",
                "text/csv",
                "Name,Mobile\nShree,9811111111\n".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(multipart("/api/v1/imports")
                        .file(validCsv)
                        .param("type", "CUSTOMER")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + employeeAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));

        // Empty CSV -> 400 VALIDATION_ERROR
        MockMultipartFile emptyCsv = new MockMultipartFile(
                "file",
                "empty.csv",
                "text/csv",
                new byte[0]
        );
        mockMvc.perform(multipart("/api/v1/imports")
                        .file(emptyCsv)
                        .param("type", "CUSTOMER")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        // Owner A uploads, Owner B tries to preview -> 404 NOT_FOUND
        MvcResult uploadResult = mockMvc.perform(multipart("/api/v1/imports")
                        .file(validCsv)
                        .param("type", "CUSTOMER")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerAToken)
                        .header("X-Business-Id", businessA.getId()))
                .andExpect(status().isCreated())
                .andReturn();
        long importId = ((Number) JsonPath.read(uploadResult.getResponse().getContentAsString(), "$.data.id")).longValue();

        mockMvc.perform(post("/api/v1/imports/" + importId + "/preview")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + ownerBToken)
                        .header("X-Business-Id", businessB.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"mapping\":{\"Name\":\"name\"}}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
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
