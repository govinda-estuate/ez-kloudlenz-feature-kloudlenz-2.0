import React, { useState, useEffect } from 'react';
import churnPredictionService from '../../services/churnPredictionService';
import './CustomerDetailModal.css';

/**
 * Customer Detail Modal Component
 * Shows detailed churn risk analysis for a specific customer
 */
const CustomerDetailModal = ({ customer, onClose }) => {
  const [detailedAnalysis, setDetailedAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDetailedAnalysis();
  }, [customer]);

  const loadDetailedAnalysis = async () => {
    try {
      setLoading(true);
      const response = await churnPredictionService.getCustomerChurnRisk(customer.customerEmail);
      if (response.success) {
        setDetailedAnalysis(response.data);
      }
    } catch (error) {
      console.error('Error loading detailed analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskLevelColor = (level) => {
    const colors = {
      'LOW': '#4CAF50',
      'MEDIUM': '#ffc107',
      'HIGH': '#ff9800',
      'CRITICAL': '#d32f2f'
    };
    return colors[level] || '#9e9e9e';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Customer Churn Risk Analysis</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {loading ? (
            <div className="modal-loading">
              <div className="loader"></div>
              <p>Loading detailed analysis...</p>
            </div>
          ) : detailedAnalysis ? (
            <>
              {/* Customer Info */}
              <div className="customer-summary">
                <div className="summary-item">
                  <strong>Customer:</strong> {detailedAnalysis.customerEmail}
                </div>
                <div className="summary-item">
                  <strong>Risk Score:</strong> 
                  <span 
                    className="risk-score-large"
                    style={{ color: getRiskLevelColor(detailedAnalysis.riskLevel) }}
                  >
                    {(Number(detailedAnalysis.churnRiskScore) || 0).toFixed(2)}
                  </span>
                </div>
                <div className="summary-item">
                  <strong>Risk Level:</strong>
                  <span 
                    className="risk-badge-large"
                    style={{ backgroundColor: getRiskLevelColor(detailedAnalysis.riskLevel) }}
                  >
                    {detailedAnalysis.riskLevel}
                  </span>
                </div>
              </div>

              <p className="risk-description">{detailedAnalysis.riskLevelDescription}</p>

              {/* Risk Factors */}
              {detailedAnalysis.riskFactors && (
                <div className="risk-factors-section">
                  <h3>Risk Factors Breakdown</h3>
                  
                  <div className="risk-factor-card">
                    <h4>💳 Payment Risk</h4>
                    <div className="factor-details">
                      <div className="factor-item">
                        <span>Status:</span>
                        <strong>{detailedAnalysis.riskFactors.paymentRisk.status}</strong>
                      </div>
                      <div className="factor-item">
                        <span>Consecutive Failures:</span>
                        <strong>{detailedAnalysis.riskFactors.paymentRisk.consecutiveFailures}</strong>
                      </div>
                      <div className="factor-item">
                        <span>Risk Contribution:</span>
                        <strong>{(Number(detailedAnalysis.riskFactors.paymentRisk?.riskContribution) || 0).toFixed(2)}%</strong>
                      </div>
                      <p className="factor-description">
                        {detailedAnalysis.riskFactors.paymentRisk.description}
                      </p>
                    </div>
                  </div>

                  <div className="risk-factor-card">
                    <h4>📊 Usage Risk</h4>
                    <div className="factor-details">
                      <div className="factor-item">
                        <span>Decline:</span>
                        <strong>{(Number(detailedAnalysis.riskFactors.usageRisk?.declinePercentage) || 0).toFixed(2)}%</strong>
                      </div>
                      <div className="factor-item">
                        <span>Trend:</span>
                        <strong>{detailedAnalysis.riskFactors.usageRisk.trend}</strong>
                      </div>
                      <div className="factor-item">
                        <span>Risk Contribution:</span>
                        <strong>{(Number(detailedAnalysis.riskFactors.usageRisk?.riskContribution) || 0).toFixed(2)}%</strong>
                      </div>
                      <p className="factor-description">
                        {detailedAnalysis.riskFactors.usageRisk.description}
                      </p>
                    </div>
                  </div>

                  <div className="risk-factor-card">
                    <h4>👥 Engagement Risk</h4>
                    <div className="factor-details">
                      <div className="factor-item">
                        <span>Days Since Last Login:</span>
                        <strong>{detailedAnalysis.riskFactors.engagementRisk.daysSinceLastLogin}</strong>
                      </div>
                      <div className="factor-item">
                        <span>Logins (30d):</span>
                        <strong>{detailedAnalysis.riskFactors.engagementRisk.loginCountLast30Days}</strong>
                      </div>
                      <div className="factor-item">
                        <span>Feature Adoption:</span>
                        <strong>{(Number(detailedAnalysis.riskFactors.engagementRisk?.featureAdoptionScore) || 0).toFixed(2)}%</strong>
                      </div>
                      <p className="factor-description">
                        {detailedAnalysis.riskFactors.engagementRisk.description}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Key Indicators */}
              {detailedAnalysis.keyIndicators && detailedAnalysis.keyIndicators.length > 0 && (
                <div className="indicators-section">
                  <h3>⚠️ Key Warning Indicators</h3>
                  <ul className="indicators-list">
                    {detailedAnalysis.keyIndicators.map((indicator, index) => (
                      <li key={index} className="indicator-item">{indicator}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Actions */}
              {detailedAnalysis.recommendedActions && detailedAnalysis.recommendedActions.length > 0 && (
                <div className="actions-section">
                  <h3>✅ Recommended Actions</h3>
                  <ul className="actions-list">
                    {detailedAnalysis.recommendedActions.map((action, index) => (
                      <li key={index} className="action-item">{action}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Positive Signals */}
              {detailedAnalysis.positiveSignals && detailedAnalysis.positiveSignals.length > 0 && (
                <div className="positive-section">
                  <h3>✨ Positive Signals</h3>
                  <ul className="positive-list">
                    {detailedAnalysis.positiveSignals.map((signal, index) => (
                      <li key={index} className="positive-item">{signal}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="no-data">No detailed analysis available</div>
          )}
        </div>

        <div className="modal-footer">
          <button className="button-primary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailModal;
