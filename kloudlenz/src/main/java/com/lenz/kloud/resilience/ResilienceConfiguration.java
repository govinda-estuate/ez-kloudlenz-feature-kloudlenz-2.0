package com.lenz.kloud.resilience;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.ratelimiter.RateLimiterRegistry;
import io.github.resilience4j.retry.Retry;
import io.github.resilience4j.retry.RetryRegistry;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration class for setting up Resilience4j components in the application.
 *
 * <p>This class provides beans for global rate limiting, circuit breaking,
 * and retry mechanisms to enhance application resilience.</p>
 *
 * <p>The beans defined here can be used throughout the service layer to
 * handle transient failures, rate limits, and service instability.</p>
 */
@Configuration
public class ResilienceConfiguration {

    @Value("${app.resilience.retry-instance-name}")
    private String retryInstanceName;

    @Value("${app.resilience.rate-limiter-instance-name}")
    private String rateLimiterInstanceName;

    @Value("${app.resilience.circuit-breaker-instance-name}")
    private String circuitBreakerInstanceName;

    /**
     * Creates a global RateLimiter bean using the provided RateLimiterRegistry.
     *
     * @param rateLimiterRegistry the registry managing all RateLimiter instances
     * @return RateLimiter instance named "global-rate-limiter"
     */
    @Bean
    public RateLimiter globalRateLimiter(RateLimiterRegistry rateLimiterRegistry) {
        return rateLimiterRegistry.rateLimiter(rateLimiterInstanceName);
    }

    /**
     * Creates a CircuitBreaker bean for Zuora service calls using the provided CircuitBreakerRegistry.
     *
     * @param circuitBreakerRegistry the registry managing all CircuitBreaker instances
     * @return CircuitBreaker instance named "zuora-circuit"
     */
    @Bean
    public CircuitBreaker zuoraCircuitBreaker(CircuitBreakerRegistry circuitBreakerRegistry) {
        return circuitBreakerRegistry.circuitBreaker(circuitBreakerInstanceName);
    }

    /**
     * Creates a Retry bean for Zuora service calls using the provided RetryRegistry.
     *
     * <p>The retry configuration uses exponential backoff starting at 500ms,
     * with a maximum of 3 attempts, and only retries on RetryableApiException.</p>
     *
     * @param retryRegistry the registry managing all Retry instances
     * @return Retry instance named "zuora-retry-custom"
     */
    @Bean
    public Retry zuoraRetry(RetryRegistry retryRegistry) {
        return retryRegistry.retry(retryInstanceName);
    }
}