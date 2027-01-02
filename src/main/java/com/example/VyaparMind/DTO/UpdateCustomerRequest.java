package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateCustomerRequest(
        @NotBlank(message = "name is required")
        @Size(max = 150, message = "name must not exceed 150 characters")
        String name,

        @Email(message = "must be a valid email")
        @Size(max = 255, message = "email must not exceed 255 characters")
        String email,

        @Size(max = 30, message = "phone must not exceed 30 characters")
        String phone,

        @Size(max = 500, message = "address must not exceed 500 characters")
        String address,

        @Size(max = 100, message = "city must not exceed 100 characters")
        String city,

        @Size(max = 100, message = "state must not exceed 100 characters")
        String state,

        @Size(max = 20, message = "gstin must not exceed 20 characters")
        String gstin,

        @Size(max = 50, message = "customerType must not exceed 50 characters")
        String customerType,

        @Min(value = 0, message = "creditDays must be 0 or greater")
        Integer creditDays,

        @Size(max = 1000, message = "notes must not exceed 1000 characters")
        String notes,

        @NotNull(message = "version is required")
        Long version
) {
}
