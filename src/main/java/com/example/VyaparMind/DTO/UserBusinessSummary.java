package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.Role;

public record UserBusinessSummary(
        Long businessId,
        String name,
        Role role
) {
}
