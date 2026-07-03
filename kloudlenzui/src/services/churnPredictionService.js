import axios from 'axios';
import { BASE_URL } from '../constant';

const CHURN_API_BASE = `${BASE_URL}api/churn`;

/**
 * Churn Prediction Service
 * Handles all API calls related to churn prediction and risk analysis.
 * Integrates with existing billing/subscription/payment APIs on the backend.
 */
const churnPredictionService = {
  /**
   * Get comprehensive dashboard data for all users.
   * @param {boolean} refresh - If true, re-analyzes all users (slower but fresher data)
   * @returns {Promise} Dashboard data with metrics, risk distribution, and at-risk customers
   */
  getDashboardData: async (refresh = false) => {
    try {
      const response = await axios.get(`${CHURN_API_BASE}/dashboard`, {
        params: { refresh }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },

  /**
   * Trigger full analysis of all users in the background.
   * This runs asynchronously and updates stored metrics.
   * @returns {Promise} Confirmation that analysis has started
   */
  triggerFullAnalysis: async () => {
    try {
      const response = await axios.post(`${CHURN_API_BASE}/analyze-all`);
      return response.data;
    } catch (error) {
      console.error('Error triggering full analysis:', error);
      throw error;
    }
  },

  /**
   * Analyze churn risk for a specific customer by email.
   * Fetches fresh data from billing APIs and runs analysis.
   * @param {string} email - Customer email address
   * @returns {Promise} Detailed churn risk analysis
   */
  getCustomerChurnRisk: async (email) => {
    try {
      const response = await axios.get(`${CHURN_API_BASE}/customer/${encodeURIComponent(email)}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching customer churn risk:', error);
      throw error;
    }
  },

  /**
   * Get stored churn risk for a customer (cached/previously analyzed).
   * Faster than live analysis but may not be up-to-date.
   * @param {string} email - Customer email address
   * @returns {Promise} Stored churn risk analysis
   */
  getStoredCustomerChurnRisk: async (email) => {
    try {
      const response = await axios.get(`${CHURN_API_BASE}/customer/${encodeURIComponent(email)}/stored`);
      return response.data;
    } catch (error) {
      console.error('Error fetching stored customer churn risk:', error);
      throw error;
    }
  },

  /**
   * Analyze churn risk with custom metrics (for testing or manual input).
   * @param {Object} metricsData - Customer churn metrics
   * @returns {Promise} Churn risk analysis based on provided metrics
   */
  analyzeWithCustomMetrics: async (metricsData) => {
    try {
      const response = await axios.post(`${CHURN_API_BASE}/analyze`, metricsData);
      return response.data;
    } catch (error) {
      console.error('Error analyzing churn risk with custom metrics:', error);
      throw error;
    }
  },

  /**
   * Get high-risk customers.
   * @param {number} limit - Maximum number of customers to return
   * @returns {Promise} List of high-risk customers
   */
  getHighRiskCustomers: async (limit = 20) => {
    try {
      const response = await axios.get(`${CHURN_API_BASE}/high-risk`, {
        params: { limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching high-risk customers:', error);
      throw error;
    }
  },

  /**
   * Health check for the churn prediction service.
   * @returns {Promise} Health status
   */
  healthCheck: async () => {
    try {
      const response = await axios.get(`${CHURN_API_BASE}/health`);
      return response.data;
    } catch (error) {
      console.error('Error checking health:', error);
      throw error;
    }
  }
};

export default churnPredictionService;
