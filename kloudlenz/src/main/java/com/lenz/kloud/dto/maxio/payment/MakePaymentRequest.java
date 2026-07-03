package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MakePaymentRequest {

    @JsonProperty("payment")
    private Payment payment;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Payment {

        @JsonProperty("memo")
        private String memo;

        @JsonProperty("amount")
        private String amount;

        @JsonProperty("payment_profile_id")
        private Long paymentProfileId;

        @JsonProperty("applications")
        private List<Application> applications;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Application {

        @JsonProperty("invoice_uid")
        private String invoiceUid;

        @JsonProperty("amount")
        private String amount;
    }
}
