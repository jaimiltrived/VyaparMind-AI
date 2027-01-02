package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.LoginResponse;

public record LoginResult(
        LoginResponse response,
        String rawRefreshToken
) {
}
