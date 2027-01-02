package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.PartyStatus;

import java.time.Instant;

public record CustomerDetailResponse(
        Long id,
        String name,
        String email,
        String phone,
        String address,
        String city,
        String state,
        String gstin,
        String customerType,
        Integer creditDays,
        String notes,
        PartyStatus status,
        Long version,
        Instant createdAt,
        CustomerSummaryStats summary
) {
}
