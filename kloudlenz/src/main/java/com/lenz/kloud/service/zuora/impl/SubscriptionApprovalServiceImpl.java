package com.lenz.kloud.service.zuora.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.ModifyStoredRequest;
import com.lenz.kloud.dto.zuora.ModifyResponse;
import com.lenz.kloud.dto.zuora.payment.CreateRefundRequest;
import com.lenz.kloud.dto.zuora.subscription.cancel.CancelOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.suspend.SuspendOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.update.UpdateOrderRequest;
import com.lenz.kloud.dto.zuora.subscription.updateTerms.UpdateTermsOrderRequest;
import com.lenz.kloud.entity.DeviceToken;
import com.lenz.kloud.entity.SubscriptionDetails;
import com.lenz.kloud.repository.DeviceTokenRepository;
import com.lenz.kloud.repository.ApprovalDetailsRepository;
import com.lenz.kloud.service.FCMService;
import com.lenz.kloud.service.zuora.PaymentService;
import com.lenz.kloud.service.zuora.SubscriptionApprovalService;
import com.lenz.kloud.service.zuora.SubscriptionService;
import com.lenz.kloud.util.zuora.SubscriptionDetailsMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SubscriptionApprovalServiceImpl implements SubscriptionApprovalService {
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ApprovalDetailsRepository repository;
    private final SubscriptionDetailsMapper mapper;
    private final FCMService fcmService;
    private final DeviceTokenRepository deviceTokenRepository;
    private final SubscriptionService subscriptionService;
    private final PaymentService paymentService;
    private static final Logger logger = LoggerFactory.getLogger(SubscriptionApprovalServiceImpl.class);

    public SubscriptionApprovalServiceImpl(ApprovalDetailsRepository repository, SubscriptionDetailsMapper mapper,
            FCMService fcmService, DeviceTokenRepository deviceTokenRepository, SubscriptionService subscriptionService,
            PaymentService paymentService) {
        this.repository = repository;
        this.mapper = mapper;
        this.fcmService = fcmService;
        this.deviceTokenRepository = deviceTokenRepository;
        this.subscriptionService = subscriptionService;
        this.paymentService = paymentService;
    }

    @Override
    public Mono<ApiResponseWrapper> saveApprovalDetails(JsonNode rootNode) {

        return Mono.fromCallable(() -> {

            String referenceNumber = null;
            String type = null;
            if (rootNode.hasNonNull("type")) {
                type = rootNode.path("type").asText(null);
            }
            referenceNumber = rootNode.path("paymentKey").asText(null);
            JsonNode subscriptions = rootNode.path("subscriptions");
            if (subscriptions.isArray() && subscriptions.size() > 0) {
                JsonNode sub = subscriptions.get(0);
                referenceNumber = sub.path("referenceNumber").asText(null);

                JsonNode orderActions = sub.path("orderActions");
                if (orderActions.isArray() && orderActions.size() > 0) {
                    JsonNode action = orderActions.get(0);
                    type = action.path("type").asText(null);
                }
            }

            if (referenceNumber == null || type == null) {
                return new ApiResponseWrapper(
                        "Missing referenceNumber or type",
                        400,
                        null);
            }

            String rawJson = rootNode.toString();

            List<SubscriptionDetails> existingList = repository
                    .findAllByReferenceNumberAndTypeOrderByCreatedOnDesc(referenceNumber, type);

            SubscriptionDetails stored;
            boolean isUpdate = false;

            if (!existingList.isEmpty() && "PENDING".equalsIgnoreCase(existingList.get(0).getStatus())) {
                stored = existingList.get(0);
                stored.setRawRequest(rawJson);
                stored.setStatus("PENDING");
                stored.setReason(null);
                stored.setUpdatedOn(LocalDateTime.now());
                isUpdate = true;
            } else {
                // create new entry
                stored = new SubscriptionDetails();
                stored.setReferenceNumber(referenceNumber);
                if (!type.equals("AddProduct") && !type.equals("RemoveProduct") && !type.equals("Suspend")
                        && !type.equals("CancelSubscription") && !type.equals("TermsAndConditions")) {
                    stored.setType("Refund");
                } else if (type.equals("RemoveProduct")) {
                    stored.setType("ChangeProduct");
                } else {
                    stored.setType(type);
                }
                stored.setRawRequest(rawJson);
                stored.setStatus("PENDING");
                stored.setReason(null);
                stored.setCreatedOn(LocalDateTime.now());
            }

            SubscriptionDetails saved = repository.save(stored);
            String message = isUpdate
                    ? "Approval request updated successfully"
                    : "Approval request created successfully";
            try {
                String managerId = "manager@estuate.com"; // Hardcoded for MVP
                List<DeviceToken> tokens = deviceTokenRepository.findByUserId(managerId);
                System.out.println("Tokens: " + tokens);
                String notifTitle = "Approval Request: " + (type != null ? type : "Subscription Update");
                String notifBody = "Request for sub: " + (referenceNumber != null ? referenceNumber : "New");

                for (DeviceToken token : tokens) {
                    fcmService.sendNotification(token.getToken(), notifTitle, notifBody);
                }
            } catch (Exception e) {
                logger.error("Failed to send push notification: " + e.getMessage());
            }
            return new ApiResponseWrapper(
                    "Approval details saved successfully",
                    200,
                    mapper.toHistoryResponse(saved));

        })
                .subscribeOn(Schedulers.boundedElastic());
    }

    public Mono<ApiResponseWrapper> getAllApprovalDetails() {
        return Mono.fromCallable(() -> {

            List<SubscriptionDetails> list = repository.findAll();

            List<ModifyResponse> responseList = list.stream()
                    .map(mapper::toResponse)
                    .toList();

            return new ApiResponseWrapper(
                    "All approval details fetched successfully",
                    200,
                    responseList);
        });
    }

    @Override
    public Mono<ApiResponseWrapper> getSubscriptionApprovalHistory(String referenceNumber) {
        return Mono.fromCallable(() -> {

            List<SubscriptionDetails> list = repository.findByReferenceNumberOrderByIdDesc(referenceNumber);

            List<ModifyResponse> responseList = list.stream()
                    .map(mapper::toHistoryResponse)
                    .toList();

            return new ApiResponseWrapper(
                    "Subscription approval history fetched successfully",
                    200,
                    responseList);
        });
    }

    @Override
    public Mono<ApiResponseWrapper> getSubscriptionApprovalDetails(Long id) {
        return Mono.fromCallable(() -> {

            Optional<SubscriptionDetails> optional = repository.findById(id);

            ModifyResponse response = mapper.toResponse(optional.get());

            return new ApiResponseWrapper(
                    "Subscription approval fetched successfully",
                    200,
                    response);
        });
    }

    @Override
    public Mono<ApiResponseWrapper> modifyApprovalStatus(ModifyStoredRequest request) {

        return Mono.fromCallable(() -> repository.findById(request.getId()))
                .subscribeOn(Schedulers.boundedElastic())
                .flatMap(optional -> {

                    if (optional.isEmpty()) {
                        return Mono.just(new ApiResponseWrapper(
                                "No record found with id: " + request.getId(),
                                404,
                                null));
                    }

                    SubscriptionDetails stored = optional.get();
                    stored.setApprovedOn(LocalDateTime.now());
                    // ----- Handle status -----
                    if ("APPROVED".equals(request.getStatus())) {
                        stored.setStatus("APPROVED");
                    } else if ("REJECTED".equals(request.getStatus())) {
                        stored.setStatus("REJECTED");
                        stored.setReason(request.getReason());

                        return Mono.fromCallable(() -> repository.save(stored))
                                .subscribeOn(Schedulers.boundedElastic())
                                .thenReturn(new ApiResponseWrapper(
                                        "Request rejected successfully",
                                        200,
                                        null));
                    } else {
                        return Mono.just(new ApiResponseWrapper(
                                "Invalid status: " + request.getStatus(),
                                400,
                                null));
                    }

                    // Save approved case
                    return Mono.fromCallable(() -> repository.save(stored))
                            .subscribeOn(Schedulers.boundedElastic())
                            .flatMap(saved -> {

                                String type = stored.getType();
                                JsonNode rawJson = null;
                                try {
                                    rawJson = objectMapper.readTree(stored.getRawRequest());
                                } catch (JsonProcessingException e) {
                                    throw new RuntimeException(e);
                                }

                                if (type == null) {
                                    return Mono.just(new ApiResponseWrapper(
                                            "Approval type is missing",
                                            400,
                                            null));
                                }

                                logger.info("Executing approval for ID: {}, Type: {}", stored.getId(), type);

                                try {
                                    switch (type) {

                                        case "Suspend":
                                            logger.info("Handling Suspend approval for ID: {}", request.getId());
                                            SuspendOrderRequest suspendOrderRequest = objectMapper.treeToValue(rawJson,
                                                    SuspendOrderRequest.class);
                                            return subscriptionService.suspendSubscription(suspendOrderRequest);

                                        case "CancelSubscription":
                                            logger.info("Handling CancelSubscription approval for ID: {}",
                                                    request.getId());
                                            CancelOrderRequest cancelOrderRequest = objectMapper.treeToValue(rawJson,
                                                    CancelOrderRequest.class);
                                            return subscriptionService.cancelSubscription(cancelOrderRequest);

                                        case "TermsAndConditions":
                                            logger.info("Handling TermsAndConditions approval for ID: {}",
                                                    request.getId());
                                            UpdateTermsOrderRequest updateTermsOrderRequest = objectMapper
                                                    .treeToValue(rawJson, UpdateTermsOrderRequest.class);
                                            return subscriptionService
                                                    .updateTermsAndConditions(updateTermsOrderRequest);

                                        case "ChangeProduct":
                                            logger.info("Handling ChangeProduct approval for ID: {}",
                                                    request.getId());
                                            UpdateOrderRequest updateOrderRequest = objectMapper.treeToValue(rawJson,
                                                    UpdateOrderRequest.class);
                                            return subscriptionService.updatePlan(updateOrderRequest);

                                        case "Refund":
                                            logger.info("Handling Refund approval for ID: {}", request.getId());
                                            ObjectNode mutableNode = rawJson.deepCopy();
                                            mutableNode.remove("paymentKey");
                                            mutableNode.remove("existingAccountNumber");
                                            CreateRefundRequest createRefundRequest = objectMapper
                                                    .treeToValue(mutableNode, CreateRefundRequest.class);
                                            return paymentService.createRefund(stored.getReferenceNumber(),
                                                    createRefundRequest);

                                        default:
                                            logger.warn("Unknown approval type: {} for ID: {}", type, request.getId());
                                            return Mono.just(new ApiResponseWrapper(
                                                    "Invalid approval type: " + type,
                                                    400,
                                                    null));
                                    }

                                } catch (Exception e) {
                                    logger.error("Mapping Error during approval (ID: {}): {}", request.getId(),
                                            e.getMessage());
                                    return Mono.just(new ApiResponseWrapper(
                                            "Failed to map rawJson to DTO: " + e.getMessage(),
                                            400,
                                            null));
                                }
                            });
                }).switchIfEmpty(Mono.just(new ApiResponseWrapper(
                        "No record found with id: " + request.getId(),
                        404,
                        null)));
    }
}
