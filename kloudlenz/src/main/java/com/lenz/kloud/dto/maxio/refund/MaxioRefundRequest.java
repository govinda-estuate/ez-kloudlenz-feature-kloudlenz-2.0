package com.lenz.kloud.dto.maxio.refund;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class MaxioRefundRequest {
    private Refund refund;

    @Data
    public static class Refund {
        @JsonProperty("payment_id")
        private long paymentId;
        @JsonProperty("apply_credit")
        private boolean applyCredit;
        @JsonProperty("void_invoice")
        private boolean voidInvoice;
        private boolean external;
        private String amount;
        private String memo;
    }
}
