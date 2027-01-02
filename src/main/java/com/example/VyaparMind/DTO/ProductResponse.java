package com.example.VyaparMind.DTO;

import com.example.VyaparMind.Entity.PartyStatus;

import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String name,
        String sku,
        String category,
        String unit,
        BigDecimal salePrice,
        BigDecimal purchasePrice,
        BigDecimal taxRate,
        PartyStatus status,
        Long version
) {
}
