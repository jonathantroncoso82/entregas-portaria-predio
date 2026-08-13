import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import '../styles/ReceivingDetailsPage.css';

const ReceivingDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recebimento, setRecebimento] = useState(null);
  const [itens, setItens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [newItem, setNewItem] = useState({
    descricao: '',
    quantidade: '',
    unidade: 'un',
    valor_unitario: '',
    valor_total: ''
  });

  useEffect(() => {
    fetchRecebimento();
  }, [id]);

  const fetchRecebimento = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/recebimentos/${id}`);
      setRecebimento(response.data);
      setItens(response.data.itens || []);
      setEditData(response.data);
      setError(null);
    } catch (err) {
      setError('Erro ao carregar recebimento');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveEdit = async () => {
    try {
      await apiClient.put(`/recebimentos/${id}`, {
        numero_recebimento: editData.numero_recebimento,
        data_recebimento: editData.data_recebimento,
        status: editData.status,
        observacoes: editData.observacoes
      });
      setRecebimento(editData);
      setIsEditing(false);
      setError(null);
    } catch (err) {
      setError('Erro ao atualizar recebimento');
      console.error(err);
    }
  };

  const handleAddItem = async () => {
    if (!newItem.descricao || !newItem.quantidade || !newItem.unidade) {
      setError('Preencha todos os campos obrigatórios do item');
      return;
    }

    try {
      const response = await apiClient.post('/itens-recebimento', {
        recebimento_id: parseInt(id),
        descricao: newItem.descricao,
        quantidade: parseInt(newItem.quantidade),
        unidade: newItem.unidade,
        valor_unitario: newItem.valor_unitario ? parseFloat(newItem.valor_unitario) : null,
        valor_total: newItem.valor_total ? parseFloat(newItem.valor_total) : null,
        status: 'pendente'
      });

      setItens([...itens, response.data]);
      setNewItem({
        descricao: '',
        quantidade: '',
        unidade: 'un',
        valor_unitario: '',
        valor_total: ''
      });
      setError(null);
    } catch (err) {
      setError('Erro ao adicionar item');
      console.error(err);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Tem certeza que deseja deletar este item?')) {
      try {
        await apiClient.delete(`/itens-recebimento/${itemId}`);
        setItens(itens.filter(item => item.id !== itemId));
      } catch (err) {
        setError('Erro ao deletar item');
        console.error(err);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Tem certeza que deseja deletar este recebimento? Todos os itens também serão deletados.')) {
      try {
        await apiClient.delete(`/recebimentos/${id}`);
        navigate('/receiving');
      } catch (err) {
        setError('Erro ao deletar recebimento');
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="receiving-details-page">
        <Navbar />
        <div className="container">
          <div className="loading">Carregando...</div>
        </div>
      </div>
    );
  }

  if (!recebimento) {
    return (
      <div className="receiving-details-page">
        <Navbar />
        <div className="container">
          <div className="alert alert-error">Recebimento não encontrado</div>
          <button onClick={() => navigate('/receiving')} className="btn btn-primary">
            Voltar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="receiving-details-page">
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Detalhes do Recebimento</h1>
          <div className="header-actions">
            <button
              onClick={() => navigate('/receiving')}
              className="btn btn-secondary"
            >
              Voltar
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="btn btn-warning"
            >
              {isEditing ? 'Cancelar' : 'Editar'}
            </button>
            <button
              onClick={handleDelete}
              className="btn btn-danger"
            >
              Deletar
            </button>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="details-card">
          <div className="details-header">
            <div className="detail-item">
              <label>Número do Recebimento</label>
              {isEditing ? (
                <input
                  type="text"
                  name="numero_recebimento"
                  value={editData.numero_recebimento}
                  onChange={handleEditChange}
                  className="form-input"
                />
              ) : (
                <p>{recebimento.numero_recebimento}</p>
              )}
            </div>
            <div className="detail-item">
              <label>Status</label>
              {isEditing ? (
                <select
                  name="status"
                  value={editData.status}
                  onChange={handleEditChange}
                  className="form-input"
                >
                  <option value="pendente">Pendente</option>
                  <option value="recebido">Recebido</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              ) : (
                <StatusBadge status={recebimento.status} />
              )}
            </div>
            <div className="detail-item">
              <label>Data do Recebimento</label>
              {isEditing ? (
                <input
                  type="date"
                  name="data_recebimento"
                  value={editData.data_recebimento?.split('T')[0]}
                  onChange={handleEditChange}
                  className="form-input"
                />
              ) : (
                <p>{new Date(recebimento.data_recebimento).toLocaleDateString('pt-BR')}</p>
              )}
            </div>
          </div>

          <div className="details-body">
            <div className="detail-item full-width">
              <label>Observações</label>
              {isEditing ? (
                <textarea
                  name="observacoes"
                  value={editData.observacoes || ''}
                  onChange={handleEditChange}
                  className="form-input"
                  rows="3"
                />
              ) : (
                <p>{recebimento.observacoes || '-'}</p>
              )}
            </div>
          </div>

          {isEditing && (
            <div className="details-actions">
              <button
                onClick={handleSaveEdit}
                className="btn btn-primary"
              >
                Salvar Alterações
              </button>
            </div>
          )}
        </div>

        <div className="items-section">
          <h2>Itens do Recebimento</h2>

          {itens.length > 0 ? (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Descrição</th>
                    <th>Quantidade</th>
                    <th>Unidade</th>
                    <th>Valor Unitário</th>
                    <th>Valor Total</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {itens.map((item) => (
                    <tr key={item.id}>
                      <td>{item.descricao}</td>
                      <td>{item.quantidade}</td>
                      <td>{item.unidade}</td>
                      <td>{item.valor_unitario ? `R$ ${item.valor_unitario.toFixed(2)}` : '-'}</td>
                      <td>{item.valor_total ? `R$ ${item.valor_total.toFixed(2)}` : '-'}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="btn btn-sm btn-danger"
                        >
                          Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">Nenhum item adicionado</div>
          )}

          <div className="add-item-form">
            <h3>Adicionar Novo Item</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Descrição *</label>
                <input
                  type="text"
                  value={newItem.descricao}
                  onChange={(e) => setNewItem({ ...newItem, descricao: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Quantidade *</label>
                <input
                  type="number"
                  value={newItem.quantidade}
                  onChange={(e) => setNewItem({ ...newItem, quantidade: e.target.value })}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Unidade *</label>
                <select
                  value={newItem.unidade}
                  onChange={(e) => setNewItem({ ...newItem, unidade: e.target.value })}
                  className="form-input"
                >
                  <option value="un">Unidade</option>
                  <option value="kg">Kg</option>
                  <option value="l">Litro</option>
                  <option value="m">Metro</option>
                  <option value="m2">Metro Quadrado</option>
                </select>
              </div>
              <div className="form-group">
                <label>Valor Unitário</label>
                <input
                  type="number"
                  value={newItem.valor_unitario}
                  onChange={(e) => setNewItem({ ...newItem, valor_unitario: e.target.value })}
                  step="0.01"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Valor Total</label>
                <input
                  type="number"
                  value={newItem.valor_total}
                  onChange={(e) => setNewItem({ ...newItem, valor_total: e.target.value })}
                  step="0.01"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="btn btn-primary"
                >
                  Adicionar Item
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceivingDetailsPage;
