package com.example.VyaparMind.DTO;

import java.time.Instant;

public record AuthSessionResponse(
        String id,
        String userAgent,
        Instant lastUsedAt,
        boolean current
) {
}
