package com.lenz.kloud.service.zuora;

import com.fasterxml.jackson.databind.JsonNode;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.ModifyStoredRequest;
import reactor.core.publisher.Mono;


public interface SubscriptionApprovalService {
    Mono<ApiResponseWrapper> saveApprovalDetails(JsonNode rootNode);

    Mono<ApiResponseWrapper> getAllApprovalDetails();

    Mono<ApiResponseWrapper> getSubscriptionApprovalHistory(String referenceNumber);

    Mono<ApiResponseWrapper> getSubscriptionApprovalDetails(Long id);

    Mono<ApiResponseWrapper> modifyApprovalStatus(ModifyStoredRequest request);
}
