export const normalizeAccountData = (apiResponse, platform) => {
    if (!apiResponse || !apiResponse.data) return apiResponse;

    const rawData = apiResponse.data;

    // If it's already in the expected structure (Zuora), return as is
    if (rawData.basicInfo && rawData.metrics) {
        return apiResponse;
    }

    // Normalization for Maxio
    if (platform === 'maxio') {
        const customer = rawData.customer || {};

        return {
            ...apiResponse,
            data: {
                basicInfo: {
                    name: `${customer.first_name || ''} ${customer.last_name || ''}`.trim() || customer.organization || 'Unknown',
                    accountNumber: customer.id?.toString() || '',
                    id: customer.id?.toString() || '',
                    status: 'Active', // Maxio customers usually active if returned, or map from specific field if available
                    createdAt: customer.created_at ? customer.created_at.split('T')[0] : ''
                    // Add other basic fields if needed
                },
                billToContact: {
                    firstName: customer.first_name,
                    lastName: customer.last_name,
                    workEmail: customer.email,
                    country: customer.country,
                    state: customer.state,
                    city: customer.city,
                    zipCode: customer.zip
                },
                billingAndPayment: {
                    currency: 'USD', // Default or derive if available
                    paymentTerm: 'Net 30', // Placeholder or derive
                    billCycleDay: 1, // Placeholder
                    autoPay: false
                },
                metrics: {
                    balance: 0, // Maxio customer endpoint might not return balance directly
                    currency: 'USD',
                    totalInvoiceBalance: 0
                }
            }
        };
    }

    // Fallback
    return apiResponse;
};
