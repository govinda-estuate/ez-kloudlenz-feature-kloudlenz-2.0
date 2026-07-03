package com.lenz.kloud.dto.token;

import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Data Transfer Object (DTO) representing the response from an OAuth token request.
 * <p>
 * Contains the access token, token type, expiry duration, granted scope,
 * and a unique token identifier.
 * </p>
 */
public record OAuthTokenResponse(
        @JsonProperty("access_token") String accessToken,
        @JsonProperty("token_type") String tokenType,
        @JsonProperty("expires_in") int expiresIn,
        @JsonProperty("scope") String scope,
        @JsonProperty("jti") String jti
) {
    
}
