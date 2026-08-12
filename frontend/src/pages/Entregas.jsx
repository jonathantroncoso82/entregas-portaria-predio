import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Entregas() {
  const [entregas, setEntregas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');

  useEffect(() => {
    carregarEntregas();
  }, []);

  const carregarEntregas = async () => {
    try {
      setCarregando(true);
      const response = await axios.get('/api/entregas');
      setEntregas(response.data);
    } catch (error) {
      console.error('Erro ao carregar entregas:', error);
      setErro('Erro ao carregar entregas');
    } finally {
      setCarregando(false);
    }
  };

  const handleDeleteEntrega = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar esta entrega?')) {
      try {
        await axios.delete(`/api/entregas/${id}`);
        setEntregas(entregas.filter(e => e.id !== id));
      } catch (error) {
        console.error('Erro ao deletar entrega:', error);
        setErro('Erro ao deletar entrega');
      }
    }
  };

  const handleStatusChange = async (id, novoStatus) => {
    try {
      await axios.put(`/api/entregas/${id}`, { status: novoStatus });
      setEntregas(entregas.map(e => e.id === id ? { ...e, status: novoStatus } : e));
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      setErro('Erro ao atualizar status');
    }
  };

  const entregasFiltradas = filtroStatus === 'todos'
    ? entregas
    : entregas.filter(e => e.status === filtroStatus);

  if (carregando) return <div className="loading">Carregando entregas...</div>;

  return (
    <div className="entregas-container">
      <div className="entregas-header">
        <h1>📦 Entregas</h1>
        <Link to="/entregas/nova" className="btn-primary">+ Nova Entrega</Link>
      </div>
      {erro && <div className="error-message">{erro}</div>}
      <div className="filter-group">
        <label>Filtrar por status:</label>
        <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
          <option value="todos">Todos</option>
          <option value="pendente">Pendente</option>
          <option value="entregue">Entregue</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </div>
      <div className="table-responsive">
        <table className="entregas-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Entregador</th>
              <th>Destinatário</th>
              <th>Status</th>
              <th>Data Entrega</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {entregasFiltradas.length === 0 ? (
              <tr><td colSpan="6" className="text-center">Nenhuma entrega encontrada</td></tr>
            ) : (
              entregasFiltradas.map(entrega => (
                <tr key={entrega.id}>
                  <td>#{entrega.id}</td>
                  <td>{entrega.entregador_nome || '-'}</td>
                  <td>{entrega.destinatario_nome || '-'}</td>
                  <td>
                    <select
                      value={entrega.status}
                      onChange={(e) => handleStatusChange(entrega.id, e.target.value)}
                      className={`status-select status-${entrega.status}`}
                    >
                      <option value="pendente">Pendente</option>
                      <option value="entregue">Entregue</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </td>
                  <td>{entrega.data_entrega ? new Date(entrega.data_entrega).toLocaleDateString('pt-BR') : '-'}</td>
                  <td>
                    <button
                      onClick={() => handleDeleteEntrega(entrega.id)}
                      className="btn-danger btn-small"
                    >
                      Deletar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
