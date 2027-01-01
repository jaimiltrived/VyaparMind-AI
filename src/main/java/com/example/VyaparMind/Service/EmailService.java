package com.example.VyaparMind.Service;

public interface EmailService {

    void sendVerificationEmail(String recipientEmail, String recipientName, String rawToken);
}
