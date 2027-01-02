package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.Role;

import java.time.Instant;

public record CreateBusinessResponse(
        Long id,
        String name,
        Role role,
        BusinessStatus status,
        Instant createdAt
) {
}
