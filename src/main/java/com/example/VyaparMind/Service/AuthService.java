package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.AuthMeResponse;
import com.example.VyaparMind.DTO.AuthSessionResponse;
import com.example.VyaparMind.DTO.ChangePasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordRequest;
import com.example.VyaparMind.DTO.ForgotPasswordResponse;
import com.example.VyaparMind.DTO.LoginRequest;
import com.example.VyaparMind.DTO.RegisterRequest;
import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.DTO.ResetPasswordRequest;
import com.example.VyaparMind.DTO.UpdateProfileRequest;
import com.example.VyaparMind.DTO.VerifyEmailRequest;
import com.example.VyaparMind.DTO.VerifyOtpRequest;
import com.example.VyaparMind.DTO.VerifyOtpResponse;

import java.util.List;

public interface AuthService {

    RegisterResponse register(RegisterRequest request);

    void verifyEmail(VerifyEmailRequest request);

    LoginResult login(LoginRequest request, String userAgent);

    RefreshResult refresh(String rawRefreshToken, String userAgent);

    void logout(String rawRefreshToken);

    ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request);

    VerifyOtpResponse verifyOtp(VerifyOtpRequest request);

    void resetPassword(ResetPasswordRequest request);

    AuthMeResponse getMe(Long userId);

    AuthMeResponse updateMe(Long userId, UpdateProfileRequest request);

    List<AuthSessionResponse> getSessions(Long userId, String rawRefreshToken);

    boolean revokeSession(Long userId, String sessionId, String rawRefreshToken);

    void changePassword(Long userId, ChangePasswordRequest request);
}
