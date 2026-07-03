package com.lenz.kloud.service.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.subscription.create.CreateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.cancel.CancelOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.suspend.SuspendOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.update.UpdateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateTerms.UpdateTermsOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateQuantity.UpdateQuantityRequest;
import reactor.core.publisher.Mono;

public interface SubscriptionService {

    Mono<ApiResponseWrapper> createSubscription(CreateOrderRequest createOrderRequest);

    Mono<ApiResponseWrapper> updateTermsAndConditions(UpdateTermsOrderRequest updateTermsOrderRequest);

    Mono<ApiResponseWrapper> suspendSubscription(SuspendOrderRequest suspendOrderRequest);

    Mono<ApiResponseWrapper> cancelSubscription(CancelOrderRequest cancelOrderRequest);

    Mono<ApiResponseWrapper> getCurrentPlan(String accountId);

    Mono<ApiResponseWrapper> updatePlan(UpdateOrderRequest updateOrderRequest);

    Mono<ApiResponseWrapper> getSubscription(String subscriptionId);

    Mono<ApiResponseWrapper> updateQuantity(UpdateQuantityRequest updateQuantityRequest);
}
