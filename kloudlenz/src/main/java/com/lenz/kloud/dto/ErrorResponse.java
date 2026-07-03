package com.lenz.kloud.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for representing a generic error response, particularly for OAuth issues.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ErrorResponse {

    /**
     * The overall status of the response, e.g., "error".
     */
    @JsonProperty("status")
    private String status;

    /**
     * A human-readable message summarizing the error.
     */
    @JsonProperty("message")
    private String message;

    /**
     * A specific error code or type, e.g., "network_error".
     */
    @JsonProperty("error_type")
    private String errorType;

    /**
     * Detailed information about the error, often from an exception.
     */
    @JsonProperty("error_details")
    private String errorDetails;
}