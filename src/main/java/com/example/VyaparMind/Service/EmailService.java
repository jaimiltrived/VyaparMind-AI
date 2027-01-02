package com.example.VyaparMind.Service;

public interface EmailService {

    void sendVerificationEmail(String recipientEmail, String recipientName, String rawToken);

    void sendPasswordResetOtpEmail(String recipientEmail, String recipientName, String rawOtp, long expiryMinutes);

    void sendBusinessInvitationEmail(String recipientEmail, String businessName, String role, String rawToken, long expiryDays);
}
