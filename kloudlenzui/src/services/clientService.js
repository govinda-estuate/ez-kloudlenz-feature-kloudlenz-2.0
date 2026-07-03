import { client } from '../actions/index';
import { getClientConfig } from '../config/clientConfig';
import { zuoraAdapter } from './adapters/zuoraAdapter';
import { maxioAdapter } from './adapters/maxioAdapter';
import { mockApiService } from './mockData';

// Toggle for mock data mode
// Set to true to use mock data, false to use real API
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true' || true; // Default to true for testing

/**
 * Get the appropriate adapter for the active client
 * @param {string} clientId - 'zuora' or 'maxio'
 * @returns {object} Client adapter
 */
const getAdapter = (clientId) => {
    return clientId === 'zuora' ? zuoraAdapter : maxioAdapter;
};

/**
 * Client Service
 * Provides a unified API interface for both Zuora and Maxio
 * Handles client-specific endpoint routing and data transformation
 */
export const clientService = {
    /**
     * Get account ID for a user
     * @param {string} clientId - Active client ID
     * @param {string} userEmail - User email
     * @returns {Promise<string>} Account ID
     */
    async getAccountId(clientId, userEmail) {
        if (USE_MOCK_DATA) {
            console.log('[MOCK MODE] Getting account ID for:', userEmail);
            // Mock: return hardcoded account ID
            return clientId === 'zuora' ? 'A00001234' : '567890';
        }

        const config = getClientConfig(clientId);
        const response = await client.post(config.apiEndpoints.accountId, { userEmail });
        return response.data;
    },

    /**
     * Get account details
     * @param {string} clientId - Active client ID
     * @param {string} accountId - Account ID
     * @returns {Promise<object>} Normalized account data
     */
    async getAccount(clientId, accountId) {
        if (USE_MOCK_DATA) {
            console.log('[MOCK MODE] Getting account for client:', clientId);
            const response = await mockApiService.getAccount(clientId, accountId);
            const adapter = getAdapter(clientId);
            return adapter.normalizeAccount(response.data);
        }

        const config = getClientConfig(clientId);
        const adapter = getAdapter(clientId);
        const response = await client.get(`${config.apiEndpoints.account}/${accountId}`);
        return adapter.normalizeAccount(response.data);
    },

    /**
     * Get products/rate plans
     * @param {string} clientId - Active client ID
     * @returns {Promise<array>} Normalized products data
     */
    async getProducts(clientId) {
        if (USE_MOCK_DATA) {
            console.log('[MOCK MODE] Getting products for client:', clientId);
            const response = await mockApiService.getProducts(clientId);
            const adapter = getAdapter(clientId);
            return adapter.normalizeProducts(response.data);
        }

        const config = getClientConfig(clientId);
        const adapter = getAdapter(clientId);
        const response = await client.get(config.apiEndpoints.products);
        return adapter.normalizeProducts(response.data);
    },

    /**
     * Get product rate plan details
     * @param {string} clientId - Active client ID
     * @param {string} productRatePlanId - Product rate plan ID
     * @returns {Promise<object>} Normalized rate plan data
     */
    async getProductRatePlan(clientId, productRatePlanId) {
        const config = getClientConfig(clientId);
        const adapter = getAdapter(clientId);

        const response = await client.get(`${config.apiEndpoints.productRatePlan}/${productRatePlanId}`);
        return adapter.normalizeProductRatePlan(response.data);
    },

    /**
     * Create a new order/subscription
     * @param {string} clientId - Active client ID
     * @param {object} orderData - Order data { accountNumber, productId, quantity }
     * @returns {Promise<object>} Normalized order response
     */
    async createOrder(clientId, orderData) {
        const config = getClientConfig(clientId);
        const adapter = getAdapter(clientId);

        const transformedData = adapter.transformOrderRequest(orderData);
        const response = await client.post(config.apiEndpoints.orders, transformedData);
        return adapter.normalizeOrderResponse(response.data);
    },

    /**
     * Update user profile
     * @param {string} clientId - Active client ID
     * @param {object} profileData - User profile data
     * @returns {Promise<object>} Response data
     */
    async updateUserProfile(clientId, profileData) {
        const config = getClientConfig(clientId);
        const response = await client.put(config.apiEndpoints.userProfile, profileData);
        return response.data;
    },

    /**
     * Get transaction/invoice history
     * @param {string} clientId - Active client ID
     * @param {string} accountId - Account ID
     * @returns {Promise<array>} Normalized transactions data
     */
    async getTransactions(clientId, accountId) {
        const config = getClientConfig(clientId);
        const adapter = getAdapter(clientId);

        // Endpoint may vary - adjust based on backend implementation
        const endpoint = `${config.apiEndpoints.account}/${accountId}/transactions`;
        const response = await client.get(endpoint);
        return adapter.normalizeTransactions(response.data);
    },

    /**
     * Check if a feature is supported for the active client
     * @param {string} clientId - Active client ID
     * @param {string} featureName - Feature name
     * @returns {boolean} Whether feature is supported
     */
    isFeatureSupported(clientId, featureName) {
        const config = getClientConfig(clientId);
        return config.features[featureName] || false;
    }
};

export default clientService;
