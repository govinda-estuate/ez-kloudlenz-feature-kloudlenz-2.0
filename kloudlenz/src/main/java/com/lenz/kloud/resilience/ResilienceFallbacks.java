package com.lenz.kloud.resilience;

import com.lenz.kloud.dto.ApiResponseWrapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

/**
 * Component providing fallback methods for resilience mechanisms.
 *
 * <p>This class is used with Resilience4j or similar frameworks to provide
 * default responses when a service call fails or a circuit breaker triggers.</p>
 *
 * <p>It logs the cause of the fallback and returns a default API response.</p>
 */
@Component
public class ResilienceFallbacks {

    private final Logger log = LoggerFactory.getLogger(ResilienceFallbacks.class);

    /**
     * Provides a default fallback response when a service call fails.
     *
     * <p>Logs the exception and returns a Mono containing an ApiResponseWrapperDTO
     * with the provided message and HTTP status 503.</p>
     *
     * @param message the message to include in the fallback response
     * @param th      the exception that triggered the fallback, can be null
     * @return a Mono containing the default ApiResponseWrapperDTO
     */
    public Mono<ApiResponseWrapper> defaultFallback(String message, Throwable th) {
        log.warn("Fallback triggered: {}", th == null ? "unknown" : th.getMessage(), th);
        ApiResponseWrapper body = new ApiResponseWrapper(message, 503, null);
        return Mono.just(body);
    }
}
