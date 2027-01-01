package com.example.VyaparMind.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class APIResponse<T> {

    private boolean success;
    private String message;
    private int statusCode;
    private T data;
    private Object error;
    private LocalDateTime timestamp;

    public static <T> APIResponse<T> success(T data, int statusCode, String message) {
        return APIResponse.<T>builder()
                .data(data)
                .message(message)
                .statusCode(statusCode)
                .success(true)
                .timestamp(LocalDateTime.now())
                .build();
    }

    public static <T> APIResponse<T> error(String message, Object error, int statusCode) {
        return APIResponse.<T>builder()
                .success(false)
                .message(message)
                .error(error)
                .timestamp(LocalDateTime.now())
                .statusCode(statusCode)
                .build();
    }
}
