package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.Invitation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;

public interface InvitationRepository extends JpaRepository<Invitation, Long> {

    Optional<Invitation> findByTokenHash(String tokenHash);

    boolean existsByBusinessIdAndEmailIgnoreCaseAndAcceptedAtIsNullAndExpiresAtAfter(
            Long businessId,
            String email,
            Instant now
    );
}
