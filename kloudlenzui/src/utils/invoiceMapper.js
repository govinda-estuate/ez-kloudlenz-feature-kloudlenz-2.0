export const normalizeInvoiceData = (apiResponse, platform) => {
    if (!apiResponse || !apiResponse.data) return [];

    const rawData = apiResponse.data;

    if (platform === 'maxio') {
        const rawArray = Array.isArray(rawData) ? rawData : [];
        return rawArray.map(item => {
            // Handle flat invoice structure (new backend response)
            if (item.invoiceNumber) {
                const gross = parseFloat(item.amount || 0);
                const due = parseFloat(item.balance || 0);
                const refunded = parseFloat(item.refundAmount || 0);

                return {
                    ...item,
                    id: item.invoiceNumber,
                    amount: gross,
                    refundedAmount: refunded,
                    dueAmount: due,
                    // Settled amount represents the current refundable potential (Paid - Already Refunded)
                    settledAmount: (gross - due - refunded).toFixed(2),
                    // Ensure status is capitalized for chip display consistency
                    status: item.status ? item.status.charAt(0).toUpperCase() + item.status.slice(1) : 'Unknown'
                };
            }

            // Fallback to transaction wrapper (legacy or ad-hoc)
            const t = item.transaction || {};
            return {
                invoiceNumber: t.id?.toString() || 'TXN-' + t.id,
                invoiceDate: t.created_at ? t.created_at.split('T')[0] : '',
                dueDate: t.created_at ? t.created_at.split('T')[0] : '',
                amount: t.amount_in_cents ? (t.amount_in_cents / 100).toFixed(2) : '0.00',
                balance: '0.00',
                status: t.success ? 'Paid' : (t.transaction_type === 'charge' ? 'Unpaid' : 'Refunded'),
                memo: t.memo,
                id: t.id?.toString()
            };
        });
    }

    // Zuora returns an object in 'data' containing the 'invoices' array
    return (rawData.invoices || []).map(inv => ({
        ...inv,
        invoiceId: inv.id // Preserve internal GUID for payment calls
    }));
};
