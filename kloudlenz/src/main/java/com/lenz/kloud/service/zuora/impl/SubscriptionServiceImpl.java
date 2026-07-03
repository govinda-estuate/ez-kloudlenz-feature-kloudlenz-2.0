package com.lenz.kloud.service.zuora.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.CurrentPlanResponse;
import com.lenz.kloud.dto.zuora.subscription.create.CreateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.SubscriptionResponse;
import com.lenz.kloud.dto.zuora.subscription.cancel.CancelOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.RatePlan;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.Subscription;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.SubscriptionDetailsResponse;
import com.lenz.kloud.dto.zuora.subscription.suspend.SuspendOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.update.UpdateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateTerms.UpdateTermsOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateQuantity.UpdateQuantityRequest;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.zuora.SubscriptionService;
import com.lenz.kloud.util.zuora.ResponseType;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.List;

@Service
public class SubscriptionServiceImpl extends ResilienceEnabledService implements SubscriptionService {
    private static final Logger logger = LoggerFactory.getLogger(SubscriptionServiceImpl.class);

    private final ZuoraConfig zuoraConfig;

    public SubscriptionServiceImpl(ResilienceFallbacks fallbacks,
                                   RateLimiter rateLimiter,
                                   CircuitBreaker circuitBreaker,
                                   Retry retry,
                                   WebClientUtil webClientUtil,
                                   ZuoraResponseParser responseParser,
                                   ZuoraConfig zuoraConfig) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.zuoraConfig = zuoraConfig;
    }

    @Override
    public Mono<ApiResponseWrapper> createSubscription(CreateOrderRequest createOrderRequest) {
        return executePost(
                zuoraConfig.getSubscription(),
                createOrderRequest,
                SubscriptionResponse.class,
                ResponseType.SUBSCRIPTION_CREATION,null,
                "SubscriptionCreation");
    }

    @Override
    public Mono<ApiResponseWrapper> updateTermsAndConditions(UpdateTermsOrderRequest updateTermsOrderRequest) {
        return executePost(
                zuoraConfig.getSubscription(),
                updateTermsOrderRequest,
                SubscriptionResponse.class,
                ResponseType.SUBSCRIPTION_UPDATETERMS,null,
                "updateTermsAndConditions");
    }

    @Override
    public Mono<ApiResponseWrapper> suspendSubscription(SuspendOrderRequest suspendOrderRequest) {
        return executePost(
                zuoraConfig.getSubscription(),
                suspendOrderRequest,
                SubscriptionResponse.class,
                ResponseType.SUBSCRIPTION_SUSPEND,null,
                "SuspendSubscription");
    }

    @Override
    public Mono<ApiResponseWrapper> cancelSubscription(CancelOrderRequest cancelOrderRequest) {
        return executePost(
                zuoraConfig.getSubscription(),
                cancelOrderRequest,
                SubscriptionResponse.class,
                ResponseType.SUBSCRIPTION_CANCEL,null,
                "SuspendSubscription");
    }

    @Override
    public Mono<ApiResponseWrapper> getCurrentPlan(String accountId) {
        return executeGet(
                zuoraConfig.getCurrentPlan() + "/" + accountId,
                CurrentPlanResponse.class,
                ResponseType.CURRENT_PLAN,null,
                "getCurrentPlan"
        ).flatMap(response -> {

            ObjectMapper mapper = new ObjectMapper();

            // Convert the data part into your response DTO
            CurrentPlanResponse data = mapper.convertValue(
                    response.getData(),
                    CurrentPlanResponse.class
            );

            // Filter ratePlans in each subscription
            if (data.getSubscriptions() != null) {
                for (Subscription subscription : data.getSubscriptions()) {
                    if (subscription.getRatePlans() != null) {
                        List<RatePlan> filtered = subscription.getRatePlans()
                                .stream()
                                .filter(rp -> !"Remove".equalsIgnoreCase(rp.getLastChangeType()))
                                .toList();

                        subscription.setRatePlans(filtered);
                    }
                }
            }

            // Set filtered data back into wrapper
            response.setData(data);

            // IMPORTANT: return Mono
            return Mono.just(response);
        });
    }


    @Override
    public Mono<ApiResponseWrapper> updatePlan(UpdateOrderRequest updateOrderRequest) {
        return executePost(
                zuoraConfig.getSubscription(),
                updateOrderRequest,
                SubscriptionResponse.class,
                ResponseType.SUBSCRIPTION_UPDATE,null,
                "updatePlan");
    }

    @Override
    public Mono<ApiResponseWrapper> updateQuantity(UpdateQuantityRequest updateQuantityRequest) {
        logger.info("Updating quantity for subscription: {}",
                updateQuantityRequest.getSubscriptions() != null && !updateQuantityRequest.getSubscriptions().isEmpty()
                        ? updateQuantityRequest.getSubscriptions().get(0).getSubscriptionNumber()
                        : "unknown");
        return executePost(
                zuoraConfig.getSubscription(),
                updateQuantityRequest,
                SubscriptionResponse.class,
                ResponseType.SUBSCRIPTION_UPDATE_QUANTITY, null,
                "updateQuantity");
    }

    @Override
    public Mono<ApiResponseWrapper> getSubscription(String subscriptionId) {
        logger.info("Fetching subscription details for subscriptionId={}", subscriptionId);
        return executeGet( zuoraConfig.getSubscriptionDetails() + "/" + subscriptionId,
                SubscriptionDetailsResponse.class,
                ResponseType.CURRENT_PLAN,null,
                "getSubscription"
        ).flatMap(response -> {
            try {
                SubscriptionDetailsResponse subscription = (SubscriptionDetailsResponse) response.getData();

                if (subscription != null && subscription.getRatePlans() != null) {
                    List<RatePlan> filtered = subscription.getRatePlans()
                            .stream()
                            .filter(rp -> rp.getLastChangeType() == null || !"Remove".equalsIgnoreCase(rp.getLastChangeType()))
                            .toList();

                    subscription.setRatePlans(filtered);
                }

                response.setData(subscription);
                logger.info("Subscription details resolved for subscriptionId={} with ratePlans={}", subscriptionId, subscription != null && subscription.getRatePlans() != null ? subscription.getRatePlans().size() : 0);
            } catch (Exception ignored) {
                // leave response.data as-is if conversion fails
                logger.warn("Failed to map subscription details for subscriptionId={}", subscriptionId, ignored);
            }

            return Mono.just(response);
        });
    }
}
