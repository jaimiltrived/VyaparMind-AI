package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.TokenType;
import com.example.VyaparMind.Entity.UserActionToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserActionTokenRepository extends JpaRepository<UserActionToken, Long> {

    Optional<UserActionToken> findByTokenHashAndType(String tokenHash, TokenType type);
}
