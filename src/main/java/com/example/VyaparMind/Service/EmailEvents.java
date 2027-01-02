package com.example.VyaparMind.Service;

public final class EmailEvents {

    private EmailEvents() {
    }

    public record VerificationEmailEvent(String recipientEmail, String recipientName, String rawToken) {
    }

    public record PasswordResetOtpEmailEvent(
            String recipientEmail,
            String recipientName,
            String rawOtp,
            long expiryMinutes
    ) {
    }

    public record BusinessInvitationEmailEvent(
            String recipientEmail,
            String businessName,
            String role,
            String rawToken,
            long expiryDays
    ) {
    }
}
