import React, { useState, useEffect } from 'react';
import { AlertCircle, DollarSign, Calendar, Zap } from 'lucide-react';
import resourceService from '../services/resourceService';
import assetAccountingService from '../services/assetAccountingService';

/**
 * Asset Depreciation Form Component
 * Form for creating or updating depreciation configuration for a resource
 */
const AssetDepreciationForm = ({ resourceId = null, onSuccess, onCancel }) => {
  const [resources, setResources] = useState([]);
  const [selectedResource, setSelectedResource] = useState(null);
  const [formData, setFormData] = useState({
    resourceId: resourceId || '',
    usefulLifeYears: '',
    salvageValue: '',
    depreciationMethod: 'STRAIGHT_LINE'
  });
  const [existingDepreciation, setExistingDepreciation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  // Load resources and existing depreciation data
  useEffect(() => {
    loadResources();
    if (resourceId) {
      loadExistingDepreciation(resourceId);
    }
  }, [resourceId]);

  const loadResources = async () => {
    try {
      // Fetch resources without depreciation configured
      const response = await resourceService.getAllResources(null, null, null, null, 0, 100);
      const resourcesWithoutDepreciation = response.data.content.filter(r => r.purchaseCost);
      setResources(resourcesWithoutDepreciation);
    } catch (error) {
      console.error('Error loading resources:', error);
      setMessage('Failed to load resources');
    }
  };

  const loadExistingDepreciation = async (resId) => {
    try {
      const response = await assetAccountingService.getDepreciation(resId);
      setExistingDepreciation(response.data);
      setFormData({
        resourceId: resId,
        usefulLifeYears: response.data.usefulLifeYears,
        salvageValue: response.data.salvageValue,
        depreciationMethod: response.data.depreciationMethod
      });
      
      // Find and select the resource
      const resource = resources.find(r => r.id === resId);
      if (resource) {
        setSelectedResource(resource);
      }
    } catch (error) {
      // No existing depreciation, that's fine
      console.log('No existing depreciation found');
    }
  };

  const handleResourceChange = (e) => {
    const resId = parseInt(e.target.value);
    const resource = resources.find(r => r.id === resId);
    setSelectedResource(resource);
    setFormData({
      ...formData,
      resourceId: resId
    });
    setExistingDepreciation(null);
    setErrors({});
    setMessage('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.resourceId) {
      newErrors.resourceId = 'Resource is required';
    }

    const usefulYears = parseInt(formData.usefulLifeYears);
    if (!formData.usefulLifeYears || usefulYears <= 0) {
      newErrors.usefulLifeYears = 'Useful life must be greater than 0';
    }

    const salvage = parseFloat(formData.salvageValue);
    if (formData.salvageValue === '' || salvage < 0) {
      newErrors.salvageValue = 'Salvage value must be 0 or greater';
    }

    if (selectedResource?.purchaseCost) {
      const cost = parseFloat(selectedResource.purchaseCost);
      if (salvage >= cost) {
        newErrors.salvageValue = 'Salvage value must be less than purchase cost';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      const data = {
        resourceId: parseInt(formData.resourceId),
        usefulLifeYears: parseInt(formData.usefulLifeYears),
        salvageValue: parseFloat(formData.salvageValue),
        depreciationMethod: formData.depreciationMethod
      };

      if (existingDepreciation) {
        await assetAccountingService.updateDepreciation(parseInt(formData.resourceId), data);
        setMessage('✓ Depreciation configuration updated');
      } else {
        await assetAccountingService.createDepreciation(parseInt(formData.resourceId), data);
        setMessage('✓ Depreciation configuration created');
      }

      setTimeout(() => {
        onSuccess?.();
      }, 1000);
    } catch (error) {
      setMessage(`✗ Error: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Calculate and display depreciation preview
  const calculatePreview = () => {
    if (!selectedResource?.purchaseCost || !formData.usefulLifeYears || formData.salvageValue === '') {
      return null;
    }

    const cost = parseFloat(selectedResource.purchaseCost);
    const salvage = parseFloat(formData.salvageValue);
    const years = parseInt(formData.usefulLifeYears);

    if (years <= 0 || salvage >= cost) {
      return null;
    }

    const annualDep = (cost - salvage) / years;
    return {
      annualDepreciation: annualDep,
      depreciableAmount: cost - salvage,
      percentage: ((cost - salvage) / cost * 100)
    };
  };

  const preview = calculatePreview();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.includes('✓') 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {message}
        </div>
      )}

      {/* Resource Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          Select Resource
        </label>
        <select
          value={formData.resourceId}
          onChange={handleResourceChange}
          disabled={!!resourceId}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.resourceId ? 'border-red-500' : 'border-gray-300'
          }`}
        >
          <option value="">-- Choose a resource --</option>
          {resources.map(resource => (
            <option key={resource.id} value={resource.id}>
              {resource.name} ({resource.type}) - Cost: ${parseFloat(resource.purchaseCost).toFixed(2)}
            </option>
          ))}
        </select>
        {errors.resourceId && <p className="mt-1 text-sm text-red-600">{errors.resourceId}</p>}
      </div>

      {selectedResource && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex gap-4">
            <DollarSign className="w-5 h-5 text-blue-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h4 className="font-medium text-blue-900">Resource Details</h4>
              <p className="text-sm text-blue-700 mt-1">
                <strong>Name:</strong> {selectedResource.name}
              </p>
              <p className="text-sm text-blue-700">
                <strong>Type:</strong> {selectedResource.type}
              </p>
              <p className="text-sm text-blue-700">
                <strong>Purchase Cost:</strong> ${parseFloat(selectedResource.purchaseCost).toFixed(2)}
              </p>
              {selectedResource.purchaseDate && (
                <p className="text-sm text-blue-700">
                  <strong>Purchase Date:</strong> {selectedResource.purchaseDate}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Useful Life Years */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Useful Life (Years)
          </div>
        </label>
        <input
          type="number"
          name="usefulLifeYears"
          value={formData.usefulLifeYears}
          onChange={handleInputChange}
          placeholder="e.g., 5"
          min="1"
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.usefulLifeYears ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        <p className="mt-1 text-xs text-gray-500">How many years will this asset be useful?</p>
        {errors.usefulLifeYears && <p className="mt-1 text-sm text-red-600">{errors.usefulLifeYears}</p>}
      </div>

      {/* Salvage Value */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            Salvage Value
          </div>
        </label>
        <input
          type="number"
          name="salvageValue"
          value={formData.salvageValue}
          onChange={handleInputChange}
          placeholder="e.g., 500.00"
          min="0"
          step="0.01"
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.salvageValue ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        <p className="mt-1 text-xs text-gray-500">Estimated value at end of useful life</p>
        {errors.salvageValue && <p className="mt-1 text-sm text-red-600">{errors.salvageValue}</p>}
      </div>

      {/* Depreciation Method */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Depreciation Method
          </div>
        </label>
        <select
          name="depreciationMethod"
          value={formData.depreciationMethod}
          onChange={handleInputChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="STRAIGHT_LINE">Straight-Line (Equal annual depreciation)</option>
        </select>
        <p className="mt-1 text-xs text-gray-500">Annual depreciation = (Cost - Salvage) / Years</p>
      </div>

      {/* Depreciation Preview */}
      {preview && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h4 className="font-medium text-amber-900 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Depreciation Preview
          </h4>
          <div className="space-y-2 text-sm text-amber-900">
            <p>
              <strong>Depreciable Amount:</strong> ${preview.depreciableAmount.toFixed(2)}
            </p>
            <p>
              <strong>Annual Depreciation:</strong> ${preview.annualDepreciation.toFixed(2)}/year
            </p>
            <p>
              <strong>Depreciation Rate:</strong> {preview.percentage.toFixed(1)}%
            </p>
            <p className="mt-3 text-xs text-amber-800">
              Example: After 2 years, estimated value would be ${(
                parseFloat(selectedResource.purchaseCost) - (preview.annualDepreciation * 2)
              ).toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-4 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
        >
          {loading ? 'Saving...' : existingDepreciation ? 'Update' : 'Create'} Configuration
        </button>
      </div>
    </form>
  );
};

export default AssetDepreciationForm;
