import React from 'react';
import './ChurnIndicators.css';

/**
 * Churn Indicators Component
 * Displays top churn indicators with affected customer counts
 */
const ChurnIndicators = ({ indicators, onIndicatorClick }) => {
  if (!indicators || indicators.length === 0) {
    return <div className="no-indicators">No churn indicators available</div>;
  }

  const getCategoryIcon = (category) => {
    const icons = {
      'Billing': '💳',
      'Usage': '📊',
      'Engagement': '👥',
      'Support': '🎧',
      'default': '⚠️'
    };
    return icons[category] || icons.default;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Billing': '#ff5722',
      'Usage': '#ff9800',
      'Engagement': '#ffc107',
      'Support': '#2196F3',
      'default': '#9e9e9e'
    };
    return colors[category] || colors.default;
  };

  return (
    <div className="churn-indicators">
      {indicators.map((indicator, index) => (
        <div 
          key={index} 
          className="indicator-card"
          style={{ borderLeftColor: getCategoryColor(indicator.category) }}
        >
          <div className="indicator-header">
            <div className="indicator-icon">
              {getCategoryIcon(indicator.category)}
            </div>
            <div className="indicator-title">
              <h4>{indicator.indicator}</h4>
              <span className="indicator-category">{indicator.category}</span>
            </div>
          </div>
          
          <div className="indicator-stats">
            <div className="stat-item">
              <div className="stat-value">{indicator.affectedCustomers}</div>
              <div className="stat-label">Affected Customers</div>
            </div>
            
            <div className="stat-item">
              <div className="stat-value impact">
                {(Number(indicator.averageImpact) || 0).toFixed(1)}%
              </div>
              <div className="stat-label">Avg. Impact on Risk</div>
            </div>
          </div>
          
          <div className="indicator-progress">
            <div 
              className="progress-bar"
              style={{ 
                width: `${Math.min(Number(indicator.averageImpact) || 0, 100)}%`,
                backgroundColor: getCategoryColor(indicator.category)
              }}
            />
          </div>

          <div className="indicator-actions">
            <button
              className="view-details-btn"
              disabled={!onIndicatorClick || indicator.affectedCustomers === 0}
              onClick={() => onIndicatorClick && onIndicatorClick(indicator.indicator)}
            >
              View customers
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChurnIndicators;
