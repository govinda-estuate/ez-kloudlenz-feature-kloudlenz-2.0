export const maxioConfig = {
    clientId: 'maxio',
    displayName: 'Maxio',
    branding: {
        primaryColor: '#FF6B35',
        secondaryColor: '#2C3E50',
        logo: '/images/maxio-logo.png',
        sidebarBg: '#2C3E50',
        activeIndicator: '#FF6B35',
        inactiveText: '#B8C5D6',
        inactiveIcon: '#7A8A9E'
    },
    apiEndpoints: {
        // Backend team will provide Maxio-specific endpoints
        account: '/api/maxio/account',
        accountId: '/api/maxio/users/accountId',
        products: '/api/maxio/products',
        productRatePlan: '/api/maxio/productPlans',
        orders: '/api/maxio/subscriptions',
        userProfile: '/api/maxio/users/profile',
        files: null // Maxio doesn't support file management
    },
    features: {
        hasFileManagement: false,
        hasAdvancedReporting: false,
        hasCustomBilling: true
    },
    labels: {
        productLabel: 'Product Catalog',
        subscriptionLabel: 'Active Subscriptions',
        invoiceLabel: 'Billing History'
    }
};
