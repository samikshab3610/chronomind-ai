
const API_BASE_URL = 'http://127.0.0.1:8000';

// Common function to communicate with FastAPI
async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || 'Something went wrong.');
  }

  return data;
}

// Get all saved memories
export function getMemories() {
  return apiRequest('/memories');
}

// Save a new memory
export function createMemory(memory) {
  return apiRequest('/memories', {
    method: 'POST',
    body: JSON.stringify(memory),
  });
}

// Semantic search
export function searchMemories(query, top_k = 5) {
  return apiRequest('/search', {
    method: 'POST',
    body: JSON.stringify({ query, top_k }),
  });
}

// Memory reasoning
export function reasonAboutMemories(question, top_k = 8) {
  return apiRequest('/reason', {
    method: 'POST',
    body: JSON.stringify({ question, top_k }),
  });
}
