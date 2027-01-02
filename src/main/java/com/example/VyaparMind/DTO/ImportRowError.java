package com.example.VyaparMind.DTO;

import java.util.List;

public record ImportRowError(
        int row,
        List<String> errors
) {
}
