import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './QueriesPage.css';

const QueriesPage = () => {
  const [activeTab, setActiveTab] = useState('deliveries');
  const [deliveries, setDeliveries] = useState([]);
  const [receivings, setReceivings] = useState([]);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (activeTab === 'deliveries') {
      fetchDeliveries();
    } else {
      fetchReceivings();
    }
  }, [activeTab, filters]);

  const fetchDeliveries = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`/api/queries/deliveries?${params}`);
      setDeliveries(response.data.data || []);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceivings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`/api/queries/receivings?${params}`);
      setReceivings(response.data.data || []);
    } catch (error) {
      console.error('Error fetching receivings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveryDetails = async (id) => {
    try {
      const response = await axios.get(`/api/queries/deliveries/${id}`);
      setSelectedDelivery(response.data.data);
    } catch (error) {
      console.error('Error fetching delivery details:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleViewDetails = (id) => {
    fetchDeliveryDetails(id);
  };

  return (
    <div className="queries-page">
      <h1>Queries</h1>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'deliveries' ? 'active' : ''}`}
          onClick={() => setActiveTab('deliveries')}
        >
          Deliveries
        </button>
        <button
          className={`tab ${activeTab === 'receivings' ? 'active' : ''}`}
          onClick={() => setActiveTab('receivings')}
        >
          Receivings
        </button>
      </div>

      <div className="filters">
        <input
          type="text"
          name="status"
          placeholder="Filter by status"
          value={filters.status}
          onChange={handleFilterChange}
        />
        <input
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleFilterChange}
        />
        <input
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleFilterChange}
        />
      </div>

      {loading && <p>Loading...</p>}

      {activeTab === 'deliveries' && (
        <div className="deliveries-section">
          <h2>Deliveries</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Delivery Number</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total Amount</th>
                <th>Items</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map(delivery => (
                <tr key={delivery.id}>
                  <td>{delivery.delivery_number}</td>
                  <td>{new Date(delivery.delivery_date).toLocaleDateString()}</td>
                  <td><span className={`status ${delivery.status}`}>{delivery.status}</span></td>
                  <td>${delivery.total_amount?.toFixed(2) || '0.00'}</td>
                  <td>{delivery.item_count || 0}</td>
                  <td>
                    <button onClick={() => handleViewDetails(delivery.id)}>View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'receivings' && (
        <div className="receivings-section">
          <h2>Receivings</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Receiving Number</th>
                <th>Date</th>
                <th>Status</th>
                <th>Total Amount</th>
                <th>Items</th>
              </tr>
            </thead>
            <tbody>
              {receivings.map(receiving => (
                <tr key={receiving.id}>
                  <td>{receiving.receiving_number}</td>
                  <td>{new Date(receiving.receiving_date).toLocaleDateString()}</td>
                  <td><span className={`status ${receiving.status}`}>{receiving.status}</span></td>
                  <td>${receiving.total_amount?.toFixed(2) || '0.00'}</td>
                  <td>{receiving.item_count || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedDelivery && (
        <div className="modal">
          <div className="modal-content">
            <span className="close" onClick={() => setSelectedDelivery(null)}>&times;</span>
            <h2>Delivery Details</h2>
            <p><strong>Delivery Number:</strong> {selectedDelivery.delivery_number}</p>
            <p><strong>Date:</strong> {new Date(selectedDelivery.delivery_date).toLocaleDateString()}</p>
            <p><strong>Status:</strong> {selectedDelivery.status}</p>
            <p><strong>Total Amount:</strong> ${selectedDelivery.total_amount?.toFixed(2) || '0.00'}</p>
            <h3>Items</h3>
            <table className="items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedDelivery.items?.map(item => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.sku}</td>
                    <td>{item.quantity_delivered}</td>
                    <td>${item.unit_price?.toFixed(2) || '0.00'}</td>
                    <td>${item.line_total?.toFixed(2) || '0.00'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueriesPage;
