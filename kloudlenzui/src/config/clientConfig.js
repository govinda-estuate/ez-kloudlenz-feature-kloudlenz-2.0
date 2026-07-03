import { zuoraConfig } from './zuoraConfig';
import { maxioConfig } from './maxioConfig';

const clientConfigs = {
    zuora: zuoraConfig,
    maxio: maxioConfig
};

/**
 * Get configuration for a specific client
 * @param {string} clientId - 'zuora' or 'maxio'
 * @returns {object} Client configuration object
 */
export const getClientConfig = (clientId) => {
    const config = clientConfigs[clientId];
    if (!config) {
        console.warn(`Unknown client: ${clientId}, defaulting to Zuora`);
        return zuoraConfig;
    }
    return config;
};

/**
 * Get all available client IDs
 * @returns {string[]} Array of client IDs
 */
export const getAvailableClients = () => {
    return Object.keys(clientConfigs);
};

export default {
    getClientConfig,
    getAvailableClients
};
