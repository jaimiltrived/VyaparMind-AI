package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.PasswordResetOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Long> {

    Optional<PasswordResetOtp> findByResetRequestId(String resetRequestId);

    @Modifying
    @Query("UPDATE PasswordResetOtp o SET o.expiry = :now WHERE o.user.id = :userId AND o.verified = false AND o.expiry > :now")
    int invalidateUnverifiedByUserId(@Param("userId") Long userId, @Param("now") Instant now);

    @Modifying
    @Query("DELETE FROM PasswordResetOtp o WHERE o.expiry < :cutoff")
    int deleteByExpiryBefore(@Param("cutoff") Instant cutoff);
}
