/**
 * Maxio Adapter
 * Handles data transformation for Maxio API responses
 * Transforms Maxio data structure to match the Zuora format expected by the UI
 */

export const maxioAdapter = {
    /**
     * Normalize account data from Maxio to Zuora format
     * @param {object} data - Raw Maxio account/customer data
     * @returns {object} Normalized account data matching Zuora structure
     */
    normalizeAccount(data) {
        // Transform Maxio customer data to match Zuora account structure
        // Note: Field mappings will need to be confirmed with backend team
        return {
            basicInfo: {
                name: data.organization || data.company_name || '',
                accountNumber: data.id?.toString() || data.customer_id?.toString() || '',
                status: data.state || 'active'
            },
            billingAndPayment: {
                autoPay: data.auto_pay_enabled || false,
                currency: data.currency || 'USD',
                paymentTerm: data.payment_terms || 'Net 30',
                billCycleDay: data.billing_day || 1
            },
            billToContact: {
                firstName: data.first_name || '',
                lastName: data.last_name || '',
                workEmail: data.email || '',
                personalEmail: data.email || '',
                address1: data.address?.street || data.billing_address?.line1 || '',
                address2: data.address?.line2 || data.billing_address?.line2 || '',
                city: data.address?.city || data.billing_address?.city || '',
                state: data.address?.state || data.billing_address?.state || '',
                zipCode: data.address?.zip || data.billing_address?.postal_code || '',
                country: data.address?.country || data.billing_address?.country || 'US'
            },
            soldToContact: {
                firstName: data.first_name || '',
                lastName: data.last_name || '',
                workEmail: data.email || '',
                personalEmail: data.email || '',
                address1: data.address?.street || data.billing_address?.line1 || '',
                address2: data.address?.line2 || data.billing_address?.line2 || '',
                city: data.address?.city || data.billing_address?.city || '',
                state: data.address?.state || data.billing_address?.state || '',
                zipCode: data.address?.zip || data.billing_address?.postal_code || '',
                country: data.address?.country || data.billing_address?.country || 'US'
            },
            metrics: {
                balance: data.balance_in_cents ? (data.balance_in_cents / 100).toFixed(2) : '0.00',
                currency: data.currency || 'USD'
            }
        };
    },

    /**
     * Normalize products from Maxio to Zuora format
     * @param {array} data - Raw Maxio products data
     * @returns {array} Normalized products data
     */
    normalizeProducts(data) {
        if (!Array.isArray(data)) {
            return [];
        }

        return data.map(product => ({
            id: product.id?.toString() || product.product_id?.toString(),
            name: product.name || '',
            description: product.description || '',
            productRatePlans: product.product_price_points?.map(pricePoint => ({
                id: pricePoint.id?.toString(),
                name: pricePoint.name || product.name,
                description: pricePoint.description || '',
                productRatePlanCharges: [{
                    pricing: [{
                        price: pricePoint.price_in_cents ? (pricePoint.price_in_cents / 100).toFixed(2) : '0.00',
                        currency: pricePoint.currency || 'USD'
                    }]
                }]
            })) || []
        }));
    },

    /**
     * Normalize product rate plan details
     * @param {object} data - Raw Maxio price point data
     * @returns {object} Normalized rate plan data
     */
    normalizeProductRatePlan(data) {
        return {
            id: data.id?.toString(),
            name: data.name || '',
            description: data.description || '',
            productRatePlanCharges: [{
                pricing: [{
                    price: data.price_in_cents ? (data.price_in_cents / 100).toFixed(2) : '0.00',
                    currency: data.currency || 'USD'
                }]
            }]
        };
    },

    /**
     * Transform order request to Maxio subscription format
     * @param {object} orderData - Common order data format
     * @returns {object} Maxio-specific subscription format
     */
    transformOrderRequest(orderData) {
        return {
            subscription: {
                customer_id: orderData.accountNumber,
                product_id: orderData.productId,
                quantity: orderData.quantity || 1
            }
        };
    },

    /**
     * Normalize order/subscription response
     * @param {object} data - Raw Maxio subscription response
     * @returns {object} Normalized order response
     */
    normalizeOrderResponse(data) {
        return {
            success: !!data.subscription?.id,
            orderId: data.subscription?.id?.toString() || '',
            message: data.subscription?.id ? 'Subscription created successfully' : 'Failed to create subscription'
        };
    },

    /**
     * Normalize transaction/invoice history from Maxio
     * @param {array} data - Raw Maxio invoices/transactions data
     * @returns {array} Normalized transaction data
     */
    normalizeTransactions(data) {
        if (!Array.isArray(data)) {
            return [];
        }

        return data.map(invoice => ({
            id: invoice.id?.toString() || invoice.uid,
            invoiceNumber: invoice.number || invoice.uid,
            invoiceDate: invoice.created_at || invoice.issue_date,
            dueDate: invoice.due_date,
            amount: invoice.total_in_cents ? (invoice.total_in_cents / 100).toFixed(2) : '0.00',
            balance: invoice.balance_in_cents ? (invoice.balance_in_cents / 100).toFixed(2) : '0.00',
            status: invoice.status || 'draft',
            currency: invoice.currency || 'USD'
        }));
    }
};

export default maxioAdapter;
