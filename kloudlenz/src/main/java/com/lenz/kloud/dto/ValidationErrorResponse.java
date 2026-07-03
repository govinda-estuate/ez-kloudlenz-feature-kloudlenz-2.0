package com.lenz.kloud.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

/**
 * DTO representing validation error responses.
 * <p>Contains HTTP status, a descriptive message, timestamp, and field-specific errors.</p>
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ValidationErrorResponse {

    /**
     * HTTP status code of the error response.
     */
    @JsonProperty("status")
    private int status;

    /**
     * Human-readable message describing the validation error.
     */
    @JsonProperty("message")
    private String message;

    /**
     * Timestamp when the error occurred.
     * <p>Defaults to current instant if not provided.</p>
     */
    @JsonProperty("timestamp")
    private Instant timestamp = Instant.now();

    /**
     * Map of field names to corresponding validation error messages.
     */
    @JsonProperty("errors")
    private Map<String, String> errors;
}
