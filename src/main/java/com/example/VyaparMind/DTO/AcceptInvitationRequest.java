package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.NotBlank;

public record AcceptInvitationRequest(
        @NotBlank(message = "token is required")
        String token
) {
}
