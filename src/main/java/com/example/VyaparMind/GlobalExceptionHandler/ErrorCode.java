package com.example.VyaparMind.GlobalExceptionHandler;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ErrorCode {

    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Validation failed"),
    INVALID_TOKEN(HttpStatus.BAD_REQUEST, "Invalid token"),

    UNAUTHENTICATED(HttpStatus.UNAUTHORIZED, "Authentication required"),
    BAD_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Invalid credentials"),

    FORBIDDEN(HttpStatus.FORBIDDEN, "Access denied"),
    NOT_A_MEMBER(HttpStatus.FORBIDDEN, "Not a business member"),
    EMAIL_NOT_VERIFIED(HttpStatus.FORBIDDEN, "Email not verified"),

    NOT_FOUND(HttpStatus.NOT_FOUND, "Resource not found"),

    DUPLICATE(HttpStatus.CONFLICT, "Duplicate resource"),
    INVALID_STATE(HttpStatus.CONFLICT, "Invalid resource state"),
    STALE_VERSION(HttpStatus.CONFLICT, "Stale resource version"),
    IDEMPOTENCY_CONFLICT(HttpStatus.CONFLICT, "Idempotency key conflict"),

    OVER_ALLOCATION(HttpStatus.UNPROCESSABLE_ENTITY, "Payment over-allocation"),
    PARTY_MISMATCH(HttpStatus.UNPROCESSABLE_ENTITY, "Party mismatch"),
    NO_CASH_BALANCE(HttpStatus.UNPROCESSABLE_ENTITY, "No cash balance recorded"),

    ACCOUNT_LOCKED(HttpStatus.LOCKED, "Account locked"),
    RATE_LIMITED(HttpStatus.TOO_MANY_REQUESTS, "Rate limit exceeded"),

    AI_UNAVAILABLE(HttpStatus.SERVICE_UNAVAILABLE, "AI service unavailable"),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "Internal server error");

    private final HttpStatus status;
    private final String defaultTitle;

    ErrorCode(HttpStatus status, String defaultTitle) {
        this.status = status;
        this.defaultTitle = defaultTitle;
    }
}
