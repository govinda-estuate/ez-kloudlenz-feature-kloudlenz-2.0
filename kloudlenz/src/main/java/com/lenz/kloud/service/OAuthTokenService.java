package com.lenz.kloud.service;

import reactor.core.publisher.Mono;

/**
 * Service interface for managing OAuth token retrieval.
 *
 * <p>Provides a reactive method to obtain an OAuth access token,
 * typically used for authenticating requests to external services.</p>
 */
public interface OAuthTokenService {

    /**
     * Retrieves a valid OAuth access token.
     *
     * @return a {@link Mono} emitting the access token string
     */
    Mono<String> getToken();
}