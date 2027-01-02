package com.example.VyaparMind.Entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(
        name = "password_reset_otps",
        uniqueConstraints = @UniqueConstraint(name = "uq_password_reset_otps_req_id", columnNames = "reset_request_id")
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PasswordResetOtp extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "reset_request_id", nullable = false, length = 64)
    private String resetRequestId;

    @Column(name = "otp", nullable = false, length = 64)
    private String otpHash;

    @Column(name = "attempts", nullable = false)
    private int attempts;

    @Column(name = "is_verified", nullable = false)
    private boolean verified;

    @Column(name = "expiry", nullable = false)
    private Instant expiry;

    public boolean isExpired(Instant now) {
        return expiry.isBefore(now) || expiry.equals(now);
    }
}
