package com.example.VyaparMind.GlobalExceptionHandler;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class BusinessLogicException extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;

    public BusinessLogicException(String message) {
        this(message, "BUSINESS_LOGIC_ERROR", HttpStatus.BAD_REQUEST);
    }

    public BusinessLogicException(String message, HttpStatus status) {
        this(message, "BUSINESS_LOGIC_ERROR", status);
    }

    public BusinessLogicException(String message, String errorCode, HttpStatus status) {
        super(message);
        this.errorCode = errorCode;
        this.status = status;
    }

    public BusinessLogicException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = "BUSINESS_LOGIC_ERROR";
        this.status = HttpStatus.BAD_REQUEST;
    }
}
