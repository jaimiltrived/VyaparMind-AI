package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.RegisterRequest;
import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.DTO.VerifyEmailRequest;

public interface AuthService {

    RegisterResponse register(RegisterRequest request);

    void verifyEmail(VerifyEmailRequest request);
}
