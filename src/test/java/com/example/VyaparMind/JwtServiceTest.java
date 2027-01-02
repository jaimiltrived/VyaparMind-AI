package com.example.VyaparMind;

import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.Entity.UserStatus;
import com.example.VyaparMind.Service.JwtService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String VALID_BASE64_SECRET = "uQAjZLPKGo3kbFEWnZmLHRvxDfXtOOnU8SoYBRE1lzA=";

    private JwtService createJwtService(String secret, String issuer) {
        JwtService service = new JwtService();
        ReflectionTestUtils.setField(service, "jwtSecret", secret);
        ReflectionTestUtils.setField(service, "jwtIssuer", issuer);
        ReflectionTestUtils.setField(service, "accessExpirationSeconds", 900L);
        ReflectionTestUtils.invokeMethod(service, "init");
        return service;
    }

    @Test
    void init_rejectsNonBase64PlaintextSecret() {
        JwtService service = new JwtService();
        ReflectionTestUtils.setField(service, "jwtSecret", "not-valid-base64-plaintext-secret-with-32-bytes!");
        ReflectionTestUtils.setField(service, "jwtIssuer", "vyaparmind-api");

        assertThatThrownBy(() -> ReflectionTestUtils.invokeMethod(service, "init"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Base64");
    }

    @Test
    void generateAndParse_setsAndEnforcesIssuerClaim() {
        JwtService service = createJwtService(VALID_BASE64_SECRET, "vyaparmind-api");
        User user = User.builder()
                .name("Owner")
                .email("owner@example.com")
                .passwordHash("hash")
                .role(Role.BUSINESS_OWNER)
                .status(UserStatus.ACTIVE)
                .build();
        ReflectionTestUtils.setField(user, "id", 42L);

        String token = service.generateAccessToken(user);
        Claims claims = service.parseAndValidate(token);

        assertThat(claims.getIssuer()).isEqualTo("vyaparmind-api");
        assertThat(claims.getSubject()).isEqualTo("42");

        String wrongIssuerToken = Jwts.builder()
                .issuer("other-issuer")
                .subject("42")
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(300)))
                .signWith(Keys.hmacShaKeyFor(Decoders.BASE64.decode(VALID_BASE64_SECRET)))
                .compact();

        assertThatThrownBy(() -> service.parseAndValidate(wrongIssuerToken))
                .isInstanceOf(JwtException.class);
    }
}
