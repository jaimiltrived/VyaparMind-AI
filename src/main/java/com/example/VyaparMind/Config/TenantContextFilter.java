package com.example.VyaparMind.Config;

import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Component
@RequiredArgsConstructor
public class TenantContextFilter extends OncePerRequestFilter {

    private static final String BUSINESS_HEADER = "X-Business-Id";
    private static final Pattern BUSINESS_PATH_PATTERN = Pattern.compile("^/api/v1/businesses/(\\d+)(?:/.*)?$");
    private static final List<String> TENANT_SCOPED_PREFIXES = List.of(
            "/api/v1/customers",
            "/api/v1/suppliers",
            "/api/v1/products",
            "/api/v1/imports",
            "/api/v1/exports"
    );

    private final BusinessMembershipRepository membershipRepository;
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails userDetails)) {
                filterChain.doFilter(request, response);
                return;
            }

            Long pathBusinessId = extractBusinessIdFromPath(request.getRequestURI());
            String headerValue = request.getHeader(BUSINESS_HEADER);

            Long headerBusinessId = null;
            if (headerValue != null && !headerValue.isBlank()) {
                try {
                    headerBusinessId = Long.valueOf(headerValue.trim());
                } catch (NumberFormatException ex) {
                    writeProblem(response, HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, "Invalid X-Business-Id header");
                    return;
                }
            }

            if (pathBusinessId != null && headerBusinessId != null && !pathBusinessId.equals(headerBusinessId)) {
                writeProblem(response, HttpStatus.FORBIDDEN, ErrorCode.FORBIDDEN, "X-Business-Id does not match path business id");
                return;
            }

            Long targetBusinessId = pathBusinessId != null ? pathBusinessId : headerBusinessId;
            if (targetBusinessId == null) {
                if (requiresBusinessHeader(request.getRequestURI())) {
                    writeProblem(response, HttpStatus.BAD_REQUEST, ErrorCode.VALIDATION_ERROR, "Required header 'X-Business-Id' is missing");
                    return;
                }
                filterChain.doFilter(request, response);
                return;
            }

            Optional<BusinessMembership> membershipOpt = membershipRepository
                    .findByBusinessIdAndUserIdAndStatus(targetBusinessId, userDetails.getId(), MembershipStatus.ACTIVE);

            if (membershipOpt.isEmpty()) {
                log.warn("User userId={} denied access to businessId={} (not an active member)",
                        userDetails.getId(), targetBusinessId);
                writeProblem(response, HttpStatus.FORBIDDEN, ErrorCode.NOT_A_MEMBER, "Not an active member of this business");
                return;
            }

            BusinessMembership membership = membershipOpt.get();
            Set<Permission> permissions = RolePermissions.permissionsFor(membership.getRole());

            TenantContext context = new TenantContext(
                    userDetails.getId(),
                    targetBusinessId,
                    membership.getRole(),
                    permissions
            );
            TenantContextHolder.set(context);

            List<GrantedAuthority> authorities = new ArrayList<>();
            authorities.add(new SimpleGrantedAuthority("ROLE_" + membership.getRole().name()));
            for (Permission permission : permissions) {
                authorities.add(new SimpleGrantedAuthority(permission.name()));
            }

            UsernamePasswordAuthenticationToken enrichedAuth =
                    new UsernamePasswordAuthenticationToken(userDetails, null, authorities);
            enrichedAuth.setDetails(authentication.getDetails());
            SecurityContextHolder.getContext().setAuthentication(enrichedAuth);

            filterChain.doFilter(request, response);
        } finally {
            TenantContextHolder.clear();
        }
    }

    private boolean requiresBusinessHeader(String uri) {
        if (uri == null) {
            return false;
        }
        return TENANT_SCOPED_PREFIXES.stream().anyMatch(uri::startsWith);
    }

    private Long extractBusinessIdFromPath(String uri) {
        if (uri == null) {
            return null;
        }
        Matcher matcher = BUSINESS_PATH_PATTERN.matcher(uri);
        if (matcher.matches()) {
            return Long.valueOf(matcher.group(1));
        }
        return null;
    }

    private void writeProblem(HttpServletResponse response, HttpStatus status, ErrorCode code, String detail)
            throws IOException {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create("about:blank"));
        problem.setTitle(code.getDefaultTitle());
        problem.setProperty("code", code.name());
        String traceId = MDC.get("traceId");
        problem.setProperty("traceId", (traceId != null && !traceId.isBlank())
                ? traceId
                : UUID.randomUUID().toString().substring(0, 8));

        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), problem);
    }
}
