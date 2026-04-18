import React, { useState, useEffect } from 'react';
import { TrendingDown, DollarSign, Calendar, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import axios from 'axios';

/**
 * DepreciationDetails Component
 * Displays detailed depreciation information for a resource including:
 * - Current value and depreciation percentage
 * - Annual depreciation amount
 * - Years used and maintenance status
 * - Visual indicators for critical/warning states
 */
const DepreciationDetails = ({ resourceId, compact = false }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDepreciationDetails();
  }, [resourceId]);

  const fetchDepreciationDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/resources/${resourceId}/depreciation`);
      setDetails(response.data);
      setError('');
    } catch (err) {
      setError('Failed to load depreciation details');
      console.error('Depreciation fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '16px', textAlign: 'center', color: '#94a3b8' }}>
        <div style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>
          ⏳
        </div>
        <p style={{ fontSize: '13px', marginTop: '8px' }}>Loading depreciation data...</p>
      </div>
    );
  }

  if (error || !details) {
    return (
      <div style={{ padding: '16px', background: '#fef2f2', borderRadius: '8px', color: '#dc2626' }}>
        <p style={{ fontSize: '13px', margin: 0 }}>{error || 'No depreciation data available'}</p>
      </div>
    );
  }

  // Only show if there's purchase cost
  if (!details.purchaseCost) {
    return (
      <div style={{ padding: '16px', background: '#f0fdf4', borderRadius: '8px', color: '#15803d' }}>
        <p style={{ fontSize: '13px', margin: 0 }}>📋 No depreciation information recorded</p>
      </div>
    );
  }

  const getMaintenanceIcon = () => {
    if (details.maintenanceStatus === 'CRITICAL') {
      return <AlertTriangle size={20} />;
    } else if (details.maintenanceStatus === 'WARNING') {
      return <AlertCircle size={20} />;
    }
    return <CheckCircle2 size={20} />;
  };

  const getMaintenanceColor = () => {
    switch (details.maintenanceStatus) {
      case 'CRITICAL':
        return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' };
      case 'WARNING':
        return { bg: '#fffbeb', text: '#d97706', border: '#fcd34d' };
      default:
        return { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0' };
    }
  };

  const maintenanceColors = getMaintenanceColor();

  if (compact) {
    // Compact view for resource cards
    return (
      <div style={{ fontSize: '13px' }}>
        {details.currentValue && (
          <div style={{ marginBottom: '8px', padding: '8px', background: '#f1f5f9', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <span style={{ color: '#475569', fontWeight: '500' }}>Current Value:</span>
              <span style={{ color: '#1e293b', fontWeight: '700' }}>
                ${details.currentValue?.toFixed(2) || 'N/A'}
              </span>
            </div>
            <div style={{ width: '100%', height: '6px', background: '#cbd5e1', borderRadius: '3px', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  background: details.maintenanceStatus === 'CRITICAL' ? '#ef4444' : 
                             details.maintenanceStatus === 'WARNING' ? '#f59e0b' : '#22c55e',
                  width: `${100 - (details.depreciationPercentage || 0)}%`,
                  transition: 'width 0.3s'
                }}
              />
            </div>
            <div style={{ marginTop: '4px', color: '#64748b', fontSize: '12px' }}>
              Depreciated: {(details.depreciationPercentage || 0).toFixed(1)}%
            </div>
          </div>
        )}
        
        {details.maintenanceStatus && (
          <div
            style={{
              padding: '8px',
              background: maintenanceColors.bg,
              color: maintenanceColors.text,
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: '500'
            }}
          >
            {getMaintenanceIcon()}
            <span>{details.maintenanceStatus}</span>
          </div>
        )}
      </div>
    );
  }

  // Full detailed view
  return (
    <div style={{ background: 'white', borderRadius: '12px', padding: '20px', border: '1px solid #e2e8f0' }}>
      <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#1e293b', margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <TrendingDown size={20} /> Asset Depreciation Details
      </h3>

      {/* Main Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Purchase Cost</p>
          <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
            ${details.purchaseCost?.toFixed(2)}
          </p>
        </div>

        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Current Value</p>
          <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
            ${details.currentValue?.toFixed(2) || 'N/A'}
          </p>
        </div>

        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Depreciation %</p>
          <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
            {(details.depreciationPercentage || 0).toFixed(1)}%
          </p>
        </div>

        <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <p style={{ margin: '0 0 4px', fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Years Used</p>
          <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
            {details.yearsUsed || 0} yrs
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: '600', color: '#475569' }}>Remaining Value</span>
          <span style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b' }}>
            {((100 - (details.depreciationPercentage || 0)).toFixed(1))}%
          </span>
        </div>
        <div style={{ width: '100%', height: '12px', background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              background: 'linear-gradient(90deg, #22c55e 0%, #f59e0b 50%, #ef4444 100%)',
              width: `${100 - (details.depreciationPercentage || 0)}%`,
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      {/* Additional Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <div>
          <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Annual Depreciation</p>
          <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>
            ${details.annualDepreciation?.toFixed(2) || 'N/A'}/year
          </p>
        </div>
        <div>
          <p style={{ margin: '0 0 6px', fontSize: '12px', color: '#64748b', fontWeight: '500', textTransform: 'uppercase' }}>Useful Life</p>
          <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#1e293b' }}>
            {details.usefulLifeYears} years
          </p>
        </div>
      </div>

      {/* Maintenance Status */}
      {details.maintenanceStatus && (
        <div
          style={{
            padding: '12px 16px',
            background: maintenanceColors.bg,
            border: `2px solid ${maintenanceColors.border}`,
            borderRadius: '8px',
            color: maintenanceColors.text,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: '600'
          }}
        >
          {getMaintenanceIcon()}
          <div>
            <p style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: '700' }}>
              {details.maintenanceStatus === 'CRITICAL'
                ? '⚠️ Critical - Maintenance Required'
                : details.maintenanceStatus === 'WARNING'
                ? '⚠️ Warning - Monitor Closely'
                : '✓ Good Condition'}
            </p>
            <p style={{ margin: 0, fontSize: '12px', opacity: 0.9 }}>
              {details.maintenanceStatus === 'CRITICAL'
                ? 'Current value is below 20% of purchase cost. Consider replacement or major repairs.'
                : details.maintenanceStatus === 'WARNING'
                ? 'Current value is below 40% of purchase cost. Plan for future maintenance or replacement.'
                : 'Asset is in good condition with acceptable depreciation rate.'}
            </p>
          </div>
        </div>
      )}

      {/* Purchase Date Info */}
      {details.purchaseDate && (
        <div style={{ marginTop: '16px', padding: '12px', background: '#f0f9ff', borderRadius: '8px', fontSize: '13px', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={16} />
          <span>Purchased on: {new Date(details.purchaseDate).toLocaleDateString()}</span>
        </div>
      )}
    </div>
  );
};

export default DepreciationDetails;
