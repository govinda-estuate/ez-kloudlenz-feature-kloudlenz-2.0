import React from 'react';
import './ChurnMetricsOverview.css';

/**
 * Overview metrics cards component
 * Displays key churn metrics in card format
 */
const ChurnMetricsOverview = ({ metrics }) => {
  if (!metrics) return null;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value || 0);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value || 0);
  };

  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(2)}%`;
  };

  const metricsData = [
    {
      title: 'Total Customers',
      value: formatNumber(metrics.totalCustomers),
      icon: '👥',
      color: '#2196F3'
    },
    {
      title: 'Customers at Risk',
      value: formatNumber(metrics.customersAtRisk),
      subtitle: metrics.totalCustomers > 0 ? `${((metrics.customersAtRisk / metrics.totalCustomers) * 100).toFixed(1)}% of total` : '0% of total',
      icon: '⚠️',
      color: '#ff9800',
      critical: metrics.customersAtRisk > metrics.totalCustomers * 0.2
    },
    {
      title: 'Average Risk Score',
      value: (metrics.averageRiskScore || 0).toFixed(2),
      subtitle: getRiskLabel(metrics.averageRiskScore || 0),
      icon: '📊',
      color: getRiskColor(metrics.averageRiskScore || 0)
    },
    {
      title: 'Churn Rate',
      value: formatPercentage(metrics.churnRate || 0),
      subtitle: 'Overall churn rate',
      icon: '📉',
      color: (metrics.churnRate || 0) > 10 ? '#d32f2f' : '#4CAF50'
    },
    {
      title: 'Revenue at Risk',
      value: formatCurrency(metrics.estimatedRevenueAtRisk || 0),
      subtitle: 'Estimated monthly',
      icon: '💰',
      color: '#d32f2f',
      critical: true
    },
    {
      title: 'Customers Saved',
      value: formatNumber(metrics.customersSavedThisMonth || 0),
      subtitle: 'This month',
      icon: '✅',
      color: '#4CAF50'
    }
  ];

  return (
    <div className="metrics-overview">
      {metricsData.map((metric, index) => (
        <div 
          key={index} 
          className={`metric-card ${metric.critical ? 'critical' : ''}`}
          style={{ borderLeftColor: metric.color }}
        >
          <div className="metric-icon">{metric.icon}</div>
          <div className="metric-content">
            <h3 className="metric-title">{metric.title}</h3>
            <div className="metric-value" style={{ color: metric.color }}>
              {metric.value}
            </div>
            {metric.subtitle && (
              <div className="metric-subtitle">{metric.subtitle}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const getRiskLabel = (score) => {
  if (score <= 30) return 'Low Risk';
  if (score <= 60) return 'Medium Risk';
  if (score <= 80) return 'High Risk';
  return 'Critical Risk';
};

const getRiskColor = (score) => {
  if (score <= 30) return '#4CAF50';
  if (score <= 60) return '#ffc107';
  if (score <= 80) return '#ff9800';
  return '#d32f2f';
};

export default ChurnMetricsOverview;
