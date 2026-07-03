package com.lenz.kloud.dto.zuora.subscription;


import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;
import java.util.List;

/**
 * Data Transfer Object (DTO) representing the response of an order creation or update action.
 * <p>Contains order number, account number, status, and subscription numbers.</p>
 */
@Data
@EqualsAndHashCode(callSuper = true)
public class SubscriptionResponse extends ApiError implements Serializable {

    /**
     * Serial version UID for ensuring serialization compatibility.
     */
    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * Order number associated with the response.
     */
    @JsonProperty("orderNumber")
    private String orderNumber;

    /**
     * Account number associated with the response.
     */
    @JsonProperty("accountNumber")
    private String accountNumber;

    /**
     * Status of the order action (e.g., SUCCESS, FAILED).
     */
    @JsonProperty("status")
    private String status;

    /**
     * List of subscription numbers created or updated as part of the order.
     */
    @JsonProperty("subscriptionNumbers")
    private List<String> subscriptionNumbers;
}
