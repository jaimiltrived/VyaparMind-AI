package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InviteMemberRequest(
        @NotBlank(message = "email is required")
        @Email(message = "must be a valid email")
        String email,

        @NotNull(message = "role is required")
        Role role
) {
}
