package com.lenz.kloud.dto.zuora.payment;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class HpmSignatureRequest {
    private String uri;
    private String method;
    private String pageId;
}
