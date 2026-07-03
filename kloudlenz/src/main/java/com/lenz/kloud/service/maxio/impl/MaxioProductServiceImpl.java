package com.lenz.kloud.service.maxio.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.MaxioConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.product.MaxioProductWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioSubscriptionWrapper;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.maxio.MaxioProductService;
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
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MaxioProductServiceImpl extends ResilienceEnabledService implements MaxioProductService {

    private final MaxioConfig maxioConfig;
    private final WebClient webClient;
        private final MaxioSubscriptionService maxioSubscriptionService;

    public MaxioProductServiceImpl(ResilienceFallbacks fallbacks,
                                   RateLimiter rateLimiter,
                                   CircuitBreaker circuitBreaker,
                                   Retry retry,
                                   WebClientUtil webClientUtil,
                                   ZuoraResponseParser responseParser,
                                                                   MaxioConfig maxioConfig,
                                                                   MaxioSubscriptionService maxioSubscriptionService) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.maxioConfig = maxioConfig;
                this.maxioSubscriptionService = maxioSubscriptionService;

        // Create HttpClient with custom DNS resolver to handle DNS resolution issues
        HttpClient httpClient = HttpClient.create()
                .resolver(DefaultAddressResolverGroup.INSTANCE);

        this.webClient = WebClient.builder()
                .baseUrl(maxioConfig.getBaseUrl())
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }

        public Mono<ApiResponseWrapper> getProducts(String accountId) {
                Mono<ApiResponseWrapper> productsMono = fetchProducts();
                if (accountId == null || accountId.isBlank()) {
                        return productsMono;
                }

                Mono<Map<String, Integer>> subscribedCountsMono = maxioSubscriptionService.getSubscriptions(accountId)
                                .map(response -> {
                                        ObjectMapper mapper = new ObjectMapper();
                                        List<MaxioSubscriptionWrapper> subs = mapper.convertValue(
                                                        response.getData(),
                                                        new TypeReference<List<MaxioSubscriptionWrapper>>() {
                                                        });
                                        Map<String, Integer> counts = new HashMap<>();
                                        if (subs != null) {
                                                subs.forEach(wrapper -> {
                                                        if (wrapper != null && wrapper.getSubscription() != null
                                                                        && wrapper.getSubscription().getProduct() != null
                                                                        && wrapper.getSubscription().getProduct().getId() != null) {
                                                                String productId = wrapper.getSubscription().getProduct().getId().toString();
                                                                counts.merge(productId, 1, Integer::sum);
                                                        }
                                                });
                                        }
                                        return counts;
                                })
                                .onErrorReturn(new HashMap<>());

                return subscribedCountsMono.flatMap(subscribedCounts -> productsMono.flatMap(response -> {
                        ObjectMapper mapper = new ObjectMapper();
                        List<MaxioProductWrapper> products = mapper.convertValue(
                                        response.getData(),
                                        new TypeReference<List<MaxioProductWrapper>>() {
                                        });

                        if (products == null) {
                                return Mono.just(response);
                        }

                        products.forEach(wrapper -> {
                                if (wrapper != null && wrapper.getProduct() != null) {
                                        String productId = wrapper.getProduct().getId() != null
                                                        ? wrapper.getProduct().getId().toString()
                                                        : null;
                                        String pricePointId = wrapper.getProduct().getProductPricePointId() != null
                                                        ? wrapper.getProduct().getProductPricePointId().toString()
                                                        : null;
                                        int count = 0;
                                        if (productId != null) {
                                                count = subscribedCounts.getOrDefault(productId, 0);
                                        }
                                        if (count == 0 && pricePointId != null) {
                                                count = subscribedCounts.getOrDefault(pricePointId, 0);
                                        }
                                        wrapper.getProduct().setSubscribedCount(count);
                                        wrapper.getProduct().setIsSubscribed(count > 0);
                                }
                        });

                        products.sort(Comparator
                                        .comparing((MaxioProductWrapper w) -> {
                                                if (w == null || w.getProduct() == null) return 0;
                                                Integer count = w.getProduct().getSubscribedCount();
                                                return count == null ? 0 : count;
                                        })
                                        .reversed()
                                        .thenComparing(w -> w != null && w.getProduct() != null ? w.getProduct().getName() : "",
                                                        String::compareToIgnoreCase));

                        response.setData(products);
                        return Mono.just(response);
                }));
        }

        private Mono<ApiResponseWrapper> fetchProducts() {
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        return webClient.get()
                .uri(maxioConfig.getProductsEndpoint())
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
                        // Maxio returns a direct array of product wrappers
                        List<MaxioProductWrapper> products = mapper.readValue(
                                response,
                                new TypeReference<List<MaxioProductWrapper>>() {}
                        );
                        
                        log.info("Retrieved {} products from Maxio", products.size());
                        
                        return Mono.just(new ApiResponseWrapper(
                                "Products retrieved successfully",
                                HttpStatus.OK.value(),
                                products
                        ));
                    } catch (Exception e) {
                        log.error("Failed to parse Maxio products response", e);
                        return Mono.error(new RuntimeException("Failed to parse Maxio products response", e));
                    }
                })
                .onErrorResume(e -> {
                    log.error("Error fetching products from Maxio", e);
                    return Mono.just(new ApiResponseWrapper(
                            "Failed to fetch products: " + e.getMessage(),
                            HttpStatus.INTERNAL_SERVER_ERROR.value(),
                            null
                    ));
                });
    }
}
