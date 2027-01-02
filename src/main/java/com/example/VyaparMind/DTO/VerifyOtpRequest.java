package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VerifyOtpRequest(
        @NotBlank(message = "resetRequestId is required")
        String resetRequestId,

        @NotBlank(message = "otp is required")
        @Pattern(regexp = "^\\d{6}$", message = "otp must be a 6-digit code")
        String otp
) {
}
