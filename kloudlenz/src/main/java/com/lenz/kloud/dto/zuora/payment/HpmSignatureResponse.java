package com.lenz.kloud.dto.zuora.payment;

import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class HpmSignatureResponse extends ApiError {
    private String token;
    private String signature;
    private String tenantId;
    private String key;
}
