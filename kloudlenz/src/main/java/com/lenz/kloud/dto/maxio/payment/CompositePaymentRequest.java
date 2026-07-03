package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Request DTO for composite payment processing.
 * <p>
 * Only customer_id is required. The service automatically:
 * - Fetches all unpaid invoices for the customer
 * - Selects the first active payment profile
 * - Processes payment for all unpaid invoices
 * <p>
 * Optional fields:
 * - memo: Custom payment memo (defaults to "Auto payment for all unpaid invoices")
 * - amount: Specific amount to pay (defaults to sum of all unpaid invoice balances)
 * - invoice_uid: Specific invoice to pay (if omitted, pays all unpaid invoices)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompositePaymentRequest {

    /**
     * Required: The Maxio customer ID
     */
    @JsonProperty("customer_id")
    private Long customerId;

    /**
     * Optional: Payment memo. Default: "Auto payment for all unpaid invoices"
     */
    @JsonProperty("memo")
    private String memo;

    /**
     * Optional: Amount to pay. Default: Sum of all unpaid invoice balances
     */
    @JsonProperty("amount")
    private String amount;

    /**
     * Optional: Specific invoice UID to pay. Default: All unpaid invoices
     */
    @JsonProperty("invoice_uid")
    private String invoiceUid;
}
