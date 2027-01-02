package com.example.VyaparMind.DTO;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SupplierSummaryStats(
        long invoiceCount,
        BigDecimal billed,
        BigDecimal paid,
        BigDecimal outstanding,
        BigDecimal overdue,
        LocalDate lastPaymentDate,
        int avgDelayDays
) {
    public static SupplierSummaryStats empty() {
        BigDecimal zero = BigDecimal.ZERO.setScale(2);
        return new SupplierSummaryStats(0L, zero, zero, zero, zero, null, 0);
    }
}
