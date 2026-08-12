import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function NovaEntrega() {
  const [formData, setFormData] = useState({
    entregador_id: '',
    destinatario_id: '',
    status: 'pendente',
    data_entrega: ''
  });
  const [entregadores, setEntregadores] = useState([]);
  const [destinatarios, setDestinatarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setCarregando(true);
      const [entregadoresRes, destinatariosRes] = await Promise.all([
        axios.get('/api/entregadores'),
        axios.get('/api/destinatarios')
      ]);
      setEntregadores(entregadoresRes.data);
      setDestinatarios(destinatariosRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setErro('Erro ao carregar dados');
    } finally {
      setCarregando(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (!formData.entregador_id || !formData.destinatario_id) {
      setErro('Entregador e Destinatário são obrigatórios');
      return;
    }

    try {
      setEnviando(true);
      await axios.post('/api/entregas', {
        entregador_id: parseInt(formData.entregador_id),
        destinatario_id: parseInt(formData.destinatario_id),
        status: formData.status,
        data_entrega: formData.data_entrega || null
      });
      navigate('/entregas');
    } catch (error) {
      console.error('Erro ao criar entrega:', error);
      setErro(error.response?.data?.erro || 'Erro ao criar entrega');
    } finally {
      setEnviando(false);
    }
  };

  if (carregando) return <div className="loading">Carregando...</div>;

  return (
    <div className="form-container">
      <h1>📦 Nova Entrega</h1>
      {erro && <div className="error-message">{erro}</div>}
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label htmlFor="entregador_id">Entregador:</label>
          <select
            id="entregador_id"
            name="entregador_id"
            value={formData.entregador_id}
            onChange={handleChange}
            required
            disabled={enviando}
          >
            <option value="">Selecione um entregador</option>
            {entregadores.map(ent => (
              <option key={ent.id} value={ent.id}>
                {ent.usuario_nome || `Entregador ${ent.id}`} - {ent.placa}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="destinatario_id">Destinatário:</label>
          <select
            id="destinatario_id"
            name="destinatario_id"
            value={formData.destinatario_id}
            onChange={handleChange}
            required
            disabled={enviando}
          >
            <option value="">Selecione um destinatário</option>
            {destinatarios.map(dest => (
              <option key={dest.id} value={dest.id}>
                {dest.nome} - {dest.endereco}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="status">Status:</label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            disabled={enviando}
          >
            <option value="pendente">Pendente</option>
            <option value="entregue">Entregue</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="data_entrega">Data de Entrega:</label>
          <input
            id="data_entrega"
            type="date"
            name="data_entrega"
            value={formData.data_entrega}
            onChange={handleChange}
            disabled={enviando}
          />
        </div>
        <button type="submit" disabled={enviando} className="btn-primary">
          {enviando ? 'Criando...' : 'Criar Entrega'}
        </button>
      </form>
    </div>
  );
}
