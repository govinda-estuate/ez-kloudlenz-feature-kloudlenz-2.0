package com.lenz.kloud.controller.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioCancelSubscriptionRequest;
import com.lenz.kloud.dto.maxio.subscription.MaxioCreateSubscriptionRequestWrapper;
import com.lenz.kloud.dto.maxio.subscription.MaxioUpdateSubscriptionRequestWrapper;
import com.lenz.kloud.service.maxio.MaxioSubscriptionService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${maxio.api.base-path}/subscription")
public class MaxioSubscriptionController {

    private final MaxioSubscriptionService maxioSubscriptionService;
    private static final Logger logger = LoggerFactory.getLogger(MaxioSubscriptionController.class);

    public MaxioSubscriptionController(MaxioSubscriptionService maxioSubscriptionService) {
        this.maxioSubscriptionService = maxioSubscriptionService;
    }

    @GetMapping("/getCurrentPlan/{accountId}")
    public Mono<ApiResponseWrapper> getSubscriptions(@PathVariable String accountId) {
        logger.info("Request received to fetch subscriptions for account: {}", accountId);
        return maxioSubscriptionService.getSubscriptions(accountId);
    }

    @PostMapping("/create")
    public Mono<ApiResponseWrapper> createSubscription(@RequestBody MaxioCreateSubscriptionRequestWrapper request) {
        logger.info("Request received to create subscription for customer: {}",
                request.getSubscription().getCustomerId());
        return maxioSubscriptionService.createSubscription(request);
    }

    @PostMapping("/cancel")
    public Mono<ApiResponseWrapper> cancelSubscription(@RequestBody MaxioCancelSubscriptionRequest request) {
        logger.info("Request received to cancel subscription: {}", request.getSubscriptionId());
        return maxioSubscriptionService.cancelSubscription(request.getSubscriptionId());
    }

    @PostMapping("/updateTerms")
    public Mono<ApiResponseWrapper> updateSubscription(@RequestBody MaxioUpdateSubscriptionRequestWrapper request) {
        logger.info("Request received to update subscription: {}", request.getSubscriptionId());
        return maxioSubscriptionService.updateSubscription(request.getSubscriptionId(), request);
    }
}
