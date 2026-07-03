package com.lenz.kloud.controller.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.subscription.create.CreateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.cancel.CancelOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.suspend.SuspendOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.update.UpdateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateTerms.UpdateTermsOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateQuantity.UpdateQuantityRequest;
import com.lenz.kloud.service.zuora.SubscriptionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${zuora.api.base-path}/subscription")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;
    private static final Logger logger = LoggerFactory.getLogger(SubscriptionController.class);

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @PostMapping("/create")
    public Mono<ApiResponseWrapper> createSubscription(@RequestBody CreateOrderRequest createOrderRequest) {
        logger.info("Request received to create subscription");
        return subscriptionService.createSubscription(createOrderRequest);
    }

    @PostMapping("/updateTerms")
    public Mono<ApiResponseWrapper> updateTermsAndConditions(@RequestBody UpdateTermsOrderRequest updateTermsOrderRequest) {
        logger.info("Request received to updateTermsAndConditions of subscription");
        return subscriptionService.updateTermsAndConditions(updateTermsOrderRequest);
    }

    @PostMapping("/update")
    public Mono<ApiResponseWrapper> updateTermsAndConditions(@RequestBody UpdateOrderRequest updateOrderRequest) {
        logger.info("Request received to update product of subscription");
        return subscriptionService.updatePlan(updateOrderRequest);
    }

    @PostMapping("/suspend")
    public Mono<ApiResponseWrapper> suspendSubscription(@RequestBody SuspendOrderRequest suspendOrderRequest) {
        logger.info("Request received to suspend subscription");
        return subscriptionService.suspendSubscription(suspendOrderRequest);
    }

    @PostMapping("/cancel")
    public Mono<ApiResponseWrapper> cancelSubscription(@RequestBody CancelOrderRequest cancelOrderRequest) {
        logger.info("Request received to delete subscription");
        return subscriptionService.cancelSubscription(cancelOrderRequest);
    }

    @GetMapping("/getCurrentPlan/{accountId}")
    public Mono<ApiResponseWrapper> getCurrentPlan(@PathVariable String accountId) {
        logger.info("Request received to get current plan for accountId: {}", accountId);
        return subscriptionService.getCurrentPlan(accountId);
    }

    @GetMapping("/getSubscription/{subscriptionId}")
    public Mono<ApiResponseWrapper> getSubscription(@PathVariable String subscriptionId) {
        logger.info("Request received to get subscription details for subscription: {}", subscriptionId);
        return subscriptionService.getSubscription(subscriptionId);
    }

    @PostMapping("/updateQuantity")
    public Mono<ApiResponseWrapper> updateQuantity(@RequestBody UpdateQuantityRequest updateQuantityRequest) {
        logger.info("Request received to update quantity for subscription");
        return subscriptionService.updateQuantity(updateQuantityRequest);
    }

}
