package com.example.VyaparMind.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.nio.charset.StandardCharsets;
import java.time.Year;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private static final String ACTIVATION_TEMPLATE = "EmailTemplates/activation-email";

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${app.mail.from:noreply@vyaparmind.local}")
    private String fromAddress;

    @Value("${app.verification.base-url:http://localhost:8080}")
    private String verificationBaseUrl;

    @Value("${app.verification.token-expiry-hours:24}")
    private long tokenExpiryHours;

    @Override
    public void sendVerificationEmail(String recipientEmail, String recipientName, String rawToken) {
        String verificationLink = String.format("%s/verify-email?token=%s", verificationBaseUrl, rawToken);

        Context context = new Context();
        context.setVariable("recipientName", recipientName);
        context.setVariable("verificationLink", verificationLink);
        context.setVariable("rawToken", rawToken);
        context.setVariable("expiryHours", tokenExpiryHours);
        context.setVariable("currentYear", Year.now().getValue());

        String htmlBody = templateEngine.process(ACTIVATION_TEMPLATE, context);

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    mimeMessage,
                    true,
                    StandardCharsets.UTF_8.name()
            );
            helper.setFrom(fromAddress);
            helper.setTo(recipientEmail);
            helper.setSubject("Verify your VyaparMind AI account");
            helper.setText(htmlBody, true);

            mailSender.send(mimeMessage);
            log.info("Thymeleaf verification email dispatched to {}", recipientEmail);
        } catch (MessagingException ex) {
            throw new MailSendException("Failed to build verification email", ex);
        }
    }
}
