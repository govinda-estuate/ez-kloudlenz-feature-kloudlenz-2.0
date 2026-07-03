import React from 'react';
import './PredictionAccuracy.css';

/**
 * Prediction Accuracy Component
 * Displays model accuracy metrics and statistics
 */
const PredictionAccuracy = ({ accuracy }) => {
  if (!accuracy) return null;

  const metrics = [
    {
      label: 'Accuracy Rate',
      value: `${(accuracy.accuracyRate || 0).toFixed(2)}%`,
      description: 'Overall prediction accuracy',
      icon: '🎯'
    },
    {
      label: 'Precision',
      value: `${(accuracy.precision || 0).toFixed(2)}%`,
      description: 'True positives / Total predicted positives',
      icon: '✓'
    },
    {
      label: 'Recall',
      value: `${(accuracy.recall || 0).toFixed(2)}%`,
      description: 'True positives / Total actual positives',
      icon: '🔍'
    }
  ];

  return (
    <div className="prediction-accuracy">
      <div className="accuracy-metrics">
        {metrics.map((metric, index) => (
          <div key={index} className="accuracy-metric">
            <div className="metric-icon-large">{metric.icon}</div>
            <div className="metric-details">
              <div className="metric-label">{metric.label}</div>
              <div className="metric-value-large">{metric.value}</div>
              <div className="metric-description">{metric.description}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="accuracy-details">
        <div className="detail-row">
          <span className="detail-label">Total Predictions:</span>
          <span className="detail-value">{accuracy.totalPredictions || 0}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Correct Predictions:</span>
          <span className="detail-value success">{accuracy.correctPredictions || 0}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">False Positives:</span>
          <span className="detail-value warning">{accuracy.falsePositives || 0}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">False Negatives:</span>
          <span className="detail-value error">{accuracy.falseNegatives || 0}</span>
        </div>
      </div>
    </div>
  );
};

export default PredictionAccuracy;
