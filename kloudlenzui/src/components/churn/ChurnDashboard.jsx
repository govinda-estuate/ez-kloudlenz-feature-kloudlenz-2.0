import React, { useState, useEffect } from 'react';
import { Box, Container, Fade, Button, CircularProgress, Snackbar, Alert } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SyncIcon from '@mui/icons-material/Sync';
import churnPredictionService from '../../services/churnPredictionService';
import Sidebar from '../reusablecomponents/sidebar';
import './ChurnDashboard.css';
import './CustomerDetailModal.css';
import ChurnMetricsOverview from './ChurnMetricsOverview';
import RiskDistributionChart from './RiskDistributionChart';
import AtRiskCustomersList from './AtRiskCustomersList';
import ChurnIndicators from './ChurnIndicators';
import PredictionAccuracy from './PredictionAccuracy';

/**
 * Main Churn Dashboard Component
 * Displays comprehensive churn analytics and at-risk customers.
 * Integrates with existing billing/subscription/payment APIs via backend.
 * @param {boolean} hideSidebar - If true, renders without sidebar (for admin context)
 */
const ChurnDashboard = ({ hideSidebar = false }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
  const [indicatorModal, setIndicatorModal] = useState({ open: false, title: '', customers: [] });

  useEffect(() => {
    // Load fresh data on initial mount to ensure all users are analyzed
    loadDashboardData(true);
  }, []);

  const normalizeIndicatorName = (name) => {
    if (!name) return 'unknown';
    const n = name.toLowerCase();
    if (n.includes('payment')) return 'payment issues';
    if (n.includes('usage')) return 'usage decline';
    if (n.includes('engagement')) return 'low engagement';
    if (n.includes('subscription')) return 'subscription issues';
    if (n.includes('support')) return 'support issues';
    return n;
  };

  // Transform backend response to match component expectations
  const transformDashboardData = (data) => {
    if (!data) return null;

    // Transform customers at risk to include expected fields
    const transformCustomer = (customer) => ({
      customerEmail: customer.customerEmail || '',
      customerId: customer.customerId || '',
      subscriptionId: customer.subscriptionId || '',
      riskScore: Number(customer.riskScore) || 0,
      riskLevel: customer.riskLevel || 'LOW',
      primaryRiskFactor: customer.primaryRiskFactor || '',
      topRiskFactors: customer.recommendations || [customer.primaryRiskFactor].filter(Boolean),
      monthlyRevenue: Number(customer.monthlyRevenue) || 0,
      daysUntilRenewal: customer.daysUntilRenewal,
      lastAnalyzed: customer.lastAnalyzed || null
    });

    // Transform churn indicators to match component expectations
    const transformIndicator = (indicator) => ({
      indicator: indicator.name || '',
      category: getCategoryFromName(indicator.name),
      affectedCustomers: indicator.affectedCustomers || 0,
      averageImpact: Number(indicator.value) || 0,
      trend: indicator.trend || 'stable',
      impactLevel: indicator.impactLevel || 'low',
      description: indicator.description || '',
      customers: indicator.customers || []
    });

    // Helper to derive category from indicator name
    const getCategoryFromName = (name) => {
      if (!name) return 'default';
      const lowerName = name.toLowerCase();
      if (lowerName.includes('payment') || lowerName.includes('billing')) return 'Billing';
      if (lowerName.includes('usage') || lowerName.includes('decline')) return 'Usage';
      if (lowerName.includes('engagement') || lowerName.includes('login')) return 'Engagement';
      if (lowerName.includes('support') || lowerName.includes('ticket')) return 'Support';
      return 'default';
    };

    const customersAtRisk = (data.customersAtRisk || []).map(transformCustomer);

    const customersByIndicator = customersAtRisk.reduce((acc, customer) => {
      const key = normalizeIndicatorName(customer.primaryRiskFactor);
      if (!acc[key]) acc[key] = [];
      acc[key].push(customer);
      return acc;
    }, {});
    
    return {
      overallMetrics: {
        totalCustomers: data.totalCustomersAnalyzed || 0,
        customersAtRisk: data.overallMetrics?.customersAtHighRisk || 0,
        averageRiskScore: Number(data.overallMetrics?.averageChurnRiskScore) || 0,
        churnRate: Number(data.overallMetrics?.predictedChurnRate) || 0,
        estimatedRevenueAtRisk: Number(data.overallMetrics?.totalRevenueAtRisk) || 0,
        customersChurnedThisMonth: 0,
        customersSavedThisMonth: 0
      },
      riskDistribution: {
        lowRisk: data.riskDistribution?.lowRiskCount || 0,
        mediumRisk: data.riskDistribution?.mediumRiskCount || 0,
        highRisk: data.riskDistribution?.highRiskCount || 0,
        criticalRisk: data.riskDistribution?.criticalRiskCount || 0,
        lowRiskPercentage: Number(data.riskDistribution?.lowRiskPercentage) || 0,
        mediumRiskPercentage: Number(data.riskDistribution?.mediumRiskPercentage) || 0,
        highRiskPercentage: Number(data.riskDistribution?.highRiskPercentage) || 0,
        criticalRiskPercentage: Number(data.riskDistribution?.criticalRiskPercentage) || 0
      },
      topChurnIndicators: (data.churnIndicators || []).map(transformIndicator),
      customersAtRisk,
      customersByIndicator,
      predictionAccuracy: {
        overallAccuracy: Number(data.predictionAccuracy?.overallAccuracy) || 0,
        totalPredictions: Number(data.predictionAccuracy?.totalPredictions) || data.totalCustomersAnalyzed || 0,
        correctPredictions: Number(data.predictionAccuracy?.correctPredictions) || 0,
        falsePositives: Number(data.predictionAccuracy?.falsePositives) || 0,
        falseNegatives: Number(data.predictionAccuracy?.falseNegatives) || 0,
        accuracyRate: Number(data.predictionAccuracy?.overallAccuracy) || 0,
        precision: Number(data.predictionAccuracy?.precision) || 0,
        recall: Number(data.predictionAccuracy?.recall) || 0
      },
      // Filter customers by risk level
      highRiskCustomers: customersAtRisk.filter(c => c.riskLevel === 'HIGH'),
      criticalRiskCustomers: customersAtRisk.filter(c => c.riskLevel === 'CRITICAL'),
      lastUpdated: data.lastUpdated || new Date().toISOString()
    };
  };

  // Placeholder data for when backend is unavailable
  const getPlaceholderDashboardData = () => ({
    overallMetrics: {
      totalCustomers: 0,
      customersAtRisk: 0,
      averageRiskScore: 0,
      churnRate: 0,
      estimatedRevenueAtRisk: 0,
      customersChurnedThisMonth: 0,
      customersSavedThisMonth: 0
    },
    riskDistribution: {
      lowRisk: 0,
      mediumRisk: 0,
      highRisk: 0,
      criticalRisk: 0,
      lowRiskPercentage: 0,
      mediumRiskPercentage: 0,
      highRiskPercentage: 0,
      criticalRiskPercentage: 0
    },
    topChurnIndicators: [],
    customersAtRisk: [],
    customersByIndicator: {},
    predictionAccuracy: {
      overallAccuracy: 0,
      totalPredictions: 0,
      accuratePredictions: 0,
      correctPredictions: 0,
      falsePositives: 0,
      falseNegatives: 0,
      accuracyRate: 0,
      precision: 0,
      recall: 0
    },
    highRiskCustomers: [],
    criticalRiskCustomers: [],
    lastUpdated: new Date().toISOString()
  });

  const loadDashboardData = async (refresh = false) => {
    try {
      setLoading(!dashboardData); // Only show full loading on initial load
      setError(null);
      const response = await churnPredictionService.getDashboardData(refresh);
      
      if (response.success) {
        const transformedData = transformDashboardData(response.data);
        setDashboardData(transformedData);
      } else {
        setError(response.message || 'Failed to load dashboard data');
      }
    } catch (err) {
      // Use placeholder data when backend is unavailable
      console.warn('Backend unavailable, using placeholder data:', err.message);
      setDashboardData(getPlaceholderDashboardData());
      setSnackbar({
        open: true,
        message: 'Backend unavailable. Showing placeholder data.',
        severity: 'warning'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData(true); // Re-analyze all users
    setRefreshing(false);
  };

  const handleFullAnalysis = async () => {
    setAnalyzing(true);
    try {
      const response = await churnPredictionService.triggerFullAnalysis();
      if (response.success) {
        setSnackbar({
          open: true,
          message: 'Full analysis started! Dashboard will update in a few minutes.',
          severity: 'success'
        });
        // Poll for updates after a delay
        setTimeout(() => loadDashboardData(false), 5000);
      } else {
        setSnackbar({
          open: true,
          message: response.message || 'Failed to start analysis',
          severity: 'error'
        });
      }
    } catch (err) {
      setSnackbar({
        open: true,
        message: 'Failed to trigger analysis: ' + err.message,
        severity: 'error'
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const openIndicatorCustomers = (indicatorName) => {
      // Prefer backend-provided indicator customers if present
      const indicator = dashboardData?.topChurnIndicators?.find(i => (i.indicator || '').toLowerCase() === (indicatorName || '').toLowerCase());
      const customersFromIndicator = indicator?.customers || [];

      const key = normalizeIndicatorName(indicatorName);
      const primaryMatches = dashboardData?.customersByIndicator?.[key] || [];

      // Fallback: try loose matching on primaryRiskFactor / topRiskFactors when counts exist but map is empty
      let customers = customersFromIndicator.length ? customersFromIndicator : primaryMatches;
      if ((!customers || customers.length === 0) && dashboardData?.customersAtRisk) {
        const lower = indicatorName.toLowerCase();
        customers = dashboardData.customersAtRisk.filter((c) => {
          const primary = (c.primaryRiskFactor || '').toLowerCase();
          const hasPrimary = primary.includes(lower) || primary.includes(key);
          const hasTop = Array.isArray(c.topRiskFactors) && c.topRiskFactors.some((t) => (t || '').toLowerCase().includes(lower));
          return hasPrimary || hasTop;
        });
      }

      setIndicatorModal({ open: true, title: indicatorName, customers: customers || [] });
  };

  const closeIndicatorModal = () => {
    setIndicatorModal({ open: false, title: '', customers: [] });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--bg-midnight)' }}>
        {!hideSidebar && <Sidebar />}
        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 } }}>
          <div className="churn-dashboard-loading">
            <div className="loader"></div>
            <p>Loading churn analytics...</p>
          </div>
        </Box>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--bg-midnight)' }}>
        {!hideSidebar && <Sidebar />}
        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 } }}>
          <div className="churn-dashboard-error">
            <h2>Backend Unavailable</h2>
            <p>{error}</p>
            <p style={{ marginTop: '1rem', opacity: 0.7 }}>
              The churn prediction backend is currently not running. Start the backend service to see live data.
            </p>
            <button onClick={loadDashboardData} className="retry-button">
              Retry Connection
            </button>
          </div>
        </Box>
      </Box>
    );
  }

  if (!dashboardData) {
    return (
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--bg-midnight)' }}>
        {!hideSidebar && <Sidebar />}
        <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 } }}>
          <div className="churn-dashboard-empty">
            <h2>No Data Available</h2>
            <p>Initialize customer analysis to populate the churn dashboard</p>
          </div>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--bg-midnight)' }}>
      {!hideSidebar && <Sidebar />}
      
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: '100%', overflow: 'hidden' }}>
        <Container maxWidth="lg" sx={{ mx: 'auto', p: 0 }}>
          <Fade in timeout={800}>
            <Box>
              <div className="churn-dashboard">
      <div className="dashboard-header">
        <h1>Churn Prediction Dashboard</h1>
        <div className="dashboard-actions">
          <Button
            variant="contained"
            color="primary"
            startIcon={analyzing ? <CircularProgress size={16} color="inherit" /> : <SyncIcon />}
            onClick={handleFullAnalysis}
            disabled={analyzing || refreshing}
            sx={{ mr: 1 }}
          >
            {analyzing ? 'Analyzing...' : 'Analyze All Users'}
          </Button>
          <Button
            variant="outlined"
            startIcon={refreshing ? <CircularProgress size={16} /> : <RefreshIcon />}
            onClick={handleRefresh}
            disabled={refreshing || analyzing}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          <span className="last-updated" style={{ marginLeft: '1rem' }}>
            Last Updated: {new Date(dashboardData.lastUpdated).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Overview Metrics */}
      <ChurnMetricsOverview metrics={dashboardData.overallMetrics} />

      <div className="dashboard-grid">
        {/* Risk Distribution */}
        <div className="dashboard-card">
          <h2>Risk Distribution</h2>
          <RiskDistributionChart distribution={dashboardData.riskDistribution} />
        </div>

        {/* Prediction Accuracy */}
        <div className="dashboard-card">
          <h2>Prediction Accuracy</h2>
          <PredictionAccuracy accuracy={dashboardData.predictionAccuracy} />
        </div>
      </div>

      {/* Top Churn Indicators */}
      <div className="dashboard-card">
        <h2>Top Churn Indicators</h2>
        <ChurnIndicators 
          indicators={dashboardData.topChurnIndicators}
          onIndicatorClick={openIndicatorCustomers}
        />
      </div>

      {/* Critical Risk Customers */}
      {dashboardData.criticalRiskCustomers && dashboardData.criticalRiskCustomers.length > 0 && (
        <div className="dashboard-card critical-customers">
          <h2>
            <span className="risk-badge critical">CRITICAL</span>
            Critical Risk Customers
          </h2>
          <AtRiskCustomersList 
            customers={dashboardData.criticalRiskCustomers}
            riskLevel="CRITICAL"
          />
        </div>
      )}

      {/* High Risk Customers */}
      {dashboardData.highRiskCustomers && dashboardData.highRiskCustomers.length > 0 && (
        <div className="dashboard-card high-risk-customers">
          <h2>
            <span className="risk-badge high">HIGH</span>
            High Risk Customers
          </h2>
          <AtRiskCustomersList 
            customers={dashboardData.highRiskCustomers}
            riskLevel="HIGH"
          />
        </div>
      )}
            </div>
          </Box>
        </Fade>
      </Container>
    </Box>
    
    {/* Indicator drilldown modal */}
    {indicatorModal.open && (
      <div className="modal-overlay" onClick={closeIndicatorModal}>
        <div 
          className="modal-content" 
          style={{ maxWidth: '900px', width: '90%' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-header">
            <h2>{indicatorModal.title} - Customers</h2>
            <button className="close-button" onClick={closeIndicatorModal}>×</button>
          </div>

          <div className="modal-body">
            {indicatorModal.customers.length === 0 ? (
              <p>No customers found for this indicator.</p>
            ) : (
              <div className="at-risk-customers-list">
                <table className="customers-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Risk Level</th>
                      <th>Risk Score</th>
                      <th>Primary Factor</th>
                      <th>Monthly Revenue</th>
                      <th>Days to Renewal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {indicatorModal.customers.map((customer, idx) => (
                      <tr key={idx} className={`risk-level-${(customer.riskLevel || 'low').toLowerCase()}`}>
                        <td>
                          <div className="customer-info">
                            <strong>{customer.customerEmail}</strong>
                            {customer.subscriptionId && (
                              <small>Sub: {customer.subscriptionId}</small>
                            )}
                          </div>
                        </td>
                        <td>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 8px',
                              borderRadius: '12px',
                              backgroundColor: {
                                low: '#4CAF50',
                                medium: '#ffc107',
                                high: '#ff9800',
                                critical: '#d32f2f'
                              }[(customer.riskLevel || 'LOW').toLowerCase()] || '#9e9e9e',
                              color: '#fff',
                              fontWeight: 700,
                              fontSize: '0.8rem'
                            }}
                          >
                            {customer.riskLevel || 'LOW'}
                          </span>
                        </td>
                        <td>{(Number(customer.riskScore) || 0).toFixed(2)}</td>
                        <td>{customer.primaryRiskFactor || '-'}</td>
                        <td>{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(customer.monthlyRevenue || 0)}</td>
                        <td>{customer.daysUntilRenewal != null ? `${customer.daysUntilRenewal} days` : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button className="button-primary" onClick={closeIndicatorModal}>Close</button>
          </div>
        </div>
      </div>
    )}
    
    {/* Notification Snackbar */}
    <Snackbar 
      open={snackbar.open} 
      autoHideDuration={6000} 
      onClose={handleCloseSnackbar}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
    >
      <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
        {snackbar.message}
      </Alert>
    </Snackbar>
  </Box>
  );
};

export default ChurnDashboard;
