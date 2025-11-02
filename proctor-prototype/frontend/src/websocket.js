/**
 * WebSocket utility for real-time communication (placeholder for future enhancement)
 * Currently using REST API with axios
 */

import axios from 'axios';

const API_BASE_URL = 'http://localhost:8001';

/**
 * Create axios instance with default config
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});

/**
 * Save reference face image
 * @param {Blob} imageBlob - Image blob
 * @param {string} userId - User identifier
 * @returns {Promise<Object>} Response data
 */
export const saveReference = async (imageBlob, userId = 'ref') => {
  try {
    const formData = new FormData();
    formData.append('file', imageBlob, 'reference.jpg');
    formData.append('user_id', userId);

    console.log('📤 Saving reference face...');
    const response = await apiClient.post('/save-reference', formData, {
      params: { user_id: userId }
    });

    console.log('✅ Reference saved:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error saving reference:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Verify face against reference
 * @param {Blob} imageBlob - Image blob
 * @param {string} userId - User identifier
 * @returns {Promise<Object>} Verification result
 */
export const verifyFace = async (imageBlob, userId = 'ref') => {
  try {
    const formData = new FormData();
    formData.append('file', imageBlob, 'verify.jpg');
    formData.append('user_id', userId);

    console.log('🔍 Verifying face...');
    const response = await apiClient.post('/verify', formData, {
      params: { user_id: userId }
    });

    console.log('✅ Verification result:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error verifying face:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get verification logs for a date
 * @param {string} date - Date in YYYYMMDD format
 * @returns {Promise<Object>} Logs data
 */
export const getLogs = async (date) => {
  try {
    console.log('📋 Fetching logs for:', date);
    const response = await axios.get(`${API_BASE_URL}/logs/${date}`);
    console.log('✅ Logs retrieved:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error fetching logs:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Quick verify face against ALL stored embeddings
 * @param {Blob} imageBlob - Image blob
 * @returns {Promise<Object>} Classification result with all identified users
 */
export const quickVerifyFace = async (imageBlob) => {
  try {
    const formData = new FormData();
    formData.append('file', imageBlob, 'quick-verify.jpg');

    console.log('🔬 Quick verifying face against all users...');
    const response = await apiClient.post('/quick-verify', formData);

    console.log('✅ Quick verification result:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error in quick verification:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Check API health
 * @returns {Promise<Object>} Health status
 */
export const checkHealth = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    return response.data;
  } catch (error) {
    console.error('❌ API health check failed:', error.message);
    throw error;
  }
};

const api = {
  saveReference,
  verifyFace,
  quickVerifyFace,
  getLogs,
  checkHealth
};

export default api;
