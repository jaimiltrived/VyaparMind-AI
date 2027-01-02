package com.example.VyaparMind.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateBusinessRequest(
        @NotBlank(message = "name is required")
        @Size(max = 150, message = "name must not exceed 150 characters")
        String name,

        @NotBlank(message = "type is required")
        @Size(max = 50, message = "type must not exceed 50 characters")
        String type,

        @Email(message = "must be a valid email")
        @Size(max = 255, message = "email must not exceed 255 characters")
        String email,

        @Size(max = 30, message = "phone must not exceed 30 characters")
        String phone,

        @Size(max = 500, message = "address must not exceed 500 characters")
        String address,

        @Size(max = 100, message = "state must not exceed 100 characters")
        String state,

        @Size(max = 10, message = "country must not exceed 10 characters")
        String country,

        @Size(max = 10, message = "currency must not exceed 10 characters")
        String currency,

        @Size(max = 20, message = "gstin must not exceed 20 characters")
        String gstin,

        @Min(value = 1, message = "fyStartMonth must be between 1 and 12")
        @Max(value = 12, message = "fyStartMonth must be between 1 and 12")
        Integer fyStartMonth,

        @NotNull(message = "version is required")
        Long version
) {
}
