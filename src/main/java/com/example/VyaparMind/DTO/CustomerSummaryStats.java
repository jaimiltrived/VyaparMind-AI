package com.example.VyaparMind.DTO;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CustomerSummaryStats(
        long invoiceCount,
        BigDecimal invoiced,
        BigDecimal received,
        BigDecimal outstanding,
        BigDecimal overdue,
        LocalDate lastPaymentDate,
        int avgDelayDays
) {
    public static CustomerSummaryStats empty() {
        BigDecimal zero = BigDecimal.ZERO.setScale(2);
        return new CustomerSummaryStats(0L, zero, zero, zero, zero, null, 0);
    }
}
