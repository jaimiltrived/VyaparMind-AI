package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.PartyStatus;

import java.time.Instant;

public record SupplierResponse(
        Long id,
        String name,
        String email,
        String phone,
        String address,
        String city,
        String state,
        String gstin,
        String category,
        Integer creditDays,
        String notes,
        PartyStatus status,
        Long version,
        Instant createdAt
) {
}
