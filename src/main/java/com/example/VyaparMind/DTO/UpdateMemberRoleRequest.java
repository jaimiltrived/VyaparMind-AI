package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.Role;
import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleRequest(
        @NotNull(message = "role is required")
        Role role
) {
}
