package com.lenz.kloud.service.impl;

import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.dto.token.OAuthTokenResponse;
import com.lenz.kloud.service.OAuthTokenService;
import com.lenz.kloud.util.zuora.OAuthTokenUtil;
import com.lenz.kloud.util.ReactiveCacheUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.time.Duration;

/**
 * Implementation of {@link OAuthTokenService} that manages OAuth token retrieval
 * with Redis caching.
 * <p>
 * Token retrieval flow:
 * <ol>
 *     <li>Check Redis cache for an existing token.</li>
 *     <li>If not found, generate a new token using client credentials.</li>
 *     <li>Store the generated token in Redis for subsequent requests.</li>
 *     <li>Return the token.</li>
 * </ol>
 * </p>
 */
@Service
public class OAuthTokenServiceImpl implements OAuthTokenService {

    private static final Logger logger = LoggerFactory.getLogger(OAuthTokenServiceImpl.class);

    private static final String TOKEN_CACHE_KEY = "client_id:";

    private final OAuthTokenUtil oAuthTokenUtil;
    private final ReactiveCacheUtil cacheUtil;

    private final ZuoraConfig zuoraConfig;

    @Value("${oauth.token.cache.ttl}")
    private long tokenCacheTtlMinutes;

    /**
     * Constructs a new {@code OAuthTokenServiceImpl} with required dependencies
     * for token generation and caching.
     *
     * @param oAuthTokenUtil utility to generate OAuth tokens
     * @param cacheUtil      utility for reactive Redis caching
     */
    public OAuthTokenServiceImpl(
            OAuthTokenUtil oAuthTokenUtil,
            ReactiveCacheUtil cacheUtil, ZuoraConfig zuoraConfig) {
        this.oAuthTokenUtil = oAuthTokenUtil;
        this.cacheUtil = cacheUtil;
        this.zuoraConfig = zuoraConfig;
    }

    /**
     * Retrieves an OAuth access token reactively.
     * <p>
     * This method first checks the Redis cache. If a valid token is not found,
     * it generates a new token, stores it in the cache, and then returns it.
     * </p>
     *
     * @return a {@link Mono} emitting the OAuth access token
     */
    public Mono<String> getToken() {
        String cacheKey = TOKEN_CACHE_KEY + zuoraConfig.getClientId();

        return cacheUtil.getOrCompute(
                cacheKey,
                this::generateNewToken,
                Duration.ofMinutes(tokenCacheTtlMinutes)
        );
    }

    /**
     * Generates a new OAuth token using client credentials and caches it.
     *
     * @return a {@link Mono} emitting the newly generated access token
     */
    private Mono<String> generateNewToken() {
        return oAuthTokenUtil.generateToken(zuoraConfig.getClientId(), zuoraConfig.getClientSecret())
                .map(OAuthTokenResponse::accessToken)
                .doOnSuccess(token -> logger.info("New token generated and cached for clientId: {}, token: [MASKED] (length: {})", zuoraConfig.getClientId(), token != null ? token.length() : 0))
                .doOnError(error -> logger.error("Failed to generate token for clientId: {} - {}", zuoraConfig.getClientId(), error.getMessage()));
    }
}
