import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  X, 
  AlertTriangle, 
  TrendingUp,
  RefreshCw,
  Info
} from 'lucide-react';
import { api } from './api';

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data States
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    total_products: 0,
    total_customers: 0,
    total_orders: 0,
    total_revenue: '0.00',
    low_stock_count: 0,
    low_stock_items: [],
    recent_orders: []
  });
  
  // Loading & Global Alerts
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success' | 'error', message: '' }
  
  // Search States
  const [productSearch, setProductSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');

  // Modal States
  const [productModal, setProductModal] = useState({ show: false, mode: 'create', data: null });
  const [customerModal, setCustomerModal] = useState({ show: false, mode: 'create', data: null });
  const [orderModal, setOrderModal] = useState({ show: false });

  // Form Inputs States
  const [productForm, setProductForm] = useState({ sku: '', name: '', description: '', price: '', stock: '0' });
  const [customerForm, setCustomerForm] = useState({ name: '', email: '', phone: '' });
  const [orderForm, setOrderForm] = useState({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });

  // Load Initial Data
  useEffect(() => {
    fetchDashboardMetrics();
    fetchProducts();
    fetchCustomers();
    fetchOrders();
  }, []);

  // Display alert banner helper
  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  // ----------------- DATA FETCHING -----------------
  const fetchDashboardMetrics = async () => {
    try {
      const data = await api.getDashboard();
      setMetrics(data);
    } catch (err) {
      showAlert('error', 'Failed to fetch dashboard metrics');
    }
  };

  const fetchProducts = async () => {
    try {
      const data = await api.getProducts();
      setProducts(data);
    } catch (err) {
      showAlert('error', 'Failed to fetch products');
    }
  };

  const fetchCustomers = async () => {
    try {
      const data = await api.getCustomers();
      setCustomers(data);
    } catch (err) {
      showAlert('error', 'Failed to fetch customers');
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (err) {
      showAlert('error', 'Failed to fetch orders');
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    await Promise.all([
      fetchDashboardMetrics(),
      fetchProducts(),
      fetchCustomers(),
      fetchOrders()
    ]);
    setLoading(false);
    showAlert('success', 'Data refreshed successfully');
  };

  // ----------------- PRODUCT CRUD HANDLERS -----------------
  const openProductModal = (mode, data = null) => {
    if (mode === 'edit' && data) {
      setProductForm({
        sku: data.sku,
        name: data.name,
        description: data.description || '',
        price: data.price,
        stock: data.stock.toString()
      });
    } else {
      setProductForm({ sku: '', name: '', description: '', price: '', stock: '0' });
    }
    setProductModal({ show: true, mode, data });
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (productModal.mode === 'create') {
        await api.createProduct({
          sku: productForm.sku,
          name: productForm.name,
          description: productForm.description || null,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock)
        });
        showAlert('success', `Product "${productForm.name}" created successfully`);
      } else {
        await api.updateProduct(productModal.data.id, {
          name: productForm.name,
          description: productForm.description || null,
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock)
        });
        showAlert('success', `Product "${productForm.name}" updated successfully`);
      }
      setProductModal({ show: false, mode: 'create', data: null });
      fetchProducts();
      fetchDashboardMetrics();
    } catch (err) {
      showAlert('error', err.message || 'Operation failed');
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete product "${name}"?`)) {
      try {
        await api.deleteProduct(id);
        showAlert('success', `Product "${name}" deleted`);
        fetchProducts();
        fetchDashboardMetrics();
      } catch (err) {
        showAlert('error', err.message || 'Failed to delete product');
      }
    }
  };

  // ----------------- CUSTOMER CRUD HANDLERS -----------------
  const openCustomerModal = (mode, data = null) => {
    if (mode === 'edit' && data) {
      setCustomerForm({
        name: data.name,
        email: data.email,
        phone: data.phone || ''
      });
    } else {
      setCustomerForm({ name: '', email: '', phone: '' });
    }
    setCustomerModal({ show: true, mode, data });
  };

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    try {
      if (customerModal.mode === 'create') {
        await api.createCustomer(customerForm);
        showAlert('success', `Customer "${customerForm.name}" registered`);
      } else {
        await api.updateCustomer(customerModal.data.id, customerForm);
        showAlert('success', `Customer "${customerForm.name}" updated`);
      }
      setCustomerModal({ show: false, mode: 'create', data: null });
      fetchCustomers();
      fetchDashboardMetrics();
    } catch (err) {
      showAlert('error', err.message || 'Operation failed');
    }
  };

  const handleDeleteCustomer = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete customer "${name}"? All associated orders will be deleted.`)) {
      try {
        await api.deleteCustomer(id);
        showAlert('success', `Customer "${name}" deleted`);
        fetchCustomers();
        fetchOrders();
        fetchDashboardMetrics();
      } catch (err) {
        showAlert('error', err.message || 'Failed to delete customer');
      }
    }
  };

  // ----------------- ORDER BUILDER HANDLERS -----------------
  const openOrderModal = () => {
    setOrderForm({ customer_id: '', items: [{ product_id: '', quantity: 1 }] });
    setOrderModal({ show: true });
  };

  const addOrderItemRow = () => {
    setOrderForm({
      ...orderForm,
      items: [...orderForm.items, { product_id: '', quantity: 1 }]
    });
  };

  const removeOrderItemRow = (index) => {
    const updated = orderForm.items.filter((_, i) => i !== index);
    setOrderForm({ ...orderForm, items: updated });
  };

  const handleOrderItemChange = (index, field, value) => {
    const updated = orderForm.items.map((item, i) => {
      if (i === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setOrderForm({ ...orderForm, items: updated });
  };

  const calculateOrderTotal = () => {
    return orderForm.items.reduce((total, item) => {
      const prod = products.find(p => p.id === parseInt(item.product_id));
      if (prod) {
        return total + (parseFloat(prod.price) * (parseInt(item.quantity) || 0));
      }
      return total;
    }, 0).toFixed(2);
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!orderForm.customer_id) {
      showAlert('error', 'Please select a customer');
      return;
    }

    // Client-side stock check first to save backend request if obvious
    for (const item of orderForm.items) {
      if (!item.product_id) {
        showAlert('error', 'All items must have a product selected');
        return;
      }
      const prod = products.find(p => p.id === parseInt(item.product_id));
      if (prod && prod.stock < item.quantity) {
        showAlert('error', `Insufficient stock for ${prod.name}. Available: ${prod.stock}, Requested: ${item.quantity}`);
        return;
      }
    }

    try {
      const payload = {
        customer_id: parseInt(orderForm.customer_id),
        items: orderForm.items.map(item => ({
          product_id: parseInt(item.product_id),
          quantity: parseInt(item.quantity)
        }))
      };
      await api.createOrder(payload);
      showAlert('success', 'Order created successfully and inventory updated');
      setOrderModal({ show: false });
      fetchOrders();
      fetchProducts();
      fetchDashboardMetrics();
    } catch (err) {
      showAlert('error', err.message || 'Failed to place order');
    }
  };

  const handleOrderStatusChange = async (id, newStatus) => {
    try {
      await api.updateOrderStatus(id, newStatus);
      showAlert('success', `Order status updated to ${newStatus}`);
      fetchOrders();
      fetchProducts();
      fetchDashboardMetrics();
    } catch (err) {
      showAlert('error', err.message || 'Failed to update order status');
    }
  };

  const handleDeleteOrder = async (id) => {
    if (window.confirm('Are you sure you want to delete this order? Associated inventory adjustments will revert if not cancelled already.')) {
      try {
        await api.deleteOrder(id);
        showAlert('success', 'Order deleted');
        fetchOrders();
        fetchProducts();
        fetchDashboardMetrics();
      } catch (err) {
        showAlert('error', err.message || 'Failed to delete order');
      }
    }
  };

  // ----------------- FILTERS -----------------
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
    c.email.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const filteredOrders = orders.filter(o => 
    o.customer_name.toLowerCase().includes(orderSearch.toLowerCase()) || 
    o.customer_email.toLowerCase().includes(orderSearch.toLowerCase()) ||
    o.id.toString().includes(orderSearch)
  );

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="brand-section">
          <div className="brand-logo">
            <Package />
          </div>
          <span className="brand-name">StockFlow</span>
        </div>
        
        <nav className="nav-menu">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard /> Dashboard
          </button>
          <button 
            className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package /> Products
          </button>
          <button 
            className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`}
            onClick={() => setActiveTab('customers')}
          >
            <Users /> Customers
          </button>
          <button 
            className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingCart /> Orders
          </button>
        </nav>
        
        <div className="sidebar-footer">
          StockFlow v1.0.0
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        {/* Header */}
        <header className="top-header">
          <div className="page-title">
            <h1>
              {activeTab === 'dashboard' && 'Operations Dashboard'}
              {activeTab === 'products' && 'Product Inventory'}
              {activeTab === 'customers' && 'Customers Directory'}
              {activeTab === 'orders' && 'Order Management'}
            </h1>
            <p>
              {activeTab === 'dashboard' && 'Overview of inventory statuses, revenue, and orders.'}
              {activeTab === 'products' && 'Manage your catalog, stock numbers, and pricing.'}
              {activeTab === 'customers' && 'View and update client accounts and details.'}
              {activeTab === 'orders' && 'Track client requests, place items, and manage fulfillment.'}
            </p>
          </div>
          
          <div className="header-actions">
            <button className="btn btn-secondary" onClick={refreshAll} disabled={loading}>
              <RefreshCw className={loading ? 'spin-anim' : ''} size={18} />
              Refresh
            </button>
            {activeTab === 'products' && (
              <button className="btn btn-primary" onClick={() => openProductModal('create')}>
                <Plus size={18} /> Add Product
              </button>
            )}
            {activeTab === 'customers' && (
              <button className="btn btn-primary" onClick={() => openCustomerModal('create')}>
                <Plus size={18} /> Add Customer
              </button>
            )}
            {activeTab === 'orders' && (
              <button className="btn btn-primary" onClick={openOrderModal}>
                <Plus size={18} /> Create Order
              </button>
            )}
          </div>
        </header>

        {/* Global Notification Banner */}
        {alert && (
          <div className={`alert-banner ${alert.type}`}>
            {alert.type === 'error' ? <AlertTriangle size={20} /> : <Info size={20} />}
            <span>{alert.message}</span>
          </div>
        )}

        {/* ----------------- DASHBOARD VIEW ----------------- */}
        {activeTab === 'dashboard' && (
          <div>
            {/* Stats Cards */}
            <div className="metrics-grid">
              <div className="glass-card metric-card">
                <div className="metric-info">
                  <h3>Total Revenue</h3>
                  <div className="metric-value">${parseFloat(metrics.total_revenue).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
                </div>
                <div className="metric-icon indigo">
                  <TrendingUp />
                </div>
              </div>

              <div className="glass-card metric-card">
                <div className="metric-info">
                  <h3>Active Orders</h3>
                  <div className="metric-value">{metrics.total_orders}</div>
                </div>
                <div className="metric-icon purple">
                  <ShoppingCart />
                </div>
              </div>

              <div className="glass-card metric-card">
                <div className="metric-info">
                  <h3>Total SKUs</h3>
                  <div className="metric-value">{metrics.total_products}</div>
                </div>
                <div className="metric-icon teal">
                  <Package />
                </div>
              </div>

              <div className="glass-card metric-card">
                <div className="metric-info">
                  <h3>Customers</h3>
                  <div className="metric-value">{metrics.total_customers}</div>
                </div>
                <div className="metric-icon blue">
                  <Users />
                </div>
              </div>
            </div>

            {/* Split Screen Dashboard Details */}
            <div className="dashboard-grid">
              {/* Recent Orders table */}
              <div className="glass-card">
                <h2 style={{ marginBottom: '1.25rem' }}>Recent Activity Logs</h2>
                {metrics.recent_orders.length === 0 ? (
                  <div className="empty-state">
                    <ShoppingCart />
                    <h3>No Recent Orders</h3>
                    <p>New transactions will show up here.</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {metrics.recent_orders.map(order => (
                          <tr key={order.id}>
                            <td style={{ fontWeight: 'bold' }}>#{order.id}</td>
                            <td>
                              <div>{order.customer_name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.customer_email}</div>
                            </td>
                            <td>{new Date(order.order_date).toLocaleDateString()}</td>
                            <td style={{ fontWeight: '600', color: 'var(--text-main)' }}>${parseFloat(order.total_price).toFixed(2)}</td>
                            <td>
                              <span className={`badge ${order.status.toLowerCase()}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Low Stock Warning Panel */}
              <div className="glass-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
                  <AlertTriangle style={{ color: 'var(--accent-orange)' }} />
                  <h2>Low Stock Warnings ({metrics.low_stock_count})</h2>
                </div>
                {metrics.low_stock_items.length === 0 ? (
                  <div className="empty-state" style={{ padding: '2rem' }}>
                    <Package />
                    <h3>All Stock Healthy</h3>
                    <p>No products are currently running low.</p>
                  </div>
                ) : (
                  <div className="low-stock-panel">
                    {metrics.low_stock_items.map(item => (
                      <div className="low-stock-item" key={item.id}>
                        <div className="low-stock-info">
                          <span className="low-stock-name">{item.name}</span>
                          <span className="low-stock-sku">SKU: {item.sku}</span>
                        </div>
                        <span className="low-stock-badge">
                          {item.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ----------------- PRODUCTS VIEW ----------------- */}
        {activeTab === 'products' && (
          <div className="glass-card">
            <div className="list-header-bar">
              <div className="search-input-wrapper">
                <Search />
                <input 
                  type="text" 
                  className="form-control search-control" 
                  placeholder="Search SKU or Product name..." 
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <Package />
                <h3>No Products Found</h3>
                <p>Add a product SKU to get started with catalog management.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product Name</th>
                      <th>Description</th>
                      <th>Price</th>
                      <th>Stock Level</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map(p => (
                      <tr key={p.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: '600', color: 'var(--accent-teal)' }}>{p.sku}</td>
                        <td style={{ fontWeight: '600' }}>{p.name}</td>
                        <td style={{ color: 'var(--text-muted)', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {p.description || '-'}
                        </td>
                        <td style={{ fontWeight: '500' }}>${parseFloat(p.price).toFixed(2)}</td>
                        <td>
                          <span className={`badge ${p.stock === 0 ? 'danger' : p.stock < 5 ? 'warning' : 'success'}`}>
                            {p.stock === 0 ? 'Out of Stock' : `${p.stock} Units`}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button className="action-btn edit" onClick={() => openProductModal('edit', p)}>
                              <Edit2 size={16} />
                            </button>
                            <button className="action-btn delete" onClick={() => handleDeleteProduct(p.id, p.name)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ----------------- CUSTOMERS VIEW ----------------- */}
        {activeTab === 'customers' && (
          <div className="glass-card">
            <div className="list-header-bar">
              <div className="search-input-wrapper">
                <Search />
                <input 
                  type="text" 
                  className="form-control search-control" 
                  placeholder="Search customer name or email..." 
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                />
              </div>
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="empty-state">
                <Users />
                <h3>No Customers Found</h3>
                <p>Register new customer profiles to start logging client orders.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email Address</th>
                      <th>Phone Number</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map(c => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: '600' }}>{c.name}</td>
                        <td>{c.email}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{c.phone || '-'}</td>
                        <td>
                          <div className="actions-cell">
                            <button className="action-btn edit" onClick={() => openCustomerModal('edit', c)}>
                              <Edit2 size={16} />
                            </button>
                            <button className="action-btn delete" onClick={() => handleDeleteCustomer(c.id, c.name)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ----------------- ORDERS VIEW ----------------- */}
        {activeTab === 'orders' && (
          <div className="glass-card">
            <div className="list-header-bar">
              <div className="search-input-wrapper">
                <Search />
                <input 
                  type="text" 
                  className="form-control search-control" 
                  placeholder="Search order ID or client info..." 
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="empty-state">
                <ShoppingCart />
                <h3>No Orders Found</h3>
                <p>Create new orders. System will automatically deduct product inventory.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer Details</th>
                      <th>Items Purchased</th>
                      <th>Total cost</th>
                      <th>Status Fulfillment</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td style={{ fontWeight: 'bold' }}>#{order.id}</td>
                        <td>
                          <div style={{ fontWeight: '600' }}>{order.customer_name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{order.customer_email}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            {order.items.map(item => (
                              <div key={item.id} style={{ fontSize: '0.85rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>{item.quantity}x</span> {item.product_name}{' '}
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({item.product_sku})</span>
                              </div>
                            ))}
                          </div>
                        </td>
                        <td style={{ fontWeight: '600' }}>${parseFloat(order.total_price).toFixed(2)}</td>
                        <td>
                          <select 
                            className="status-select" 
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td>
                          <button className="action-btn delete" onClick={() => handleDeleteOrder(order.id)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ----------------- MODALS ----------------- */}
      
      {/* Product Modal */}
      {productModal.show && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{productModal.mode === 'create' ? 'Register New SKU Product' : 'Modify Product Profile'}</h2>
              <button className="modal-close" onClick={() => setProductModal({ show: false, mode: 'create', data: null })}>
                <X />
              </button>
            </div>
            
            <form onSubmit={handleProductSubmit}>
              <div className="form-group">
                <label>Unique SKU Code</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  disabled={productModal.mode === 'edit'}
                  value={productForm.sku}
                  placeholder="e.g. LAPTOP-PRO-15"
                  onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Product Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={productForm.name}
                  placeholder="e.g. MacBook Pro 15-inch"
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  className="form-control" 
                  value={productForm.description}
                  placeholder="Additional specs or categories details..."
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Unit Price ($)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0.01" 
                    className="form-control" 
                    required 
                    value={productForm.price}
                    placeholder="299.99"
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Stock Qty</label>
                  <input 
                    type="number" 
                    min="0" 
                    className="form-control" 
                    required 
                    value={productForm.stock}
                    placeholder="100"
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setProductModal({ show: false, mode: 'create', data: null })}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {productModal.mode === 'create' ? 'Create SKU' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Modal */}
      {customerModal.show && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{customerModal.mode === 'create' ? 'Register New Customer Account' : 'Modify Customer Account'}</h2>
              <button className="modal-close" onClick={() => setCustomerModal({ show: false, mode: 'create', data: null })}>
                <X />
              </button>
            </div>
            
            <form onSubmit={handleCustomerSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  required 
                  value={customerForm.name}
                  placeholder="e.g. Bruce Wayne"
                  onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  required 
                  value={customerForm.email}
                  placeholder="e.g. bruce@wayne.corp"
                  onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Phone Number (Optional)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={customerForm.phone}
                  placeholder="e.g. +1 (555) 019-2834"
                  onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })}
                />
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setCustomerModal({ show: false, mode: 'create', data: null })}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {customerModal.mode === 'create' ? 'Create Customer' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order Modal (Multi-item Shop Cart Builder with Real-time Stock Val) */}
      {orderModal.show && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '640px' }}>
            <div className="modal-header">
              <h2>Build Shopping Order Cart</h2>
              <button className="modal-close" onClick={() => setOrderModal({ show: false })}>
                <X />
              </button>
            </div>
            
            <form onSubmit={handleOrderSubmit}>
              <div className="form-group">
                <label>Select Customer</label>
                <select 
                  className="form-control" 
                  required
                  value={orderForm.customer_id}
                  onChange={(e) => setOrderForm({ ...orderForm, customer_id: e.target.value })}
                >
                  <option value="">-- Choose client account --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Cart Items List</span>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addOrderItemRow}>
                    <Plus size={14} /> Add Row
                  </button>
                </label>
                
                <div className="order-items-builder">
                  {orderForm.items.map((item, index) => {
                    const selectedProd = products.find(p => p.id === parseInt(item.product_id));
                    const isOutOfStock = selectedProd && selectedProd.stock < item.quantity;
                    
                    return (
                      <div className="builder-row" key={index}>
                        {/* Select Product */}
                        <select 
                          className="form-control"
                          required
                          value={item.product_id}
                          onChange={(e) => handleOrderItemChange(index, 'product_id', e.target.value)}
                        >
                          <option value="">-- Select SKU product --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>
                              {p.name} (SKU: {p.sku}) — ${parseFloat(p.price).toFixed(2)} [Avail: {p.stock}]
                            </option>
                          ))}
                        </select>
                        
                        {/* Selected product unit price display */}
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                          {selectedProd ? `$${parseFloat(selectedProd.price).toFixed(2)}` : '$0.00'}
                        </div>

                        {/* Quantity */}
                        <input 
                          type="number" 
                          className="form-control" 
                          required
                          min="1"
                          style={{ borderColor: isOutOfStock ? 'var(--accent-red)' : '' }}
                          value={item.quantity}
                          onChange={(e) => handleOrderItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                        />

                        {/* Delete Row button */}
                        <button 
                          type="button" 
                          className="action-btn delete" 
                          disabled={orderForm.items.length === 1}
                          onClick={() => removeOrderItemRow(index)}
                        >
                          <X size={18} />
                        </button>
                        
                        {/* Validation Alert */}
                        {isOutOfStock && (
                          <div style={{ gridColumn: 'span 4', color: 'var(--accent-red)', fontSize: '0.8rem', marginTop: '0.2rem' }}>
                            ⚠ Cannot build order. Required: {item.quantity}, Only {selectedProd.stock} unit(s) are available in stock.
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="total-summary-row">
                <span>Estimated Total:</span>
                <span>${calculateOrderTotal()}</span>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setOrderModal({ show: false })}>
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={orderForm.items.some(item => {
                    const prod = products.find(p => p.id === parseInt(item.product_id));
                    return !item.product_id || (prod && prod.stock < item.quantity);
                  })}
                >
                  Confirm Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
