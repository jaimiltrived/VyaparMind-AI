package com.example.VyaparMind.Controller;

import com.example.VyaparMind.Config.CustomUserDetails;
import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.AuthMeResponse;
import com.example.VyaparMind.DTO.AuthSessionResponse;
import com.example.VyaparMind.DTO.ChangePasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordResponse;
import com.example.VyaparMind.DTO.LoginRequest;
import com.example.VyaparMind.DTO.LoginResponse;
import com.example.VyaparMind.DTO.RefreshResponse;
import com.example.VyaparMind.DTO.RegisterRequest;
import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.DTO.ResetPasswordRequest;
import com.example.VyaparMind.DTO.UpdateProfileRequest;
import com.example.VyaparMind.DTO.VerifyEmailRequest;
import com.example.VyaparMind.DTO.VerifyOtpRequest;
import com.example.VyaparMind.DTO.VerifyOtpResponse;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.Service.AuthService;
import com.example.VyaparMind.Service.LoginResult;
import com.example.VyaparMind.Service.RefreshResult;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String REFRESH_COOKIE_NAME = "refreshToken";
    private static final String REFRESH_COOKIE_PATH = "/api/v1/auth";

    private final AuthService authService;

    @Value("${app.jwt.refresh-expiration-days:7}")
    private long refreshExpirationDays;

    @Value("${app.cookie.secure:true}")
    private boolean cookieSecure;

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String allowedOrigins;

    @PostMapping("/register")
    public ResponseEntity<APIResponse<RegisterResponse>> register(@Valid @RequestBody RegisterRequest request) {
        RegisterResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(
                        response,
                        HttpStatus.CREATED.value(),
                        "User registered successfully. Please verify your email."
                ));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<APIResponse<Void>> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        authService.verifyEmail(request);
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Email verified successfully")
        );
    }

    @PostMapping("/login")
    public ResponseEntity<APIResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent
    ) {
        LoginResult result = authService.login(request, userAgent);
        ResponseCookie cookie = buildRefreshCookie(result.rawRefreshToken(), Duration.ofDays(refreshExpirationDays));
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(APIResponse.success(result.response(), HttpStatus.OK.value(), "Login successful"));
    }

    @PostMapping("/refresh")
    public ResponseEntity<APIResponse<RefreshResponse>> refresh(
            @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken,
            @RequestHeader(value = HttpHeaders.ORIGIN, required = false) String origin,
            @RequestHeader(value = HttpHeaders.USER_AGENT, required = false) String userAgent
    ) {
        validateOriginIfPresent(origin);
        RefreshResult result = authService.refresh(refreshToken, userAgent);
        ResponseCookie cookie = buildRefreshCookie(result.rawRefreshToken(), Duration.ofDays(refreshExpirationDays));
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(APIResponse.success(result.response(), HttpStatus.OK.value(), "Token refreshed successfully"));
    }

    @PostMapping("/logout")
    public ResponseEntity<APIResponse<Void>> logout(
            @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken,
            @RequestHeader(value = HttpHeaders.ORIGIN, required = false) String origin
    ) {
        validateOriginIfPresent(origin);
        authService.logout(refreshToken);
        ResponseCookie clearedCookie = buildRefreshCookie("", Duration.ZERO);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, clearedCookie.toString())
                .body(APIResponse.success(null, HttpStatus.OK.value(), "Logged out successfully"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<APIResponse<ForgotPasswordResponse>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request
    ) {
        ForgotPasswordResponse response = authService.forgotPassword(request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Password reset OTP processed")
        );
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<APIResponse<VerifyOtpResponse>> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request
    ) {
        VerifyOtpResponse response = authService.verifyOtp(request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "OTP verified successfully")
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<APIResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request
    ) {
        authService.resetPassword(request);
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Password reset successfully")
        );
    }

    @PostMapping("/change-password")
    public ResponseEntity<APIResponse<Void>> changePassword(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(userDetails.getId(), request);
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Password changed successfully")
        );
    }

    @GetMapping("/me")
    public ResponseEntity<APIResponse<AuthMeResponse>> getMe(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        AuthMeResponse response = authService.getMe(userDetails.getId());
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Profile fetched successfully")
        );
    }

    @PatchMapping("/me")
    public ResponseEntity<APIResponse<AuthMeResponse>> updateMe(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request
    ) {
        AuthMeResponse response = authService.updateMe(userDetails.getId(), request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Profile updated successfully")
        );
    }

    @GetMapping("/sessions")
    public ResponseEntity<APIResponse<List<AuthSessionResponse>>> getSessions(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken
    ) {
        List<AuthSessionResponse> response = authService.getSessions(userDetails.getId(), refreshToken);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Active sessions fetched successfully")
        );
    }

    @DeleteMapping("/sessions/{sessionId}")
    public ResponseEntity<APIResponse<Void>> revokeSession(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String sessionId,
            @CookieValue(name = REFRESH_COOKIE_NAME, required = false) String refreshToken
    ) {
        boolean revokedCurrentSession = authService.revokeSession(userDetails.getId(), sessionId, refreshToken);
        ResponseEntity.BodyBuilder responseBuilder = ResponseEntity.ok();
        if (revokedCurrentSession) {
            ResponseCookie clearedCookie = buildRefreshCookie("", Duration.ZERO);
            responseBuilder.header(HttpHeaders.SET_COOKIE, clearedCookie.toString());
        }
        return responseBuilder.body(
                APIResponse.success(null, HttpStatus.OK.value(), "Session revoked successfully")
        );
    }

    private ResponseCookie buildRefreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE_NAME, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path(REFRESH_COOKIE_PATH)
                .maxAge(maxAge)
                .build();
    }

    private void validateOriginIfPresent(String origin) {
        if (origin == null || origin.isBlank()) {
            return;
        }
        boolean allowed = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .anyMatch(configured -> configured.equalsIgnoreCase(origin.trim()));
        if (!allowed) {
            throw new BusinessLogicException(ErrorCode.FORBIDDEN, "Origin not allowed");
        }
    }
}
