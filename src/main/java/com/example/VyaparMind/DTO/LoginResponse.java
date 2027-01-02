package com.example.VyaparMind.DTO;

public record LoginResponse(
        String accessToken,
        long expiresIn,
        AuthUserSummary user
) {
}
