package com.lenz.kloud.dto.zuora.token;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Data Transfer Object (DTO) representing an OAuth token error response.
 * <p>
 * This record is used to capture error details returned by the OAuth server
 * during token requests (e.g., invalid credentials, expired client secrets).
 * </p>
 */
public record TokenError(
        @JsonProperty("error") String error,
        @JsonProperty("error_description") String errorDescription
) {

}
