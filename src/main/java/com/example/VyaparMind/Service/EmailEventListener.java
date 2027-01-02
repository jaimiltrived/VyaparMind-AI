package com.example.VyaparMind.Service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class EmailEventListener {

    private final EmailService emailService;

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onVerificationEmail(EmailEvents.VerificationEmailEvent event) {
        try {
            emailService.sendVerificationEmail(event.recipientEmail(), event.recipientName(), event.rawToken());
        } catch (RuntimeException ex) {
            log.error("Failed to dispatch verification email after commit", ex);
        }
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPasswordResetOtpEmail(EmailEvents.PasswordResetOtpEmailEvent event) {
        try {
            emailService.sendPasswordResetOtpEmail(
                    event.recipientEmail(),
                    event.recipientName(),
                    event.rawOtp(),
                    event.expiryMinutes()
            );
        } catch (RuntimeException ex) {
            log.error("Failed to dispatch password reset OTP email after commit", ex);
        }
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onBusinessInvitationEmail(EmailEvents.BusinessInvitationEmailEvent event) {
        try {
            emailService.sendBusinessInvitationEmail(
                    event.recipientEmail(),
                    event.businessName(),
                    event.role(),
                    event.rawToken(),
                    event.expiryDays()
            );
        } catch (RuntimeException ex) {
            log.error("Failed to dispatch business invitation email after commit", ex);
        }
    }
}
