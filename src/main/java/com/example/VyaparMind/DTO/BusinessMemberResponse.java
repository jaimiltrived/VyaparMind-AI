package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.Role;

public record BusinessMemberResponse(
        Long id,
        Long userId,
        String name,
        Role role,
        MembershipStatus status
) {
}
