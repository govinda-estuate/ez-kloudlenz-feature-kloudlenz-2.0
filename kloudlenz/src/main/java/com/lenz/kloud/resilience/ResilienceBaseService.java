package com.lenz.kloud.resilience;


import com.lenz.kloud.dto.ApiResponseWrapper;
import reactor.core.publisher.Mono;

/**
 * Abstract base service providing resilience and fallback mechanisms
 * for service calls, particularly for Zuora API interactions.
 * <p>
 * Subclasses can use {@link #zuoraFallback(Throwable)} to handle service failures
 * with a standard fallback response.
 */
public abstract class ResilienceBaseService {

    /**
     * Fallback handler used to generate standard responses on failures
     */
    protected final ResilienceFallbacks fallbacks;

    /**
     * Constructs a new ResilienceBaseService with the specified fallback handler.
     *
     * @param fallbacks the ResilienceFallbacks instance to handle fallback scenarios
     */
    protected ResilienceBaseService(ResilienceFallbacks fallbacks) {
        this.fallbacks = fallbacks;
    }

    /**
     * Provides a default fallback response when a service call fails.
     * <p>
     * This method returns a reactive {@link Mono} containing an {@link ApiResponseWrapper}
     * with a standard error message. The original exception is passed along for logging
     * or diagnostic purposes.
     *
     * @param th the {@link Throwable} that caused the service failure
     * @return a {@link Mono} emitting an {@link ApiResponseWrapper} with the fallback response
     */
    public Mono<ApiResponseWrapper> zuoraFallback(Throwable th) {
        return fallbacks.defaultFallback(
                "Service is down at this moment! Please try after some time", th);
    }
}
