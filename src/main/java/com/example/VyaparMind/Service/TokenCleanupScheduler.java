package com.example.VyaparMind.Service;

import com.example.VyaparMind.Repository.PasswordResetOtpRepository;
import com.example.VyaparMind.Repository.RefreshTokenRepository;
import com.example.VyaparMind.Repository.ResetPasswordTokenRepository;
import com.example.VyaparMind.Repository.UserActionTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Periodically purges expired authentication tokens and OTPs to bound table growth.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TokenCleanupScheduler {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserActionTokenRepository userActionTokenRepository;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final ResetPasswordTokenRepository resetPasswordTokenRepository;

    @Scheduled(cron = "${app.auth.token-cleanup-cron:0 0 3 * * *}")
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void purgeExpiredTokens() {
        Instant cutoff = Instant.now();
        int refreshDeleted = refreshTokenRepository.deleteByExpiresAtBefore(cutoff);
        int actionDeleted = userActionTokenRepository.deleteByExpiresAtBefore(cutoff);
        int otpDeleted = passwordResetOtpRepository.deleteByExpiryBefore(cutoff);
        int resetDeleted = resetPasswordTokenRepository.deleteByExpiresAtBefore(cutoff);

        int totalDeleted = refreshDeleted + actionDeleted + otpDeleted + resetDeleted;
        if (totalDeleted > 0) {
            log.info(
                    "Purged expired auth records: refreshTokens={}, userActionTokens={}, passwordResetOtps={}, resetPasswordTokens={}",
                    refreshDeleted,
                    actionDeleted,
                    otpDeleted,
                    resetDeleted
            );
        }
    }
}
