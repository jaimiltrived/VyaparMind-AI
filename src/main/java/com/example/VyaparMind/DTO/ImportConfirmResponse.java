package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.ImportStatus;

public record ImportConfirmResponse(
        Long id,
        ImportStatus status,
        int imported,
        int skipped
) {
}
