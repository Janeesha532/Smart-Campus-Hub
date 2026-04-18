import React, { useState, useEffect } from 'react';
import { TrendingDown, Edit2, Trash2, RefreshCw, Eye } from 'lucide-react';
import assetAccountingService from '../services/assetAccountingService';

/**
 * Asset List Component
 * Displays assets with depreciation details in a paginated table
 */
const AssetList = ({ status = null, onSelectResource, onDepreciationAdded }) => {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadAssets();
  }, [status, page]);

  const loadAssets = async () => {
    try {
      setLoading(true);
      let response;

      if (status === 'CRITICAL') {
        response = await assetAccountingService.getCriticalAssets(page, 10);
      } else if (status === 'WARNING') {
        response = await assetAccountingService.getAssetsByStatus('WARNING', page, 10);
      } else if (status === 'GOOD') {
        response = await assetAccountingService.getAssetsByStatus('GOOD', page, 10);
      } else {
        response = await assetAccountingService.getHighDepreciationAssets(page, 10);
      }

      setAssets(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
    } catch (error) {
      console.error('Error loading assets:', error);
      setMessage('Failed to load assets');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (resourceId) => {
    if (!window.confirm('Delete depreciation configuration? The resource will return to ACTIVE status.')) {
      return;
    }

    try {
      await assetAccountingService.deleteDepreciation(resourceId);
      setMessage('✓ Depreciation configuration deleted');
      loadAssets();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`✗ Error: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleRecalculate = async (resourceId) => {
    try {
      setLoading(true);
      await assetAccountingService.recalculateDepreciation(resourceId);
      setMessage('✓ Depreciation recalculated');
      loadAssets();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`✗ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      CRITICAL: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' },
      WARNING: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300' },
      GOOD: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' }
    };
    const badge = badges[status] || badges.GOOD;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium border ${badge.bg} ${badge.text} ${badge.border}`}>
        {status}
      </span>
    );
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  if (loading && assets.length === 0) {
    return <div className="text-center py-8">Loading assets...</div>;
  }

  if (assets.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border">
        <TrendingDown className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">No assets found with selected criteria</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border overflow-hidden">
      {message && (
        <div className="bg-blue-50 border-b border-blue-200 p-3 text-blue-700 text-sm">
          {message}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Asset</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Purchase Cost</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Current Value</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Depreciation</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {assets.map((asset) => (
              <tr key={asset.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900">{asset.resourceName}</p>
                    <p className="text-xs text-gray-500">{asset.resourceType}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">
                  {asset.purchaseCost ? formatCurrency(asset.purchaseCost) : '—'}
                </td>
                <td className="px-6 py-4 text-sm">
                  {asset.currentValue ? (
                    <div>
                      <p className="font-medium text-gray-900">{formatCurrency(asset.currentValue)}</p>
                      <p className="text-xs text-gray-500">{asset.yearsUsed ? asset.yearsUsed.toFixed(1) : '0'} years old</p>
                    </div>
                  ) : '—'}
                </td>
                <td className="px-6 py-4">
                  {asset.depreciationPercentage !== null ? (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              asset.depreciationPercentage >= 80 ? 'bg-red-600' :
                              asset.depreciationPercentage >= 60 ? 'bg-amber-600' :
                              'bg-green-600'
                            }`}
                            style={{ width: `${Math.min(asset.depreciationPercentage, 100)}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12">
                          {asset.depreciationPercentage.toFixed(1)}%
                        </span>
                      </div>
                      {asset.remainingYears && (
                        <p className="text-xs text-gray-500">
                          ~{asset.remainingYears.toFixed(1)} years remaining
                        </p>
                      )}
                    </div>
                  ) : '—'}
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(asset.maintenanceStatus)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        onSelectResource(asset.resourceId);
                      }}
                      title="Edit depreciation"
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRecalculate(asset.resourceId)}
                      title="Recalculate depreciation"
                      disabled={loading}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(asset.resourceId)}
                      title="Delete depreciation"
                      className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-6 py-4 border-t flex justify-center gap-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Previous
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`px-3 py-2 rounded ${
                  page === i
                    ? 'bg-blue-600 text-white'
                    : 'border hover:bg-gray-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default AssetList;
