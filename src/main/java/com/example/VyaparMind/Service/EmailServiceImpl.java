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
    private static final String FORGOT_PASSWORD_OTP_TEMPLATE = "EmailTemplates/forgot-password-otp-email";
    private static final String INVITATION_TEMPLATE = "EmailTemplates/invitation-email";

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
        sendHtmlEmail(recipientEmail, "Verify your VyaparMind AI account", htmlBody);
        log.info("Thymeleaf verification email dispatched to {}", maskEmail(recipientEmail));
    }

    @Override
    public void sendPasswordResetOtpEmail(String recipientEmail, String recipientName, String rawOtp, long expiryMinutes) {
        Context context = new Context();
        context.setVariable("recipientName", recipientName);
        context.setVariable("otp", rawOtp);
        context.setVariable("expiryMinutes", expiryMinutes);
        context.setVariable("currentYear", Year.now().getValue());

        String htmlBody = templateEngine.process(FORGOT_PASSWORD_OTP_TEMPLATE, context);
        sendHtmlEmail(recipientEmail, "Password reset OTP — VyaparMind AI", htmlBody);
        log.info("Password reset OTP email dispatched to {}", maskEmail(recipientEmail));
    }

    @Override
    public void sendBusinessInvitationEmail(
            String recipientEmail,
            String businessName,
            String role,
            String rawToken,
            long expiryDays
    ) {
        String acceptLink = String.format("%s/invitations/accept?token=%s", verificationBaseUrl, rawToken);

        Context context = new Context();
        context.setVariable("businessName", businessName);
        context.setVariable("role", role);
        context.setVariable("acceptLink", acceptLink);
        context.setVariable("rawToken", rawToken);
        context.setVariable("expiryDays", expiryDays);
        context.setVariable("currentYear", Year.now().getValue());

        String htmlBody = templateEngine.process(INVITATION_TEMPLATE, context);
        sendHtmlEmail(recipientEmail, "You are invited to join " + businessName + " — VyaparMind AI", htmlBody);
        log.info("Business invitation email dispatched to {} for business={}", maskEmail(recipientEmail), businessName);
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) {
            return "***";
        }
        int atIndex = email.indexOf('@');
        if (atIndex <= 1) {
            return "***" + email.substring(atIndex);
        }
        return email.charAt(0) + "***" + email.substring(atIndex);
    }

    private void sendHtmlEmail(String recipientEmail, String subject, String htmlBody) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(
                    mimeMessage,
                    true,
                    StandardCharsets.UTF_8.name()
            );
            helper.setFrom(fromAddress);
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);

            mailSender.send(mimeMessage);
        } catch (MessagingException ex) {
            throw new MailSendException("Failed to build email message", ex);
        }
    }
}
