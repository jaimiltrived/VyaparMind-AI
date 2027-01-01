package com.example.VyaparMind.Entity;

import com.fasterxml.jackson.annotation.JsonCreator;

import java.util.Locale;

public enum Role {
    BUSINESS_OWNER,
    BUSINESS_ADMIN,
    ACCOUNTANT,
    EMPLOYEE;

    @JsonCreator
    public static Role fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String normalized = value.trim().toUpperCase(Locale.ROOT);
        return switch (normalized) {
            case "OWNER", "BUSINESS_OWNER" -> BUSINESS_OWNER;
            case "ADMIN", "BUSINESS_ADMIN" -> BUSINESS_ADMIN;
            case "ACCOUNTANT" -> ACCOUNTANT;
            case "EMPLOYEE" -> EMPLOYEE;
            default -> throw new IllegalArgumentException("Unsupported role: " + value);
        };
    }
}
