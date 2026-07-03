package com.lenz.kloud.dto;

import lombok.Data;

@Data
public class ApprovalRequest {
    private String requestType;
    private Severity severity;
    private String platform;
    private String targetId;
    private String requestedBy;
    private Object payload;
    private Object riskMetadata;

    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }
}
