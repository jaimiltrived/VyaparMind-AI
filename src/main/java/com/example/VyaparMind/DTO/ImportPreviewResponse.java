package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.ImportStatus;

import java.util.List;

public record ImportPreviewResponse(
        Long id,
        ImportStatus status,
        int validRows,
        List<ImportRowError> invalidRows
) {
}
