import axios from 'axios';

// Get the API base URL from environment or default to localhost:3001
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';

export const generateClaudeResponse = async (prompt) => {
  try {
    console.log('🤖 Sending request to AI service...');
    
    const response = await axios.post(`${API_BASE_URL}/api/bedrock/chat`, {
      prompt
    }, {
      timeout: 15000, // 15 second timeout
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      console.log('✅ AI response received successfully');
      return response.data.response;
    } else {
      console.error('❌ AI service returned error:', response.data.error);
      throw new Error(response.data.error || 'AI service failed');
    }
  } catch (error) {
    console.error('❌ Bedrock API Error:', error);
    
    // Provide more specific error messages
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Cannot connect to AI service. Is the server running?');
    } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
      throw new Error('AI service timed out. Please try again.');
    } else if (error.response?.status === 403) {
      throw new Error('AI service access denied. Check AWS credentials.');
    } else if (error.response?.status === 500) {
      throw new Error('AI service internal error. Please try again later.');
    } else if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    } else {
      throw new Error('AI service unavailable. Using fallback responses.');
    }
  }
};

// Test function to check if the AI service is available
export const testAIService = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/bedrock/test`, {
      timeout: 5000
    });
    
    return {
      available: response.data.ready,
      status: response.data,
      error: null
    };
  } catch (error) {
    console.error('AI service test failed:', error);
    return {
      available: false,
      status: null,
      error: error.message
    };
  }
};