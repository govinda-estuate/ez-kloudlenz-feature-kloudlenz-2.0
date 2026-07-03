package com.lenz.kloud.dto.maxio.refund;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class PaymentApplication {
    @JsonProperty("document_type")
    private String documentType;

    @JsonProperty("document_uid")
    private String documentUid;

    @JsonProperty("document_number")
    private String documentNumber;

    @JsonProperty("original_amount")
    private String originalAmount;

    @JsonProperty("applied_amount")
    private String appliedAmount;
}
