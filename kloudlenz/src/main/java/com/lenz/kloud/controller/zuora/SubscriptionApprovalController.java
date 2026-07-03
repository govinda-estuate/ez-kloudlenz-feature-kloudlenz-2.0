package com.lenz.kloud.controller.zuora;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.ModifyStoredRequest;
import com.lenz.kloud.service.zuora.SubscriptionApprovalService;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("/api/v1/approval")
public class SubscriptionApprovalController {

    private final SubscriptionApprovalService subscriptionApprovalService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public SubscriptionApprovalController(SubscriptionApprovalService subscriptionApprovalService) {
        this.subscriptionApprovalService = subscriptionApprovalService;
    }

    @PostMapping("/saveDetails")
    public Mono<ApiResponseWrapper> saveApprovalDetails(@RequestBody String rawJson) throws Exception {
        JsonNode rootNode = objectMapper.readTree(rawJson);
        return subscriptionApprovalService.saveApprovalDetails(rootNode);
    }

    @GetMapping("/allDetails")
    public Mono<ApiResponseWrapper> getApprovalDetails() {
        return subscriptionApprovalService.getAllApprovalDetails();
    }

    @GetMapping("/subscriptionHistory/{referenceNumber}")
    public Mono<ApiResponseWrapper> getSubscriptionApprovalHistory(
            @PathVariable String referenceNumber) {
        return subscriptionApprovalService.getSubscriptionApprovalHistory(referenceNumber);
    }

    @GetMapping("/getDetails/{id}")
    Mono<ApiResponseWrapper> getSubscriptionApprovalDetails(@PathVariable  Long id) {
        return subscriptionApprovalService.getSubscriptionApprovalDetails(id);
    }

    @PostMapping("/modifyStatus")
    Mono<ApiResponseWrapper> modifyApprovalStatus(@RequestBody ModifyStoredRequest request){
        return subscriptionApprovalService.modifyApprovalStatus(request);
    }
}

