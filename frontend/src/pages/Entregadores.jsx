import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Entregadores() {
  const [entregadores, setEntregadores] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [mostraFormulario, setMostraFormulario] = useState(false);
  const [formData, setFormData] = useState({
    usuario_id: '',
    veiculo: '',
    placa: ''
  });
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setCarregando(true);
      const [entregadoresRes, usuariosRes] = await Promise.all([
        axios.get('/api/entregadores'),
        axios.get('/api/usuarios')
      ]);
      setEntregadores(entregadoresRes.data);
      setUsuarios(usuariosRes.data);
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

    if (!formData.usuario_id || !formData.veiculo || !formData.placa) {
      setErro('Usuário, Veículo e Placa são obrigatórios');
      return;
    }

    try {
      setEnviando(true);
      const response = await axios.post('/api/entregadores', {
        usuario_id: parseInt(formData.usuario_id),
        veiculo: formData.veiculo,
        placa: formData.placa
      });
      setEntregadores([...entregadores, response.data]);
      setFormData({ usuario_id: '', veiculo: '', placa: '' });
      setMostraFormulario(false);
    } catch (error) {
      console.error('Erro ao criar entregador:', error);
      setErro(error.response?.data?.erro || 'Erro ao criar entregador');
    } finally {
      setEnviando(false);
    }
  };

  const handleDeleteEntregador = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este entregador?')) {
      try {
        await axios.delete(`/api/entregadores/${id}`);
        setEntregadores(entregadores.filter(e => e.id !== id));
      } catch (error) {
        console.error('Erro ao deletar entregador:', error);
        setErro('Erro ao deletar entregador');
      }
    }
  };

  if (carregando) return <div className="loading">Carregando entregadores...</div>;

  return (
    <div className="entregadores-container">
      <div className="entregadores-header">
        <h1>🚚 Entregadores</h1>
        <button
          onClick={() => setMostraFormulario(!mostraFormulario)}
          className="btn-primary"
        >
          {mostraFormulario ? '✕ Cancelar' : '+ Novo Entregador'}
        </button>
      </div>
      {erro && <div className="error-message">{erro}</div>}

      {mostraFormulario && (
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="usuario_id">Usuário:</label>
            <select
              id="usuario_id"
              name="usuario_id"
              value={formData.usuario_id}
              onChange={handleChange}
              required
              disabled={enviando}
            >
              <option value="">Selecione um usuário</option>
              {usuarios.map(user => (
                <option key={user.id} value={user.id}>
                  {user.nome} ({user.email})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="veiculo">Veículo:</label>
            <input
              id="veiculo"
              type="text"
              name="veiculo"
              value={formData.veiculo}
              onChange={handleChange}
              required
              disabled={enviando}
            />
          </div>
          <div className="form-group">
            <label htmlFor="placa">Placa:</label>
            <input
              id="placa"
              type="text"
              name="placa"
              value={formData.placa}
              onChange={handleChange}
              required
              disabled={enviando}
            />
          </div>
          <button type="submit" disabled={enviando} className="btn-primary">
            {enviando ? 'Criando...' : 'Criar Entregador'}
          </button>
        </form>
      )}

      <div className="table-responsive">
        <table className="entregadores-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuário</th>
              <th>Veículo</th>
              <th>Placa</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {entregadores.length === 0 ? (
              <tr><td colSpan="5" className="text-center">Nenhum entregador encontrado</td></tr>
            ) : (
              entregadores.map(ent => (
                <tr key={ent.id}>
                  <td>#{ent.id}</td>
                  <td>{ent.usuario_nome || '-'}</td>
                  <td>{ent.veiculo}</td>
                  <td>{ent.placa}</td>
                  <td>
                    <button
                      onClick={() => handleDeleteEntregador(ent.id)}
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
