package com.lenz.kloud.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ApiResponseWrapper {

    @JsonProperty("message")
    private String message;

    @JsonProperty("statusCode")
    private Integer statusCode;

    @JsonProperty("data")
    private Object data;

    @JsonProperty("success")
    @Builder.Default
    private boolean success = true;

    @JsonProperty("timestamp")
    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();

    public ApiResponseWrapper(String message, Integer statusCode, Object data) {
        this.message = message;
        this.statusCode = statusCode;
        this.data = data;
        this.success = statusCode != null && statusCode < 400;
        this.timestamp = LocalDateTime.now();
    }

    public ApiResponseWrapper(String message, Integer statusCode, Object data, boolean success, LocalDateTime timestamp) {
        this.message = message;
        this.statusCode = statusCode;
        this.data = data;
        this.success = success;
        this.timestamp = timestamp != null ? timestamp : LocalDateTime.now();
    }
}