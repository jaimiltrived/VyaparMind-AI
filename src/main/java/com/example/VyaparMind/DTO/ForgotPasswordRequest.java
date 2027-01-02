package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ForgotPasswordRequest(
        @NotBlank(message = "email is required")
        @Email(message = "must be a valid email")
        String email
) {
}
