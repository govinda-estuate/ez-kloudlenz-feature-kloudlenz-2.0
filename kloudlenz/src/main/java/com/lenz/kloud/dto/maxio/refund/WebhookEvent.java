package com.lenz.kloud.dto.maxio.refund;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class WebhookEvent {
    private Long id;
    @JsonProperty("event_type")
    private String eventType;
    @JsonProperty("event_data")
    private EventData eventData;
    private String timestamp;

    @JsonProperty("invoice")
    private MaxioRefundInvoice invoice;
}
