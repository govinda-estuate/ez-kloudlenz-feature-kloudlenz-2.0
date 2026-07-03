package com.lenz.kloud.service.maxio.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.MaxioConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioCreateSubscriptionRequestWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioSubscriptionWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioUpdateSubscriptionRequestWrapper;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.maxio.MaxioSubscriptionService;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import io.netty.resolver.DefaultAddressResolverGroup;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.netty.http.client.HttpClient;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;

@Service
public class MaxioSubscriptionServiceImpl extends ResilienceEnabledService implements MaxioSubscriptionService {

    private final MaxioConfig maxioConfig;
    private final WebClient webClient;

    public MaxioSubscriptionServiceImpl(ResilienceFallbacks fallbacks,
                                       RateLimiter rateLimiter,
                                       CircuitBreaker circuitBreaker,
                                       Retry retry,
                                       WebClientUtil webClientUtil,
                                       ZuoraResponseParser responseParser,
                                       MaxioConfig maxioConfig) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.maxioConfig = maxioConfig;

        // Create HttpClient with custom DNS resolver to handle DNS resolution issues
        HttpClient httpClient = HttpClient.create()
                .resolver(DefaultAddressResolverGroup.INSTANCE);

        this.webClient = WebClient.builder()
                .baseUrl(maxioConfig.getBaseUrl())
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }

    public Mono<ApiResponseWrapper> getSubscriptions(String accountId) {
        // customerId is the Maxio customer ID
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        String uri = maxioConfig.getSubscriptionEndpoint().replace("{id}", accountId);

        return webClient.get()
                .uri(uri)
                .header("Authorization", "Basic " + encodedAuth)
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error from Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(String.class)
                .flatMap(response -> {
                    ObjectMapper mapper = new ObjectMapper();
                    try {
                        // Maxio returns a direct array of subscription wrappers
                        List<MaxioSubscriptionWrapper> subscriptions = mapper.readValue(
                            response, 
                            new TypeReference<List<MaxioSubscriptionWrapper>>() {}
                        );
                        return Mono.just(new ApiResponseWrapper(
                                "Subscriptions retrieved successfully",
                                HttpStatus.OK.value(),
                                subscriptions
                        ));
                    } catch (Exception e) {
                        log.error("Failed to parse Maxio subscriptions response", e);
                        return Mono.error(new RuntimeException("Failed to parse Maxio subscriptions response", e));
                    }
                })
                .onErrorResume(e -> {
                    log.error("Error fetching subscriptions for account: {}", accountId, e);
                    return Mono.just(new ApiResponseWrapper(
                            "Failed to fetch subscriptions: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value(),
                            null
                    ));
                });
    }

    public Mono<ApiResponseWrapper> createSubscription(MaxioCreateSubscriptionRequestWrapper requestWrapper) {
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        String uri = maxioConfig.getCreateSubscriptionEndpoint();
        
        // Log the request for debugging
        ObjectMapper debugMapper = new ObjectMapper();
        try {
            String requestJson = debugMapper.writeValueAsString(requestWrapper);
            log.info("Creating subscription with request: {}", requestJson);
        } catch (Exception e) {
            log.warn("Could not serialize request for logging", e);
        }

        return webClient.post()
                .uri(uri)
                .header("Authorization", "Basic " + encodedAuth)
                .header("Content-Type", "application/json")
                .bodyValue(requestWrapper)
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error from Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    log.error("Error creating subscription - Status: {}, Response Body: {}", 
                                            statusCode.value(), body);
                                    log.error("Full error message: {}", message);
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(String.class)
                .flatMap(response -> {
                    log.info("Received successful response from Maxio: {}", response);
                    ObjectMapper mapper = new ObjectMapper();
                    try {
                        // Parse the response to get the created subscription
                        MaxioSubscriptionWrapper createdSubscription = mapper.readValue(
                            response, 
                            MaxioSubscriptionWrapper.class
                        );
                        log.info("Successfully created subscription for customer: {}", 
                                requestWrapper.getSubscription().getCustomerId());
                        return Mono.just(new ApiResponseWrapper(
                                "Subscription created successfully",
                                HttpStatus.OK.value(),
                                createdSubscription
                        ));
                    } catch (Exception e) {
                        log.error("Failed to parse Maxio create subscription response: {}", response, e);
                        return Mono.error(new RuntimeException("Failed to parse Maxio create subscription response", e));
                    }
                })
                .onErrorResume(e -> {
                    log.error("Error creating subscription for customer: {} - Error type: {} - Message: {}", 
                            requestWrapper.getSubscription().getCustomerId(), 
                            e.getClass().getSimpleName(),
                            e.getMessage(), 
                            e);
                    return Mono.just(new ApiResponseWrapper(
                            "Failed to create subscription: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value(),
                            null
                    ));
                });
    }

    public Mono<ApiResponseWrapper> cancelSubscription(String subscriptionId) {
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        String uri = maxioConfig.getCancelSubscriptionEndpoint().replace("{id}", subscriptionId);

        log.info("Cancelling subscription with ID: {}", subscriptionId);

        return webClient.delete()
                .uri(uri)
                .header("Authorization", "Basic " + encodedAuth)
                .header("Accept", "application/json")
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error from Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    log.error("Error cancelling subscription - Status: {}, Response Body: {}", 
                                            statusCode.value(), body);
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(String.class)
                .flatMap(response -> {
                    log.info("Successfully cancelled subscription: {} - Response: {}", subscriptionId, response);
                    ObjectMapper mapper = new ObjectMapper();
                    try {
                        // Parse the response if needed
                        MaxioSubscriptionWrapper cancelledSubscription = mapper.readValue(
                            response, 
                            MaxioSubscriptionWrapper.class
                        );
                        return Mono.just(new ApiResponseWrapper(
                                "Subscription cancelled successfully",
                                HttpStatus.OK.value(),
                                cancelledSubscription
                        ));
                    } catch (Exception e) {
                        log.warn("Could not parse cancel response as subscription object, returning raw response", e);
                        return Mono.just(new ApiResponseWrapper(
                                "Subscription cancelled successfully",
                                HttpStatus.OK.value(),
                                response
                        ));
                    }
                })
                .onErrorResume(e -> {
                    log.error("Error cancelling subscription: {} - Error type: {} - Message: {}", 
                            subscriptionId,
                            e.getClass().getSimpleName(),
                            e.getMessage(), 
                            e);
                    return Mono.just(new ApiResponseWrapper(
                            "Failed to cancel subscription: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value(),
                            null
                    ));
                });
    }

    public Mono<ApiResponseWrapper> updateSubscription(String subscriptionId, MaxioUpdateSubscriptionRequestWrapper requestWrapper) {
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        String uri = maxioConfig.getUpdateSubscriptionEndpoint().replace("{id}", subscriptionId);

        // Log the request for debugging
        ObjectMapper debugMapper = new ObjectMapper();
        try {
            String requestJson = debugMapper.writeValueAsString(requestWrapper);
            log.info("Updating subscription {} with request: {}", subscriptionId, requestJson);
        } catch (Exception e) {
            log.warn("Could not serialize request for logging", e);
        }

        return webClient.put()
                .uri(uri)
                .header("Authorization", "Basic " + encodedAuth)
                .header("Content-Type", "application/json")
                .bodyValue(requestWrapper)
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error from Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    log.error("Error updating subscription - Status: {}, Response Body: {}", 
                                            statusCode.value(), body);
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(String.class)
                .flatMap(response -> {
                    log.info("Received successful response from Maxio: {}", response);
                    ObjectMapper mapper = new ObjectMapper();
                    try {
                        MaxioSubscriptionWrapper updatedSubscription = mapper.readValue(
                            response, 
                            MaxioSubscriptionWrapper.class
                        );
                        log.info("Successfully updated subscription: {}", subscriptionId);
                        return Mono.just(new ApiResponseWrapper(
                                "Subscription updated successfully",
                                HttpStatus.OK.value(),
                                updatedSubscription
                        ));
                    } catch (Exception e) {
                        log.error("Failed to parse Maxio update subscription response: {}", response, e);
                        return Mono.error(new RuntimeException("Failed to parse Maxio update subscription response", e));
                    }
                })
                .onErrorResume(e -> {
                    log.error("Error updating subscription: {} - Error type: {} - Message: {}", 
                            subscriptionId,
                            e.getClass().getSimpleName(),
                            e.getMessage(), 
                            e);
                    return Mono.just(new ApiResponseWrapper(
                            "Failed to update subscription: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value(),
                            null
                    ));
                });
    }
}
