export const normalizeSubscriptionData = (apiResponse, platform) => {
    if (!apiResponse || !apiResponse.data) return [];

    if (platform === 'maxio') {
        const rawData = apiResponse.data.data || []; // Array of { subscription: { ... } }

        return rawData.map(item => {
            const s = item.subscription || {};
            const p = s.product || {};

            return {
                subscriptionNumber: s.id?.toString() || '',
                subscriptionId: s.id?.toString() || '',
                accountNumber: s.customer?.id?.toString() || '',
                productName: p.name || 'Unknown Product',
                productId: p.id?.toString() || '',
                productHandle: p.handle || '',
                status: s.state,
                contractedMrr: s.product_price_in_cents ? (s.product_price_in_cents / 100).toFixed(2) : '0.00',
                currency: 'USD', // Defaulting as not explicit in typical Maxio sub response without full product details
                subscriptionStartDate: s.activated_at ? s.activated_at.split('T')[0] : (s.created_at ? s.created_at.split('T')[0] : ''),
                termStartDate: s.current_period_started_at ? s.current_period_started_at.split('T')[0] : '',
                termEndDate: s.current_period_ends_at ? s.current_period_ends_at.split('T')[0] : '',
                currentTerm: p.interval || '1',
                currentTermPeriodType: p.interval_unit ? p.interval_unit.charAt(0).toUpperCase() + p.interval_unit.slice(1) : 'Month',
                renewalTerm: p.interval || '1', // Assuming renewal is same as current for display if not explicit
                renewalTermPeriodType: p.interval_unit ? p.interval_unit.charAt(0).toUpperCase() + p.interval_unit.slice(1) : 'Month',
                nextBillingAt: s.next_assessment_at || s.current_period_ends_at || ''
            };
        });
    }

    // Zuora (default)
    const zuoraSubs = apiResponse.data?.data?.subscriptions || apiResponse.data?.subscriptions || [];
    return zuoraSubs.map(s => {
        const firstRatePlan = s.ratePlans?.[0];
        return {
            ...s,
            subscriptionId: s.id || s.subscriptionId || '',
            subscriptionNumber: s.subscriptionNumber || '',
            productName: firstRatePlan?.productName || s.productName || 'Unknown Product',
            productId: firstRatePlan?.productId || s.productId || '',
            ratePlanName: firstRatePlan?.name || firstRatePlan?.ratePlanName || ''
        };
    });
};
