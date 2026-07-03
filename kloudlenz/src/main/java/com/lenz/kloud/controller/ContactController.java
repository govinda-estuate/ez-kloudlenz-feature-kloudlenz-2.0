package com.lenz.kloud.controller;

import com.lenz.kloud.dto.ContactRequest;
import com.lenz.kloud.dto.ContactResponse;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;

/**
 * REST Controller for Contact Form
 * Redirects all contact requests to CRM Service (microservice architecture)
 */
@RestController
@RequestMapping("/api/v1/contact")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class ContactController {

    private static final Logger logger = LoggerFactory.getLogger(ContactController.class);

    private final WebClient webClient;

    @Value("${crm.service.url:http://localhost:8081}")
    private String crmServiceUrl;

    public ContactController(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    /**
     * Submit contact form - REDIRECTS TO CRM SERVICE
     * POST /api/v1/contact
     */
    @PostMapping
    public Mono<ResponseEntity<ContactResponse>> submitContact(
            @Valid @RequestBody ContactRequest request,
            ServerHttpRequest httpRequest) {

        logger.info("Redirecting contact form submission from {} to CRM service", request.getEmail());

        // Get client IP and forward it as a header
        String ipAddress = getClientIP(httpRequest);

        // Forward request to CRM service
        return webClient.post()
                .uri(crmServiceUrl + "/api/v1/contact")
                .header("X-Forwarded-For", ipAddress)
                .header("X-Original-Host", httpRequest.getURI().getHost())
                .bodyValue(request)
                .retrieve()
                .toEntity(ContactResponse.class)
                .doOnSuccess(response -> logger.info("Contact request successfully processed by CRM service"))
                .doOnError(error -> logger.error("CRM service call failed: {}", error.getMessage()))
                .onErrorResume(e -> {
                    logger.error("Error communicating with CRM service: {}", e.getMessage(), e);
                    return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                            .body(new ContactResponse(
                                    "error",
                                    "Our contact service is currently experiencing technical difficulties. We apologize for the inconvenience. Please contact us directly at support@ez-kloudlenz.com or try again in a few minutes."
                            )));
                });
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public Mono<ResponseEntity<String>> health() {
        return webClient.get()
                .uri(crmServiceUrl + "/api/v1/contact/health")
                .retrieve()
                .bodyToMono(String.class)
                .map(response -> ResponseEntity.ok("{\"status\":\"operational\",\"gateway\":\"KloudLenz Contact Gateway\",\"downstream\":" + response + "}"))
                .onErrorResume(e -> {
                    logger.warn("CRM service health check failed: {}", e.getMessage());
                    return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                            .body("{\"status\":\"degraded\",\"gateway\":\"operational\",\"downstream\":\"unavailable\",\"message\":\"CRM service is currently unavailable\"}"));
                });
    }

    /**
     * Extract client IP address from request
     */
    private String getClientIP(ServerHttpRequest request) {
        String xfHeader = request.getHeaders().getFirst("X-Forwarded-For");
        if (xfHeader != null && !xfHeader.isEmpty()) {
            return xfHeader.split(",")[0].trim();
        }

        InetSocketAddress remoteAddress = request.getRemoteAddress();
        if (remoteAddress != null && remoteAddress.getAddress() != null) {
            return remoteAddress.getAddress().getHostAddress();
        }

        return "unknown";
    }
}
