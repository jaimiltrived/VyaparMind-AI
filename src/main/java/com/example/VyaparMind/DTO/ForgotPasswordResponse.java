package com.example.VyaparMind.DTO;

public record ForgotPasswordResponse(
        String resetRequestId,
        String message
) {
}
