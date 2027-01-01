package com.example.VyaparMind.GlobalExceptionHandler;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class BusinessLogicException extends RuntimeException {

    private final HttpStatus status;
    private final String errorCode;
    private final String title;

    public BusinessLogicException(String message) {
        this(ErrorCode.VALIDATION_ERROR, message);
    }

    public BusinessLogicException(ErrorCode errorCode, String message) {
        super(message);
        this.status = errorCode.getStatus();
        this.errorCode = errorCode.name();
        this.title = errorCode.getDefaultTitle();
    }

    public BusinessLogicException(String message, HttpStatus status) {
        this(message, ErrorCode.VALIDATION_ERROR.name(), status);
    }

    public BusinessLogicException(String message, String errorCode, HttpStatus status) {
        super(message);
        this.errorCode = errorCode;
        this.status = status;
        this.title = status.getReasonPhrase();
    }

    public BusinessLogicException(String message, Throwable cause) {
        super(message, cause);
        this.errorCode = ErrorCode.VALIDATION_ERROR.name();
        this.status = HttpStatus.BAD_REQUEST;
        this.title = HttpStatus.BAD_REQUEST.getReasonPhrase();
    }
}
