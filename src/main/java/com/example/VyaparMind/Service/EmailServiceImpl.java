package com.example.VyaparMind.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from:noreply@vyaparmind.local}")
    private String fromAddress;

    @Value("${app.verification.base-url:http://localhost:8080}")
    private String verificationBaseUrl;

    @Override
    public void sendVerificationEmail(String recipientEmail, String recipientName, String rawToken) {
        String verificationLink = String.format("%s/verify-email?token=%s", verificationBaseUrl, rawToken);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(recipientEmail);
        message.setSubject("Verify your VyaparMind AI account");
        message.setText(String.format(
                "Hello %s,%n%n"
                        + "Welcome to VyaparMind AI. Please verify your email address using the link below:%n%n"
                        + "%s%n%n"
                        + "Or submit this verification token to POST /api/v1/auth/verify-email:%n"
                        + "%s%n%n"
                        + "If you did not create this account, you can safely ignore this email.",
                recipientName,
                verificationLink,
                rawToken
        ));

        mailSender.send(message);
        log.info("Verification email dispatched to {}", recipientEmail);
    }
}
