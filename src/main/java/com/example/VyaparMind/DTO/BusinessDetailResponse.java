package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.BusinessStatus;

public record BusinessDetailResponse(
        Long id,
        String name,
        String type,
        String email,
        String phone,
        String address,
        String state,
        String country,
        String currency,
        String gstin,
        Integer fyStartMonth,
        BusinessStatus status,
        Long version
) {
}
