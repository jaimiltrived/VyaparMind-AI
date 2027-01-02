package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.RefreshResponse;

public record RefreshResult(
        RefreshResponse response,
        String rawRefreshToken
) {
}
