package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.NotEmpty;

import java.util.Map;

public record ImportPreviewRequest(
        @NotEmpty(message = "mapping is required")
        Map<String, String> mapping
) {
}
