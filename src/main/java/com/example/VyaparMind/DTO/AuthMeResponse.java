package com.example.VyaparMind.DTO;

import java.util.List;

public record AuthMeResponse(
        Long id,
        String name,
        String email,
        List<UserBusinessSummary> businesses
) {
}
