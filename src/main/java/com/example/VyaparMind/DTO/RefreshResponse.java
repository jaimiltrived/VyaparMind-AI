package com.example.VyaparMind.DTO;

public record RefreshResponse(
        String accessToken,
        long expiresIn
) {
}
