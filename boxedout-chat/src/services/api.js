// API service for BoxedOut
// Add your API calls here

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const sendMessage = async (message) => {
  // Placeholder for chat API
  // Replace with actual API call
  const response = await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ message }),
  });
  return response.json();
};

export const uploadFile = async (file) => {
  // Placeholder for file upload API
  // Replace with actual API call
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: 'POST',
    body: formData,
  });
  return response.json();
};

export default {
  sendMessage,
  uploadFile,
};
