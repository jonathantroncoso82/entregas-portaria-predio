import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import '../styles/ReceivingPage.css';

const ReceivingPage = () => {
  const navigate = useNavigate();
  const [recebimentos, setRecebimentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRecebimentos();
  }, [page, statusFilter]);

  const fetchRecebimentos = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 10);
      if (statusFilter) params.append('status', statusFilter);

      const response = await apiClient.get(`/recebimentos?${params.toString()}`);
      setRecebimentos(response.data.data);
      setTotalPages(response.data.pagination.pages);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar recebimentos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este recebimento?')) {
      try {
        await apiClient.delete(`/recebimentos/${id}`);
        fetchRecebimentos();
      } catch (err) {
        setError('Erro ao deletar recebimento');
        console.error(err);
      }
    }
  };

  const handleStatusChange = (status) => {
    setStatusFilter(status);
    setPage(1);
  };

  const filteredRecebimentos = recebimentos.filter(r =>
    r.numero_recebimento.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="receiving-page">
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Recebimentos</h1>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/receiving/new')}
          >
            + Novo Recebimento
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filters">
          <input
            type="text"
            placeholder="Buscar por número de recebimento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="filter-select"
          >
            <option value="">Todos os status</option>
            <option value="pendente">Pendente</option>
            <option value="recebido">Recebido</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>

        {loading ? (
          <div className="loading">Carregando...</div>
        ) : filteredRecebimentos.length === 0 ? (
          <div className="empty-state">Nenhum recebimento encontrado</div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Data</th>
                    <th>Status</th>
                    <th>Observações</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecebimentos.map((recebimento) => (
                    <tr key={recebimento.id}>
                      <td>{recebimento.numero_recebimento}</td>
                      <td>{new Date(recebimento.data_recebimento).toLocaleDateString('pt-BR')}</td>
                      <td>
                        <StatusBadge status={recebimento.status} />
                      </td>
                      <td>{recebimento.observacoes || '-'}</td>
                      <td className="actions">
                        <button
                          className="btn btn-sm btn-info"
                          onClick={() => navigate(`/receiving/${recebimento.id}`)}
                        >
                          Ver
                        </button>
                        <button
                          className="btn btn-sm btn-warning"
                          onClick={() => navigate(`/receiving/${recebimento.id}/edit`)}
                        >
                          Editar
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(recebimento.id)}
                        >
                          Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="btn btn-sm"
              >
                Anterior
              </button>
              <span>Página {page} de {totalPages}</span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="btn btn-sm"
              >
                Próxima
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ReceivingPage;
