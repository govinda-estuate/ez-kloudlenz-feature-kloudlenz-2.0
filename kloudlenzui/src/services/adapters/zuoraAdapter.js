/**
 * Zuora Adapter
 * Handles data transformation for Zuora API responses
 * Since the current app is built for Zuora, most data is already in the expected format
 */

export const zuoraAdapter = {
    /**
     * Normalize account data
     * @param {object} data - Raw Zuora account data
     * @returns {object} Normalized account data
     */
    normalizeAccount(data) {
        // Zuora data is already in the expected format
        return data;
    },

    /**
     * Normalize products/rate plans
     * @param {array} data - Raw Zuora products data
     * @returns {array} Normalized products data
     */
    normalizeProducts(data) {
        return data;
    },

    /**
     * Normalize product rate plan details
     * @param {object} data - Raw Zuora rate plan data
     * @returns {object} Normalized rate plan data
     */
    normalizeProductRatePlan(data) {
        return data;
    },

    /**
     * Transform order request data
     * @param {object} orderData - Common order data format
     * @returns {object} Zuora-specific order format
     */
    transformOrderRequest(orderData) {
        return {
            accountNumber: orderData.accountNumber,
            productRatePlanId: orderData.productId,
            quantity: orderData.quantity || 1
        };
    },

    /**
     * Normalize order response
     * @param {object} data - Raw Zuora order response
     * @returns {object} Normalized order response
     */
    normalizeOrderResponse(data) {
        return {
            success: data.success || false,
            orderId: data.orderId,
            message: data.message
        };
    },

    /**
     * Normalize transaction/invoice history
     * @param {array} data - Raw Zuora transaction data
     * @returns {array} Normalized transaction data
     */
    normalizeTransactions(data) {
        return data;
    }
};

export default zuoraAdapter;
