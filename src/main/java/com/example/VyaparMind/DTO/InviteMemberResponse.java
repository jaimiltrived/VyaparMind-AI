package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.Role;

import java.time.Instant;

public record InviteMemberResponse(
        Long invitationId,
        String email,
        Role role,
        Instant expiresAt
) {
}
