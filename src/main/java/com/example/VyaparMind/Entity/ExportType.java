package com.example.VyaparMind.Entity;

import java.util.Locale;

public enum ExportType {
    CUSTOMERS,
    SUPPLIERS,
    PRODUCTS,
    INVOICES,
    PAYMENTS,
    EXPENSES,
    RECEIVABLES,
    PAYABLES;

    public static ExportType fromPath(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Export type is required");
        }
        return ExportType.valueOf(value.trim().toUpperCase(Locale.ROOT));
    }
}
