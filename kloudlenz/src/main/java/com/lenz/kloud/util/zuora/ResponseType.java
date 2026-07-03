package com.lenz.kloud.util.zuora;

/**
 * Enum representing different types of API responses along with
 * their corresponding success messages.
 * <p>
 * Each enum constant holds a standard success message that can be
 * returned in API responses for consistency.
 */

public enum ResponseType {

    ACCOUNT_CREATION("Account created successfully"),
    ACCOUNT_DETAILS("Account Fetched successfully"),
    SUBSCRIPTION_CREATION("Subscription created successfully"),
    SUBSCRIPTION_UPDATETERMS("Subscription Terms and conditions updated successfully"),
    SUBSCRIPTION_SUSPEND("Subscription suspended successfully"),
    SUBSCRIPTION_CANCEL("Subscription cancel successfully"),
    CURRENT_PLAN("Current plan fetched successfully"),
    PRODUCT_RETRIEVED("Product retrieved successfully"),
    PAYMENT_HISTORY("Payment history fetched successfully"),
    INVOICE_HISTORY("Invoice history fetched successfully"),
    PAYMENT_METHOD_CREATION("Payment method created successfully"),
    PAYMENT_METHOD_RETRIEVED("Payment method retrieved successfully"),
    PAYMENT_CREATION("Payment created successfully"),
    BILLRUN_CREATION("Bill run created successfully"),
    HPM_SIGNATURE_RETRIEVED("HPM signature retrieved successfully"),
    PAYMENT_METHOD_LINKED("Payment method associated with account successfully"),
    QUERY("Query executed successfully"),
    SUBSCRIPTION_UPDATE("Subscription updated successfully"),
    SUBSCRIPTION_UPDATE_QUANTITY("Subscription quantity updated successfully"),
    REFUND_CREATION("Refund created successfully"),
    REFUNDS_RETRIEVED("Refunds retrieved successfully"),
    INVOICE_FILES("Invoice files id fetched successfully");

    /**
     * Standard success message associated with the response type
     */
    private final String successMessage;

    /**
     * Constructs a ResponseType enum with the specified success message.
     *
     * @param successMessage the success message to associate with this response
     *                       type
     */
    ResponseType(String successMessage) {
        this.successMessage = successMessage;
    }

    /**
     * Returns the success message associated with this response type.
     *
     * @return the success message string
     */
    public String getSuccessMessage() {
        return successMessage;
    }
}
