export const normalizeProductData = (apiResponse, platform) => {
    if (!apiResponse || !apiResponse.data) return [];

    if (platform === 'maxio') {
        // Maxio response structure: { data: [ { product: ... } ] }
        // apiResponse.data is the axios body. body.data is the array.
        const rawData = apiResponse.data.data;
        const products = Array.isArray(rawData) ? rawData : [];
        return products.map(item => {
            const p = item.product || {};
            // Determine currency - try public_signup_pages or default to USD
            const currency = p.public_signup_pages?.[0]?.currency || 'USD';

            // Map Maxio Product to Zuora Product Structure
            // Maxio Product -> Single Plan in UI context (simplified)
            return {
                id: p.id?.toString(),
                name: p.name,
                description: p.description || p.product_family?.description || '',
                isSubscribed: !!p.isSubscribed,
                subscribedCount: typeof p.subscribedCount === 'number' ? p.subscribedCount : 0,
                productRatePlans: [
                    {
                        id: p.product_price_point_id?.toString() || p.id?.toString(), // Use price point ID for subscription if available
                        name: p.product_price_point_name || p.name, // Plan Name
                        handle: p.handle, // Required for subscription creation payload using handle
                        productRatePlanCharges: [
                            {
                                name: 'Recurring Charge',
                                pricing: [
                                    {
                                        currency: currency,
                                        price: p.price_in_cents ? p.price_in_cents / 100 : 0
                                    }
                                ]
                            }
                        ]
                    }
                ]
            };
        });
    }

    // Zuora (default) or other platforms
    const body = apiResponse.data || {};
    let products = [];

    // 1. Extract the product array
    if (body.data?.products && Array.isArray(body.data.products)) {
        products = body.data.products;
    } else if (body.products && Array.isArray(body.products)) {
        products = body.products;
    } else if (body.data && Array.isArray(body.data)) {
        products = body.data;
    } else if (Array.isArray(body)) {
        products = body;
    } else if (body.data && typeof body.data === 'object' && body.data.products) {
        products = Array.isArray(body.data.products) ? body.data.products : [];
    }

    // 2. Normalize Zuora-specific fields to the generic format expected by the UI
    return products.map(p => ({
        ...p,
        id: p.id || p.productId || p.SKU,
        name: p.name || p.Name,
        description: p.description || p.Description || '',
        isSubscribed: !!p.isSubscribed,
        subscribedCount: typeof p.subscribedCount === 'number' ? p.subscribedCount : 0,
        // Map 'ratePlans' (Zuora native) to 'productRatePlans' (UI expected)
        productRatePlans: (p.productRatePlans || p.ratePlans || []).map(rp => ({
            ...rp,
            id: rp.id || rp.productRatePlanId,
            name: rp.name || rp.Name,
            // Map 'ratePlanCharges' (Zuora native) to 'productRatePlanCharges' (UI expected)
            productRatePlanCharges: (rp.productRatePlanCharges || rp.ratePlanCharges || []).map(rpc => ({
                ...rpc,
                name: rpc.name || rpc.Name
            }))
        }))
    }));
};
