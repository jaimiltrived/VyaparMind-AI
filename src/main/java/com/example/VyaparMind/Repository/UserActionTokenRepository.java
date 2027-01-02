package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.TokenType;
import com.example.VyaparMind.Entity.UserActionToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface UserActionTokenRepository extends JpaRepository<UserActionToken, Long> {

    Optional<UserActionToken> findByTokenHashAndType(String tokenHash, TokenType type);

    @Modifying
    @Query("DELETE FROM UserActionToken uat WHERE uat.expiresAt < :cutoff")
    int deleteByExpiresAtBefore(@Param("cutoff") Instant cutoff);
}
