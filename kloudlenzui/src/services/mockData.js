/**
 * Mock Data Service
 * Provides mock data for testing multi-client support
 * Can be toggled on/off via environment variable or config
 */

export const mockData = {
    // Mock user client availability
    userClients: {
        'test@zuora.com': {
            availableClients: ['zuora'],
            accounts: {
                zuora: {
                    accountId: 'A00001234',
                    accountNumber: 'ACC-ZUORA-123'
                }
            }
        },
        'test@maxio.com': {
            availableClients: ['maxio'],
            accounts: {
                maxio: {
                    accountId: '567890',
                    customerId: 'CUST-MAXIO-456'
                }
            }
        },
        'test@both.com': {
            availableClients: ['zuora', 'maxio'],
            accounts: {
                zuora: {
                    accountId: 'A00005678',
                    accountNumber: 'ACC-ZUORA-567'
                },
                maxio: {
                    accountId: '123456',
                    customerId: 'CUST-MAXIO-123'
                }
            }
        }
    },

    // Mock Zuora account data
    zuoraAccount: {
        basicInfo: {
            name: 'Acme Corporation',
            accountNumber: 'ACC-ZUORA-123',
            status: 'Active'
        },
        billingAndPayment: {
            autoPay: true,
            currency: 'USD',
            paymentTerm: 'Net 30',
            billCycleDay: 1
        },
        billToContact: {
            firstName: 'John',
            lastName: 'Doe',
            workEmail: 'john.doe@acme.com',
            personalEmail: 'john.doe@acme.com',
            address1: '123 Main Street',
            address2: 'Suite 100',
            city: 'San Francisco',
            state: 'CA',
            zipCode: '94105',
            country: 'United States'
        },
        soldToContact: {
            firstName: 'John',
            lastName: 'Doe',
            workEmail: 'john.doe@acme.com',
            personalEmail: 'john.doe@acme.com',
            address1: '123 Main Street',
            address2: 'Suite 100',
            city: 'San Francisco',
            state: 'CA',
            zipCode: '94105',
            country: 'United States'
        },
        metrics: {
            balance: '1250.00',
            currency: 'USD'
        }
    },

    // Mock Maxio account data (different structure, will be normalized by adapter)
    maxioAccount: {
        id: 123456,
        organization: 'Beta Industries',
        company_name: 'Beta Industries Inc.',
        first_name: 'Jane',
        last_name: 'Smith',
        email: 'jane.smith@beta.com',
        state: 'active',
        auto_pay_enabled: false,
        currency: 'USD',
        payment_terms: 'Net 15',
        billing_day: 15,
        address: {
            street: '456 Oak Avenue',
            line2: 'Floor 5',
            city: 'Austin',
            state: 'TX',
            zip: '78701',
            country: 'US'
        },
        billing_address: {
            line1: '456 Oak Avenue',
            line2: 'Floor 5',
            city: 'Austin',
            state: 'TX',
            postal_code: '78701',
            country: 'US'
        },
        balance_in_cents: 275000 // $2,750.00
    },

    // Mock Zuora products
    zuoraProducts: [
        {
            id: 'prod-zuora-1',
            name: 'Basic Plan',
            description: 'Perfect for small teams',
            productRatePlans: [
                {
                    id: 'plan-zuora-1',
                    name: 'Basic Monthly',
                    description: 'Billed monthly',
                    productRatePlanCharges: [{
                        pricing: [{ price: '29.99', currency: 'USD' }]
                    }]
                }
            ]
        },
        {
            id: 'prod-zuora-2',
            name: 'Pro Plan',
            description: 'For growing businesses',
            productRatePlans: [
                {
                    id: 'plan-zuora-2',
                    name: 'Pro Monthly',
                    description: 'Billed monthly',
                    productRatePlanCharges: [{
                        pricing: [{ price: '99.99', currency: 'USD' }]
                    }]
                }
            ]
        }
    ],

    // Mock Maxio products (different structure)
    maxioProducts: [
        {
            id: 1001,
            product_id: 1001,
            name: 'Starter Package',
            description: 'Great for individuals',
            product_price_points: [
                {
                    id: 2001,
                    name: 'Starter Monthly',
                    description: 'Monthly billing',
                    price_in_cents: 1999, // $19.99
                    currency: 'USD'
                }
            ]
        },
        {
            id: 1002,
            product_id: 1002,
            name: 'Business Package',
            description: 'Ideal for teams',
            product_price_points: [
                {
                    id: 2002,
                    name: 'Business Monthly',
                    description: 'Monthly billing',
                    price_in_cents: 7999, // $79.99
                    currency: 'USD'
                }
            ]
        }
    ]
};

/**
 * Mock API service
 * Simulates backend responses for testing
 */
export const mockApiService = {
    /**
     * Get user's available clients
     */
    async getUserClients(userEmail) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));

        const userData = mockData.userClients[userEmail] || mockData.userClients['test@both.com'];
        return {
            data: userData
        };
    },

    /**
     * Get account data
     */
    async getAccount(clientId, accountId) {
        await new Promise(resolve => setTimeout(resolve, 500));

        return {
            data: clientId === 'zuora' ? mockData.zuoraAccount : mockData.maxioAccount
        };
    },

    /**
     * Get products
     */
    async getProducts(clientId) {
        await new Promise(resolve => setTimeout(resolve, 400));

        return {
            data: clientId === 'zuora' ? mockData.zuoraProducts : mockData.maxioProducts
        };
    }
};

export default mockData;
