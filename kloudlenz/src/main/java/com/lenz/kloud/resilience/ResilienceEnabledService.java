package com.lenz.kloud.resilience;


import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.error.ApiError;
import com.lenz.kloud.exception.RetryableApiException;
import com.lenz.kloud.util.zuora.ResponseType;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Mono;

import java.util.Map;

/**
 * Base service class providing reactive API execution with Resilience4j patterns
 * (rate limiter, retry, circuit breaker) and fallback support.
 * <p>
 * All HTTP calls made via {@link WebClientUtil} are automatically wrapped with
 * resilience mechanisms and response parsing via {@link ZuoraResponseParser}.
 * </p>
 */
public abstract class ResilienceEnabledService {

    protected final Logger log = LoggerFactory.getLogger(getClass());
    protected final WebClientUtil webClientUtil;
    protected final ZuoraResponseParser responseParser;
    protected final ResilienceFallbacks fallbacks;
    protected final RateLimiter rateLimiter;
    protected final CircuitBreaker circuitBreaker;
    protected final Retry retry;

    /**
     * Constructs a new {@code ResilienceEnabledService}.
     *
     * @param webClientUtil  utility for reactive WebClient requests
     * @param responseParser parser for Zuora API responses
     * @param fallbacks      fallback handlers for resilience scenarios
     * @param rateLimiter    rate limiter configuration
     * @param circuitBreaker circuit breaker configuration
     * @param retry          retry configuration
     */
    protected ResilienceEnabledService(
            WebClientUtil webClientUtil,
            ZuoraResponseParser responseParser,
            ResilienceFallbacks fallbacks,
            RateLimiter rateLimiter,
            CircuitBreaker circuitBreaker,
            Retry retry) {
        this.webClientUtil = webClientUtil;
        this.responseParser = responseParser;
        this.fallbacks = fallbacks;
        this.rateLimiter = rateLimiter;
        this.circuitBreaker = circuitBreaker;
        this.retry = retry;
    }

    /**
     * Executes an HTTP request with resilience mechanisms applied (rate limiter, retry, circuit breaker)
     * and parses the response using {@link ZuoraResponseParser}.
     *
     * @param httpMethod    the HTTP method (GET, POST, PUT)
     * @param url           the request URL
     * @param requestDto    the request body (for POST/PUT)
     * @param responseClass the expected response type
     * @param responseType  the logical response type used for parsing
     * @param operationName a descriptive name for logging
     * @param uriVariables  optional URI variables for path parameters
     * @param <R>           type of the response DTO
     * @return a {@link Mono} emitting {@link ApiResponseWrapper} containing the parsed response
     * or invoking fallback in case of errors
     */
    protected <R extends ApiError> Mono<ApiResponseWrapper> executeWithResilience(
            HttpMethod httpMethod,
            String url,
            Object requestDto,
            Class<R> responseClass,
            ResponseType responseType,
            Map<String, String> queryParams,
            String operationName,
            Object... uriVariables) {

        Mono<R> webClientOperation = switch (httpMethod) {
            case GET -> webClientUtil.get(url, responseClass, null, queryParams, uriVariables);
            case POST -> webClientUtil.post(url, requestDto, responseClass, null, queryParams);
            case PUT -> webClientUtil.put(url, requestDto, responseClass, null, queryParams, uriVariables);
        };

        Mono<ApiResponseWrapper> operation = webClientOperation
                .flatMap(responseDto -> responseParser.parseResponse(responseDto, responseType))
                .doOnError(error -> log.error("Error in {} {}: {}", httpMethod, operationName, error.getMessage()));

        return operation
                .transform(RateLimiter.decorateFunction(rateLimiter, mono -> mono))
                .transform(Retry.decorateFunction(retry, mono -> mono))
                .transform(CircuitBreaker.decorateFunction(circuitBreaker, mono -> mono))
                .onErrorResume(throwable -> {
                    log.error("All resilience patterns failed for {} {}. Message: {}", httpMethod, operationName, throwable.getMessage());
                    if (throwable instanceof RetryableApiException ex) {
                        Object responseBody = ex.getResponseBody();
                        log.error("Detailed failure response body after all retries for {}: {}", operationName, responseBody);
                    }
                    return fallbacks.defaultFallback(
                            "Service is temporarily unavailable. Please try again later.",
                            throwable
                    );
                });
    }

    /**
     * Executes a GET request with resilience and parsing.
     *
     * @param url           the request URL
     * @param responseClass expected response type
     * @param responseType  logical response type for parsing
     * @param operationName descriptive name for logging
     * @param uriVariables  optional path variables
     * @param <R>           type of the response DTO
     * @return a {@link Mono} emitting {@link ApiResponseWrapper}
     */
    protected <R extends ApiError> Mono<ApiResponseWrapper> executeGet(
            String url, Class<R> responseClass, ResponseType responseType, Map<String, String> queryParams, String operationName, Object... uriVariables) {
        return executeWithResilience(HttpMethod.GET, url, null, responseClass, responseType, queryParams, operationName, uriVariables);
    }

    /**
     * Executes a POST request with resilience and parsing.
     *
     * @param url           the request URL
     * @param requestDto    the request body
     * @param responseClass expected response type
     * @param responseType  logical response type for parsing
     * @param operationName descriptive name for logging
     * @param <T>           type of the request DTO
     * @param <R>           type of the response DTO
     * @return a {@link Mono} emitting {@link ApiResponseWrapper}
     */
    protected <T, R extends ApiError> Mono<ApiResponseWrapper> executePost(
            String url, T requestDto, Class<R> responseClass, ResponseType responseType, Map<String, String> queryParams, String operationName) {
        return executeWithResilience(HttpMethod.POST, url, requestDto, responseClass, responseType, queryParams, operationName);
    }

    /**
     * Executes a PUT request with resilience and parsing.
     *
     * @param url           the request URL
     * @param requestDto    the request body
     * @param responseClass expected response type
     * @param responseType  logical response type for parsing
     * @param operationName descriptive name for logging
     * @param uriVariables  optional path variables
     * @param <T>           type of the request DTO
     * @param <R>           type of the response DTO
     * @return a {@link Mono} emitting {@link ApiResponseWrapper}
     */
    protected <T, R extends ApiError> Mono<ApiResponseWrapper> executePut(
            String url, T requestDto, Class<R> responseClass, ResponseType responseType, Map<String, String> queryParams, String operationName, Object... uriVariables) {
        return executeWithResilience(HttpMethod.PUT, url, requestDto, responseClass, responseType, queryParams, operationName, uriVariables);
    }

    protected Mono<byte[]> executeGetFile(String url, Map<String, String> headers, String operationName) {
        Mono<byte[]> webClientOperation = webClientUtil.getFile(url, headers);

        return webClientOperation
                .doOnSubscribe(s -> log.debug("Starting GET file {} -> {}", operationName, url))
                .doOnSuccess(b -> log.debug("Completed GET file {} ({} bytes)", operationName, b == null ? 0 : b.length))
                .doOnError(e -> log.error("Error while downloading file for {}: {}", operationName, e.getMessage()))
                // apply the same resilience decorators used elsewhere
                .transform(RateLimiter.decorateFunction(rateLimiter, mono -> mono))
                .transform(Retry.decorateFunction(retry, mono -> mono))
                .transform(CircuitBreaker.decorateFunction(circuitBreaker, mono -> mono))
                // do NOT silently return empty bytes — propagate client errors and other failures
                .onErrorResume(throwable -> {
                    if (throwable instanceof org.springframework.web.reactive.function.client.WebClientResponseException ex) {
                        // log and propagate 4xx/5xx so callers can react
                        log.warn("Client/server error for {}: {} - {}", operationName, ex.getStatusCode(), ex.getResponseBodyAsString());
                        return Mono.error(ex);
                    }
                    log.error("Unhandled error downloading file for {}: {}", operationName, throwable.getMessage());
                    return Mono.error(throwable);
                });
    }

    /**
     * Enum representing supported HTTP methods.
     */
    public enum HttpMethod {
        GET, POST, PUT
    }
}
