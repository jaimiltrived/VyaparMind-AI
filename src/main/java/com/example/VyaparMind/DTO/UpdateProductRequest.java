package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record UpdateProductRequest(
        @NotBlank(message = "name is required")
        @Size(max = 150, message = "name must not exceed 150 characters")
        String name,

        @Size(max = 80, message = "sku must not exceed 80 characters")
        String sku,

        @Size(max = 100, message = "category must not exceed 100 characters")
        String category,

        @NotBlank(message = "unit is required")
        @Size(max = 30, message = "unit must not exceed 30 characters")
        String unit,

        @NotNull(message = "salePrice is required")
        @DecimalMin(value = "0.00", message = "salePrice must be 0 or greater")
        BigDecimal salePrice,

        @NotNull(message = "purchasePrice is required")
        @DecimalMin(value = "0.00", message = "purchasePrice must be 0 or greater")
        BigDecimal purchasePrice,

        @NotNull(message = "taxRate is required")
        @DecimalMin(value = "0.00", message = "taxRate must be 0 or greater")
        BigDecimal taxRate,

        @NotNull(message = "version is required")
        Long version
) {
}
