package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.UserStatus;

public record RegisterResponse(
        Long id,
        String name,
        String email,
        Role role,
        UserStatus status
) {
}
