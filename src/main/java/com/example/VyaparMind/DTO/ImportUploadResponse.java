package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.ImportStatus;

import java.util.List;
import java.util.Map;

public record ImportUploadResponse(
        Long id,
        ImportStatus status,
        List<String> columns,
        Map<String, String> suggestedMapping
) {
}
