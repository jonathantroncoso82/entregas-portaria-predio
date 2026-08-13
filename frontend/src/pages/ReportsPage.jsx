import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ReportsPage.css';

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('deliveries-by-product');
  const [reportData, setReportData] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    action: '',
    entityType: ''
  });

  useEffect(() => {
    if (activeTab === 'deliveries-by-product') {
      fetchDeliveriesByProduct();
    } else if (activeTab === 'audit-logs') {
      fetchAuditLogs();
    }
  }, [activeTab, filters]);

  const fetchDeliveriesByProduct = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`/api/reports/deliveries/by-product?${params}`);
      setReportData(response.data.data || []);
    } catch (error) {
      console.error('Error fetching deliveries by product report:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.action) params.append('action', filters.action);
      if (filters.entityType) params.append('entityType', filters.entityType);

      const response = await axios.get(`/api/reports/audit-logs?${params}`);
      setAuditLogs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await axios.get(`/api/reports/deliveries/export/csv?${params}`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `deliveries_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error('Error exporting CSV:', error);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="reports-page">
      <h1>Reports</h1>

      <div className="tabs">
        <button
          className={`tab ${activeTab === 'deliveries-by-product' ? 'active' : ''}`}
          onClick={() => setActiveTab('deliveries-by-product')}
        >
          Deliveries by Product
        </button>
        <button
          className={`tab ${activeTab === 'audit-logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit-logs')}
        >
          Audit Logs
        </button>
      </div>

      {activeTab === 'deliveries-by-product' && (
        <div className="report-section">
          <div className="filters">
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              placeholder="Start Date"
            />
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              placeholder="End Date"
            />
            <button className="export-btn" onClick={handleExportCSV}>
              Export to CSV
            </button>
          </div>

          {loading && <p>Loading...</p>}

          <table className="report-table">
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Delivery Count</th>
                <th>Total Quantity</th>
                <th>Total Amount</th>
                <th>Avg Unit Price</th>
              </tr>
            </thead>
            <tbody>
              {reportData.map(row => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.name}</td>
                  <td>{row.sku}</td>
                  <td>{row.delivery_count || 0}</td>
                  <td>{row.total_quantity_delivered || 0}</td>
                  <td>${row.total_amount?.toFixed(2) || '0.00'}</td>
                  <td>${row.avg_unit_price?.toFixed(2) || '0.00'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'audit-logs' && (
        <div className="report-section">
          <div className="filters">
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              placeholder="Start Date"
            />
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              placeholder="End Date"
            />
            <input
              type="text"
              name="action"
              value={filters.action}
              onChange={handleFilterChange}
              placeholder="Filter by action"
            />
            <input
              type="text"
              name="entityType"
              value={filters.entityType}
              onChange={handleFilterChange}
              placeholder="Filter by entity type"
            />
          </div>

          {loading && <p>Loading...</p>}

          <table className="report-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>User ID</th>
                <th>Action</th>
                <th>Entity Type</th>
                <th>Entity ID</th>
                <th>IP Address</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map(log => (
                <tr key={log.id}>
                  <td>{log.id}</td>
                  <td>{log.user_id || '-'}</td>
                  <td>{log.action}</td>
                  <td>{log.entity_type}</td>
                  <td>{log.entity_id || '-'}</td>
                  <td>{log.ip_address}</td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
