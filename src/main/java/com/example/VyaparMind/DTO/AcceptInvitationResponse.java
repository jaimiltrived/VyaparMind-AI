package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.Role;

public record AcceptInvitationResponse(
        Long businessId,
        Role role
) {
}
