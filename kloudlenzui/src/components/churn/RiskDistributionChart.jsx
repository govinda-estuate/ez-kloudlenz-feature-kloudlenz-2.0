import React from 'react';
import './RiskDistributionChart.css';

/**
 * Risk Distribution Chart Component
 * Displays risk level distribution in a visual format
 */
const RiskDistributionChart = ({ distribution }) => {
  if (!distribution) return null;

  // Helper to safely format percentage
  const formatPercentage = (value) => (Number(value) || 0).toFixed(1);

  const riskLevels = [
    {
      level: 'Low',
      count: distribution.lowRisk || 0,
      percentage: Number(distribution.lowRiskPercentage) || 0,
      color: '#4CAF50',
      icon: '✓'
    },
    {
      level: 'Medium',
      count: distribution.mediumRisk || 0,
      percentage: Number(distribution.mediumRiskPercentage) || 0,
      color: '#ffc107',
      icon: '!'
    },
    {
      level: 'High',
      count: distribution.highRisk || 0,
      percentage: Number(distribution.highRiskPercentage) || 0,
      color: '#ff9800',
      icon: '!!'
    },
    {
      level: 'Critical',
      count: distribution.criticalRisk || 0,
      percentage: Number(distribution.criticalRiskPercentage) || 0,
      color: '#d32f2f',
      icon: '!!!'
    }
  ];

  const total = riskLevels.reduce((sum, level) => sum + level.count, 0);

  return (
    <div className="risk-distribution">
      {/* Progress Bar */}
      <div className="risk-progress-bar">
        {riskLevels.map((level) => (
          level.count > 0 && (
            <div
              key={level.level}
              className="risk-segment"
              style={{
                width: `${level.percentage}%`,
                backgroundColor: level.color
              }}
              title={`${level.level}: ${level.count} customers (${formatPercentage(level.percentage)}%)`}
            />
          )
        ))}
      </div>

      {/* Legend */}
      <div className="risk-legend">
        {riskLevels.map((level) => (
          <div key={level.level} className="risk-legend-item">
            <div className="legend-indicator" style={{ backgroundColor: level.color }}>
              {level.icon}
            </div>
            <div className="legend-content">
              <div className="legend-label">{level.level} Risk</div>
              <div className="legend-value">
                <span className="count">{level.count}</span>
                <span className="percentage">({formatPercentage(level.percentage)}%)</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Total */}
      <div className="risk-total">
        <strong>Total:</strong> {total} customers
      </div>
    </div>
  );
};

export default RiskDistributionChart;
