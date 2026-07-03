import React, { useState } from 'react';
import './AtRiskCustomersList.css';
import CustomerDetailModal from './CustomerDetailModal';

/**
 * At-Risk Customers List Component
 * Displays list of customers at risk with their details
 */
const AtRiskCustomersList = ({ customers, riskLevel }) => {
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);

  if (!customers || customers.length === 0) {
    return <div className="no-customers">No {riskLevel} risk customers found</div>;
  }

  const handleCustomerClick = (customer) => {
    setSelectedCustomer(customer);
    setShowModal(true);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value || 0);
  };

  return (
    <>
      <div className="at-risk-customers-list">
        <table className="customers-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Risk Score</th>
              <th>Top Risk Factors</th>
              <th>Monthly Revenue</th>
              <th>Days to Renewal</th>
              <th>Last Analyzed</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer, index) => (
              <tr key={index} className={`risk-level-${riskLevel.toLowerCase()}`}>
                <td>
                  <div className="customer-info">
                    <strong>{customer.customerEmail}</strong>
                    {customer.subscriptionId && (
                      <small>Sub: {customer.subscriptionId}</small>
                    )}
                  </div>
                </td>
                <td>
                  <div className="risk-score-cell">
                    <div className={`risk-score-badge ${getRiskClass(customer.riskScore)}`}>
                      {(Number(customer.riskScore) || 0).toFixed(2)}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="risk-factors">
                    {customer.topRiskFactors && customer.topRiskFactors.length > 0 ? (
                      customer.topRiskFactors.slice(0, 3).map((factor, idx) => (
                        <span key={idx} className="risk-factor-tag">
                          {factor}
                        </span>
                      ))
                    ) : (
                      <span className="no-factors">-</span>
                    )}
                  </div>
                </td>
                <td>
                  <strong className="revenue-value">
                    {formatCurrency(customer.monthlyRevenue)}
                  </strong>
                </td>
                <td>
                  <div className={`days-renewal ${customer.daysUntilRenewal <= 7 ? 'urgent' : ''}`}>
                    {customer.daysUntilRenewal !== null && customer.daysUntilRenewal !== undefined
                      ? `${customer.daysUntilRenewal} days`
                      : 'N/A'}
                  </div>
                </td>
                <td>
                  <small className="last-analyzed">
                    {customer.lastAnalyzed
                      ? new Date(customer.lastAnalyzed).toLocaleDateString()
                      : 'N/A'}
                  </small>
                </td>
                <td>
                  <button
                    className="view-details-btn"
                    onClick={() => handleCustomerClick(customer)}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && selectedCustomer && (
        <CustomerDetailModal
          customer={selectedCustomer}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

const getRiskClass = (score) => {
  if (score <= 30) return 'low';
  if (score <= 60) return 'medium';
  if (score <= 80) return 'high';
  return 'critical';
};

export default AtRiskCustomersList;
