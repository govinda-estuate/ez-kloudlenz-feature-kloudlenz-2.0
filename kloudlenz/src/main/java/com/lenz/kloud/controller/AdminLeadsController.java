package com.lenz.kloud.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

/**
 * Admin-only proxy for KloudLenz contact form leads.
 * Forwards requests to crm-internal using a shared service key.
 *
 * GET   /api/v1/admin/kloudlenz-leads              — list KloudLenz leads
 * GET   /api/v1/admin/kloudlenz-assignees           — list sales team members
 * PATCH /api/v1/admin/kloudlenz-leads/{id}/assign   — assign lead to user
 */
@RestController
@RequestMapping("/api/v1/admin")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AdminLeadsController {

    private static final Logger logger = LoggerFactory.getLogger(AdminLeadsController.class);

    private final WebClient webClient;

    @Value("${crm.service.url:http://localhost:8080}")
    private String crmServiceUrl;

    @Value("${crm.service.key:web-contact-service-key-2024}")
    private String serviceKey;

    public AdminLeadsController(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    @GetMapping("/kloudlenz-leads")
    public Mono<ResponseEntity<Object>> getLeads(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        logger.info("Admin fetching KloudLenz contact leads page={}", page);

        return webClient.get()
                .uri(crmServiceUrl + "/api/v1/contact/leads?page=" + page + "&size=" + size)
                .header("X-Service-Key", serviceKey)
                .retrieve()
                .bodyToMono(Object.class)
                .map(body -> ResponseEntity.ok(body))
                .onErrorResume(e -> {
                    logger.error("Failed to fetch KloudLenz leads from CRM: {}", e.getMessage());
                    return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                            .body((Object) Map.of("error", "CRM service unavailable")));
                });
    }

    @GetMapping("/kloudlenz-assignees")
    public Mono<ResponseEntity<Object>> getAssignees() {

        logger.info("Admin fetching KloudLenz assignees list");

        return webClient.get()
                .uri(crmServiceUrl + "/api/v1/contact/assignees")
                .header("X-Service-Key", serviceKey)
                .retrieve()
                .bodyToMono(Object.class)
                .map(body -> ResponseEntity.ok(body))
                .onErrorResume(e -> {
                    logger.error("Failed to fetch assignees from CRM: {}", e.getMessage());
                    return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                            .body((Object) Map.of("error", "CRM service unavailable")));
                });
    }

    @PatchMapping("/kloudlenz-leads/{id}/assign")
    public Mono<ResponseEntity<Object>> assignLead(
            @PathVariable Long id,
            @RequestBody Map<String, Long> body) {

        logger.info("Admin assigning lead {} to owner {}", id, body.get("ownerId"));

        return webClient.patch()
                .uri(crmServiceUrl + "/api/v1/contact/leads/" + id + "/assign")
                .header("X-Service-Key", serviceKey)
                .bodyValue(body)
                .retrieve()
                .bodyToMono(Object.class)
                .map(resp -> ResponseEntity.ok(resp))
                .onErrorResume(e -> {
                    logger.error("Failed to assign lead {} in CRM: {}", id, e.getMessage());
                    return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                            .body((Object) Map.of("error", "Assignment failed: " + e.getMessage())));
                });
    }
}
