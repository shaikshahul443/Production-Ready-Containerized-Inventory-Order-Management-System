// API client for communicating with the FastAPI backend
// It automatically handles env configs or defaults to localhost:8000 when Vite proxy is not used.
const BASE_URL = import.meta.env.VITE_API_URL || '';

async function fetchAPI(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  // Set default headers
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  const config = {
    ...options,
    headers,
  };
  
  try {
    const response = await fetch(url, config);
    
    // Handle Delete operations that return 204 No Content
    if (response.status === 204) {
      return null;
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      const message = data.detail || 'An unexpected error occurred';
      throw new Error(Array.isArray(message) ? message.map(m => m.msg).join(', ') : message);
    }
    
    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  // Dashboard
  getDashboard: () => fetchAPI('/api/dashboard'),
  
  // Products
  getProducts: () => fetchAPI('/api/products'),
  getProduct: (id) => fetchAPI(`/api/products/${id}`),
  createProduct: (product) => fetchAPI('/api/products', {
    method: 'POST',
    body: JSON.stringify(product)
  }),
  updateProduct: (id, product) => fetchAPI(`/api/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(product)
  }),
  deleteProduct: (id) => fetchAPI(`/api/products/${id}`, {
    method: 'DELETE'
  }),
  
  // Customers
  getCustomers: () => fetchAPI('/api/customers'),
  getCustomer: (id) => fetchAPI(`/api/customers/${id}`),
  createCustomer: (customer) => fetchAPI('/api/customers', {
    method: 'POST',
    body: JSON.stringify(customer)
  }),
  updateCustomer: (id, customer) => fetchAPI(`/api/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(customer)
  }),
  deleteCustomer: (id) => fetchAPI(`/api/customers/${id}`, {
    method: 'DELETE'
  }),
  
  // Orders
  getOrders: () => fetchAPI('/api/orders'),
  getOrder: (id) => fetchAPI(`/api/orders/${id}`),
  createOrder: (order) => fetchAPI('/api/orders', {
    method: 'POST',
    body: JSON.stringify(order)
  }),
  updateOrderStatus: (id, status) => fetchAPI(`/api/orders/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status })
  }),
  deleteOrder: (id) => fetchAPI(`/api/orders/${id}`, {
    method: 'DELETE'
  })
};
