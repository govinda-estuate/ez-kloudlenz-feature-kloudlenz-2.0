package com.lenz.kloud.service.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioCreateSubscriptionRequestWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioUpdateSubscriptionRequestWrapper;
import reactor.core.publisher.Mono;

public interface MaxioSubscriptionService {
    Mono<ApiResponseWrapper> getSubscriptions(String accountId);

    Mono<ApiResponseWrapper> createSubscription(MaxioCreateSubscriptionRequestWrapper request);

    Mono<ApiResponseWrapper> cancelSubscription(String subscriptionId);

    Mono<ApiResponseWrapper> updateSubscription(String subscriptionId, MaxioUpdateSubscriptionRequestWrapper request);
}
