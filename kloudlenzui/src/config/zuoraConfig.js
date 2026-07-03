export const zuoraConfig = {
    clientId: 'zuora',
    displayName: 'Zuora',
    branding: {
        primaryColor: '#00d2ff',
        secondaryColor: '#273646ff',
        logo: '/images/logo-final@2x.png',
        sidebarBg: '#273646ff',
        activeIndicator: '#00d2ff',
        inactiveText: '#a8b5c7',
        inactiveIcon: '#6c7a8a'
    },
    apiEndpoints: {
        account: '/api/account',
        accountId: '/users/getAccountId',
        products: '/api/products',
        productRatePlan: '/api/productRatePlan',
        orders: '/productOrders/createNewOrder',
        userProfile: '/users/updateUserProfileInZuora',
        files: '/files'
    },
    features: {
        hasFileManagement: true,
        hasAdvancedReporting: true,
        hasCustomBilling: true
    },
    labels: {
        productLabel: 'Products',
        subscriptionLabel: 'Current Plan',
        invoiceLabel: 'Invoice History'
    }
};
