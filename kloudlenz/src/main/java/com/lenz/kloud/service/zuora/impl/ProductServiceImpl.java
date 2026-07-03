package com.lenz.kloud.service.zuora.impl;

import com.lenz.kloud.config.ZuoraConfig;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.product.ProductCatalogResponse;
import com.lenz.kloud.dto.zuora.product.Product;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.CurrentPlanResponse;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.zuora.ProductService;
import com.lenz.kloud.service.zuora.SubscriptionService;
import com.lenz.kloud.util.zuora.ResponseType;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ProductServiceImpl extends ResilienceEnabledService implements ProductService {

    private final ZuoraConfig zuoraConfig;
    private final SubscriptionService subscriptionService;

    public ProductServiceImpl(ResilienceFallbacks fallbacks,
                              RateLimiter rateLimiter,
                              CircuitBreaker circuitBreaker,
                              Retry retry,
                              WebClientUtil webClientUtil,
                              ZuoraResponseParser responseParser,
                              ZuoraConfig zuoraConfig,
                              SubscriptionService subscriptionService) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.zuoraConfig = zuoraConfig;
        this.subscriptionService = subscriptionService;
    }

    @Override
    public Mono<ApiResponseWrapper> getProducts(String accountId) {
        if (accountId == null || accountId.isBlank()) {
            return executeGet(
                    zuoraConfig.getProductCatalog(),
                    ProductCatalogResponse.class,
                    ResponseType.PRODUCT_RETRIEVED, null,
                    "RetrievedProducts");
        }

        Mono<Map<String, Integer>> subscribedCountsMono = subscriptionService.getCurrentPlan(accountId)
                .map(response -> {
                    ObjectMapper mapper = new ObjectMapper();
                    CurrentPlanResponse data = mapper.convertValue(response.getData(), CurrentPlanResponse.class);
                    Map<String, Integer> counts = new HashMap<>();
                    if (data.getSubscriptions() != null) {
                        data.getSubscriptions().forEach(sub -> {
                            if (sub.getRatePlans() != null) {
                                sub.getRatePlans().forEach(rp -> {
                                    if (rp.getProductId() != null) {
                                        counts.merge(rp.getProductId(), 1, Integer::sum);
                                    }
                                });
                            }
                        });
                    }
                    return counts;
                })
                .onErrorReturn(new HashMap<>());

        return subscribedCountsMono.flatMap(subscribedCounts -> executeGet(
                        zuoraConfig.getProductCatalog(),
                        ProductCatalogResponse.class,
                        ResponseType.PRODUCT_RETRIEVED, null,
                        "RetrievedProducts")
                .flatMap(response -> {
                    ObjectMapper mapper = new ObjectMapper();
                    ProductCatalogResponse data = mapper.convertValue(response.getData(), ProductCatalogResponse.class);

                    List<Product> products = data.getProducts();
                    if (products == null) {
                        return Mono.just(response);
                    }

                    products.forEach(product -> {
                        int count = 0;
                        if (product.getId() != null) {
                            count = subscribedCounts.getOrDefault(product.getId(), 0);
                        }
                        product.setSubscribedCount(count);
                        product.setIsSubscribed(count > 0);
                    });

                    products.sort(Comparator
                            .comparing((Product p) -> p.getSubscribedCount() == null ? 0 : p.getSubscribedCount())
                            .reversed()
                            .thenComparing(Product::getName, Comparator.nullsLast(String::compareToIgnoreCase)));

                    data.setProducts(products);
                    response.setData(data);
                    return Mono.just(response);
                }));
    }
}
