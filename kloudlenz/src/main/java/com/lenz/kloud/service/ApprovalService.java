package com.lenz.kloud.service;

import com.lenz.kloud.dto.ApprovalRequest;
import com.lenz.kloud.entity.DeviceToken;
import com.lenz.kloud.repository.DeviceTokenRepository;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import java.util.List;

@Service
public class ApprovalService {

    private final FCMService fcmService;
    private final DeviceTokenRepository deviceTokenRepository;

    public ApprovalService(FCMService fcmService, DeviceTokenRepository deviceTokenRepository) {
        this.fcmService = fcmService;
        this.deviceTokenRepository = deviceTokenRepository;
    }

    public Mono<Void> submitRequest(ApprovalRequest approvalRequest) {
        return Mono.fromRunnable(() -> {
            String managerId = "manager@estuate.com"; // Mocked for MVP
            List<DeviceToken> tokens = deviceTokenRepository.findByUserId(managerId);

            String severity = approvalRequest.getSeverity() != null ? approvalRequest.getSeverity().name() : "MEDIUM";
            String requestedBy = approvalRequest.getRequestedBy();

            for (DeviceToken token : tokens) {
                fcmService.sendNotification(
                        token.getToken(),
                        "New Approval Request: " + severity,
                        "Request from " + requestedBy);
            }
        });
    }
}
