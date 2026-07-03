package com.lenz.kloud.controller;

import com.lenz.kloud.dto.ApprovalRequest;
import com.lenz.kloud.service.ApprovalService;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@RestController
@RequestMapping("/api/v1/approval")
public class ApprovalController {

    private final ApprovalService approvalService;

    public ApprovalController(ApprovalService approvalService) {
        this.approvalService = approvalService;
    }

    @PostMapping("/submit")
    public Mono<Void> submitRequest(@RequestBody ApprovalRequest requestDto) {
        return approvalService.submitRequest(requestDto);
    }
}
