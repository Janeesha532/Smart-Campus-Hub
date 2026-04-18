import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Plus
} from 'lucide-react';
import assetAccountingService from '../services/assetAccountingService';
import AssetList from '../components/AssetList';
import AssetDepreciationForm from '../components/AssetDepreciationForm';

/**
 * Asset Accounting Dashboard
 * 
 * Main admin interface for managing asset depreciation.
 * Provides:
 * - Overview of critical, warning, and good condition assets
 * - Asset list with depreciation details
 * - Forms to configure and update depreciation
 * - Batch recalculation utilities
 */
const AssetAccountingDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, assets, critical, warning, good
  const [showForm, setShowForm] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState(null);
  const [stats, setStats] = useState({
    critical: 0,
    warning: 0,
    good: 0,
    total: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Load statistics on mount
  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const [criticalRes, warningRes, goodRes] = await Promise.all([
        assetAccountingService.getCriticalAssets(0, 1),
        assetAccountingService.getAssetsByStatus('WARNING', 0, 1),
        assetAccountingService.getAssetsByStatus('GOOD', 0, 1)
      ]);

      setStats({
        critical: criticalRes.data.totalElements || 0,
        warning: warningRes.data.totalElements || 0,
        good: goodRes.data.totalElements || 0,
        total: (criticalRes.data.totalElements || 0) + (warningRes.data.totalElements || 0) + (goodRes.data.totalElements || 0)
      });
    } catch (error) {
      console.error('Error loading statistics:', error);
      setMessage('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchRecalculate = async () => {
    if (!window.confirm('Recalculate depreciation for all assets? This may take a moment.')) {
      return;
    }

    try {
      setLoading(true);
      const response = await assetAccountingService.recalculateAllDepreciations();
      setMessage(`✓ Recalculated ${response.data.count} assets`);
      loadStatistics();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`✗ Recalculation failed: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setSelectedResourceId(null);
    loadStatistics();
    setMessage('✓ Depreciation configuration updated successfully');
    setTimeout(() => setMessage(''), 3000);
  };

  // Stat Card Component
  const StatCard = ({ title, value, icon: Icon, color, onClick }) => (
    <div
      onClick={onClick}
      className={`p-6 rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${
        color === 'red' ? 'border-red-200 bg-red-50 hover:bg-red-100' :
        color === 'amber' ? 'border-amber-200 bg-amber-50 hover:bg-amber-100' :
        'border-green-200 bg-green-50 hover:bg-green-100'
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm font-medium ${
            color === 'red' ? 'text-red-700' :
            color === 'amber' ? 'text-amber-700' :
            'text-green-700'
          }`}>
            {title}
          </p>
          <p className={`text-3xl font-bold mt-2 ${
            color === 'red' ? 'text-red-600' :
            color === 'amber' ? 'text-amber-600' :
            'text-green-600'
          }`}>
            {value}
          </p>
        </div>
        <Icon className={`w-12 h-12 ${
          color === 'red' ? 'text-red-400' :
          color === 'amber' ? 'text-amber-400' :
          'text-green-400'
        }`} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Asset Accounting</h1>
                <p className="text-gray-600 mt-1">Manage asset depreciation and financial tracking</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleBatchRecalculate}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                <RefreshCw className="w-5 h-5" />
                Recalculate All
              </button>
              <button
                onClick={() => {
                  setSelectedResourceId(null);
                  setShowForm(!showForm);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Plus className="w-5 h-5" />
                New Depreciation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Message Alert */}
      {message && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 m-4">
          <p className="text-blue-700">{message}</p>
        </div>
      )}

      {/* Statistics Overview */}
      {activeTab === 'overview' && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Depreciation Status Overview</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Critical Assets"
              value={stats.critical}
              icon={AlertCircle}
              color="red"
              onClick={() => setActiveTab('critical')}
            />
            <StatCard
              title="Warning Assets"
              value={stats.warning}
              icon={AlertTriangle}
              color="amber"
              onClick={() => setActiveTab('warning')}
            />
            <StatCard
              title="Good Condition"
              value={stats.good}
              icon={CheckCircle}
              color="green"
              onClick={() => setActiveTab('good')}
            />
            <StatCard
              title="Total Assets"
              value={stats.total}
              icon={BarChart3}
              color="blue"
              onClick={() => setActiveTab('assets')}
            />
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Immediate Action Required
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                {stats.critical} assets are critically depreciated (≥80%) and require immediate replacement or major maintenance.
              </p>
              <button
                onClick={() => setActiveTab('critical')}
                className="text-red-600 hover:text-red-700 font-medium text-sm"
              >
                View Critical Assets →
              </button>
            </div>

            <div className="bg-white rounded-lg border p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                Schedule Maintenance
              </h3>
              <p className="text-gray-600 text-sm mb-4">
                {stats.warning} assets are showing significant depreciation (60-80%) and should be scheduled for maintenance.
              </p>
              <button
                onClick={() => setActiveTab('warning')}
                className="text-amber-600 hover:text-amber-700 font-medium text-sm"
              >
                View Warning Assets →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Asset List Tabs */}
      {['assets', 'critical', 'warning', 'good'].includes(activeTab) && (
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex gap-4 mb-6 border-b">
            <button
              onClick={() => setActiveTab('assets')}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'assets'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              All Assets
            </button>
            <button
              onClick={() => setActiveTab('critical')}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'critical'
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Critical ({stats.critical})
            </button>
            <button
              onClick={() => setActiveTab('warning')}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'warning'
                  ? 'border-amber-600 text-amber-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Warning ({stats.warning})
            </button>
            <button
              onClick={() => setActiveTab('good')}
              className={`px-4 py-2 font-medium border-b-2 transition-colors ${
                activeTab === 'good'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Good ({stats.good})
            </button>
          </div>

          <AssetList
            status={activeTab === 'assets' ? null : activeTab.toUpperCase()}
            onSelectResource={(resourceId) => {
              setSelectedResourceId(resourceId);
              setShowForm(true);
            }}
            onDepreciationAdded={handleFormSuccess}
          />
        </div>
      )}

      {/* Depreciation Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">
                {selectedResourceId ? 'Update Depreciation' : 'Configure Depreciation'}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setSelectedResourceId(null);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-6">
              <AssetDepreciationForm
                resourceId={selectedResourceId}
                onSuccess={handleFormSuccess}
                onCancel={() => {
                  setShowForm(false);
                  setSelectedResourceId(null);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetAccountingDashboard;
