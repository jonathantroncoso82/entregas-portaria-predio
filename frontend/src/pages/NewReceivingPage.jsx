import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../api/client';
import Navbar from '../components/Navbar';
import '../styles/NewReceivingPage.css';

const NewReceivingPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [carriers, setCarriers] = useState([]);
  const [itens, setItens] = useState([]);
  const [formData, setFormData] = useState({
    numero_recebimento: '',
    data_recebimento: new Date().toISOString().split('T')[0],
    building_id: '',
    fornecedor_id: '',
    status: 'pendente',
    observacoes: ''
  });
  const [itemForm, setItemForm] = useState({
    descricao: '',
    quantidade: '',
    unidade: 'un',
    valor_unitario: '',
    valor_total: ''
  });

  useEffect(() => {
    fetchBuildings();
    fetchCarriers();
  }, []);

  const fetchBuildings = async () => {
    try {
      const response = await apiClient.get('/buildings');
      setBuildings(response.data.data || response.data);
    } catch (err) {
      console.error('Erro ao carregar edifícios:', err);
    }
  };

  const fetchCarriers = async () => {
    try {
      const response = await apiClient.get('/carriers');
      setCarriers(response.data.data || response.data);
    } catch (err) {
      console.error('Erro ao carregar transportadoras:', err);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    setItemForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddItem = () => {
    if (!itemForm.descricao || !itemForm.quantidade || !itemForm.unidade) {
      setError('Preencha todos os campos do item');
      return;
    }

    const novoItem = {
      ...itemForm,
      quantidade: parseInt(itemForm.quantidade),
      valor_unitario: itemForm.valor_unitario ? parseFloat(itemForm.valor_unitario) : null,
      valor_total: itemForm.valor_total ? parseFloat(itemForm.valor_total) : null
    };

    setItens([...itens, { ...novoItem, tempId: Date.now() }]);
    setItemForm({
      descricao: '',
      quantidade: '',
      unidade: 'un',
      valor_unitario: '',
      valor_total: ''
    });
    setError(null);
  };

  const handleRemoveItem = (tempId) => {
    setItens(itens.filter(item => item.tempId !== tempId));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.numero_recebimento || !formData.building_id) {
      setError('Preencha todos os campos obrigatórios');
      return;
    }

    if (itens.length === 0) {
      setError('Adicione pelo menos um item ao recebimento');
      return;
    }

    try {
      setLoading(true);

      // Criar recebimento
      const recebimentoResponse = await apiClient.post('/recebimentos', {
        numero_recebimento: formData.numero_recebimento,
        data_recebimento: formData.data_recebimento,
        building_id: parseInt(formData.building_id),
        fornecedor_id: formData.fornecedor_id ? parseInt(formData.fornecedor_id) : null,
        status: formData.status,
        observacoes: formData.observacoes
      });

      const recebimentoId = recebimentoResponse.data.id;

      // Criar itens
      for (const item of itens) {
        await apiClient.post('/itens-recebimento', {
          recebimento_id: recebimentoId,
          descricao: item.descricao,
          quantidade: item.quantidade,
          unidade: item.unidade,
          valor_unitario: item.valor_unitario,
          valor_total: item.valor_total,
          status: 'pendente'
        });
      }

      navigate(`/receiving/${recebimentoId}`);
    } catch (err) {
      setError('Erro ao criar recebimento');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-receiving-page">
      <Navbar />
      <div className="container">
        <div className="page-header">
          <h1>Novo Recebimento</h1>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-section">
            <h2>Informações do Recebimento</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Número do Recebimento *</label>
                <input
                  type="text"
                  name="numero_recebimento"
                  value={formData.numero_recebimento}
                  onChange={handleFormChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Data do Recebimento *</label>
                <input
                  type="date"
                  name="data_recebimento"
                  value={formData.data_recebimento}
                  onChange={handleFormChange}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Edifício *</label>
                <select
                  name="building_id"
                  value={formData.building_id}
                  onChange={handleFormChange}
                  required
                  className="form-input"
                >
                  <option value="">Selecione um edifício</option>
                  {buildings.map(building => (
                    <option key={building.id} value={building.id}>
                      {building.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Fornecedor</label>
                <select
                  name="fornecedor_id"
                  value={formData.fornecedor_id}
                  onChange={handleFormChange}
                  className="form-input"
                >
                  <option value="">Selecione um fornecedor</option>
                  {carriers.map(carrier => (
                    <option key={carrier.id} value={carrier.id}>
                      {carrier.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleFormChange}
                  className="form-input"
                >
                  <option value="pendente">Pendente</option>
                  <option value="recebido">Recebido</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
              <div className="form-group full-width">
                <label>Observações</label>
                <textarea
                  name="observacoes"
                  value={formData.observacoes}
                  onChange={handleFormChange}
                  className="form-input"
                  rows="3"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h2>Itens do Recebimento</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Descrição *</label>
                <input
                  type="text"
                  name="descricao"
                  value={itemForm.descricao}
                  onChange={handleItemChange}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Quantidade *</label>
                <input
                  type="number"
                  name="quantidade"
                  value={itemForm.quantidade}
                  onChange={handleItemChange}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Unidade *</label>
                <select
                  name="unidade"
                  value={itemForm.unidade}
                  onChange={handleItemChange}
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
                  name="valor_unitario"
                  value={itemForm.valor_unitario}
                  onChange={handleItemChange}
                  step="0.01"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Valor Total</label>
                <input
                  type="number"
                  name="valor_total"
                  value={itemForm.valor_total}
                  onChange={handleItemChange}
                  step="0.01"
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="btn btn-secondary"
                >
                  Adicionar Item
                </button>
              </div>
            </div>

            {itens.length > 0 && (
              <div className="items-list">
                <h3>Itens Adicionados</h3>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Descrição</th>
                      <th>Quantidade</th>
                      <th>Unidade</th>
                      <th>Valor Unitário</th>
                      <th>Valor Total</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map((item) => (
                      <tr key={item.tempId}>
                        <td>{item.descricao}</td>
                        <td>{item.quantidade}</td>
                        <td>{item.unidade}</td>
                        <td>{item.valor_unitario ? `R$ ${item.valor_unitario.toFixed(2)}` : '-'}</td>
                        <td>{item.valor_total ? `R$ ${item.valor_total.toFixed(2)}` : '-'}</td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item.tempId)}
                            className="btn btn-sm btn-danger"
                          >
                            Remover
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/receiving')}
              className="btn btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Criando...' : 'Criar Recebimento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewReceivingPage;
