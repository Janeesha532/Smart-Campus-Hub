import axios from 'axios';

const API_URL = '/api/admin/assets';

const assetAccountingService = {
  /**
   * Create depreciation configuration for a resource
   */
  createDepreciation: (resourceId, data) => {
    return axios.post(`${API_URL}/${resourceId}/depreciation`, data);
  },

  /**
   * Get depreciation details for a resource
   */
  getDepreciation: (resourceId) => {
    return axios.get(`${API_URL}/${resourceId}/depreciation`);
  },

  /**
   * Update depreciation configuration
   */
  updateDepreciation: (resourceId, data) => {
    return axios.put(`${API_URL}/${resourceId}/depreciation`, data);
  },

  /**
   * Delete depreciation configuration
   */
  deleteDepreciation: (resourceId) => {
    return axios.delete(`${API_URL}/${resourceId}/depreciation`);
  },

  /**
   * Get assets with high depreciation (WARNING or CRITICAL)
   */
  getHighDepreciationAssets: (page = 0, size = 10) => {
    return axios.get(`${API_URL}/high-depreciation`, {
      params: { page, size }
    });
  },

  /**
   * Get critical assets (>= 80% depreciated)
   */
  getCriticalAssets: (page = 0, size = 10) => {
    return axios.get(`${API_URL}/critical`, {
      params: { page, size }
    });
  },

  /**
   * Get assets by maintenance status
   */
  getAssetsByStatus: (status, page = 0, size = 10) => {
    return axios.get(`${API_URL}/by-status`, {
      params: { status, page, size }
    });
  },

  /**
   * Recalculate depreciation for a specific asset
   */
  recalculateDepreciation: (resourceId) => {
    return axios.post(`${API_URL}/${resourceId}/recalculate`);
  },

  /**
   * Batch recalculate all depreciations
   */
  recalculateAllDepreciations: () => {
    return axios.post(`${API_URL}/recalculate-all`);
  }
};

export default assetAccountingService;
