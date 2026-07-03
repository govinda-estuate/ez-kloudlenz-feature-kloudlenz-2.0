export const normalizePaymentData = (apiResponse, platform = '') => {
    if (!apiResponse || !apiResponse.data) return [];

    const rawData = apiResponse.data;
    const clientType = platform.toLowerCase();

    if (clientType === 'maxio') {
        // Maxio returns data as an array of objects wrapping 'transaction'
        // structure: { data: [ { transaction: { ... } } ] }
        const transactions = Array.isArray(rawData) ? rawData : [];

        return transactions
            .filter(item => {
                const t = item.transaction || {};
                const type = (t.transaction_type || '').toLowerCase();
                // Exclude 'refund' type as per request, display all other types
                return type && type !== 'refund';
            })
            .map(item => {
                const t = item.transaction || {};
                return {
                    paymentNumber: t.id?.toString() || 'TRX-' + t.id,
                    effectiveDate: t.created_at ? t.created_at.split('T')[0] : '',
                    // Use the 'type' field from API (PascalCase) or fallback to capitalized transaction_type
                    type: t.type || (t.transaction_type?.charAt(0).toUpperCase() + t.transaction_type?.slice(1)) || 'Payment',
                    amount: t.amount_in_cents ? (t.amount_in_cents / 100).toFixed(2) : '0.00',
                    status: t.success ? 'Processed' : 'Error',
                    paidInvoices: t.invoice_id ? [{ invoiceNumber: t.invoice_id.toString() }] : [],
                    referenceId: t.gateway_transaction_id || t.id?.toString()
                };
            });
    }

    // Zuora (default)
    // expected structure: { data: { payments: [ ... ] } }
    return rawData.payments || [];
};
