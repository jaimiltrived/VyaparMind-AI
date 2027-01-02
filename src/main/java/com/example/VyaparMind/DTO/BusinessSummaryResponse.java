package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.Role;

public record BusinessSummaryResponse(
        Long id,
        String name,
        Role role,
        BusinessStatus status
) {
}
