import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Destinatarios() {
  const [destinatarios, setDestinatarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [mostraFormulario, setMostraFormulario] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    endereco: '',
    telefone: '',
    email: ''
  });
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    carregarDestinatarios();
  }, []);

  const carregarDestinatarios = async () => {
    try {
      setCarregando(true);
      const response = await axios.get('/api/destinatarios');
      setDestinatarios(response.data);
    } catch (error) {
      console.error('Erro ao carregar destinatários:', error);
      setErro('Erro ao carregar destinatários');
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

    if (!formData.nome || !formData.endereco) {
      setErro('Nome e Endereço são obrigatórios');
      return;
    }

    try {
      setEnviando(true);
      const response = await axios.post('/api/destinatarios', formData);
      setDestinatarios([...destinatarios, response.data]);
      setFormData({ nome: '', endereco: '', telefone: '', email: '' });
      setMostraFormulario(false);
    } catch (error) {
      console.error('Erro ao criar destinatário:', error);
      setErro(error.response?.data?.erro || 'Erro ao criar destinatário');
    } finally {
      setEnviando(false);
    }
  };

  const handleDeleteDestinatario = async (id) => {
    if (window.confirm('Tem certeza que deseja deletar este destinatário?')) {
      try {
        await axios.delete(`/api/destinatarios/${id}`);
        setDestinatarios(destinatarios.filter(d => d.id !== id));
      } catch (error) {
        console.error('Erro ao deletar destinatário:', error);
        setErro('Erro ao deletar destinatário');
      }
    }
  };

  if (carregando) return <div className="loading">Carregando destinatários...</div>;

  return (
    <div className="destinatarios-container">
      <div className="destinatarios-header">
        <h1>👥 Destinatários</h1>
        <button
          onClick={() => setMostraFormulario(!mostraFormulario)}
          className="btn-primary"
        >
          {mostraFormulario ? '✕ Cancelar' : '+ Novo Destinatário'}
        </button>
      </div>
      {erro && <div className="error-message">{erro}</div>}

      {mostraFormulario && (
        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="nome">Nome:</label>
            <input
              id="nome"
              type="text"
              name="nome"
              value={formData.nome}
              onChange={handleChange}
              required
              disabled={enviando}
            />
          </div>
          <div className="form-group">
            <label htmlFor="endereco">Endereço:</label>
            <input
              id="endereco"
              type="text"
              name="endereco"
              value={formData.endereco}
              onChange={handleChange}
              required
              disabled={enviando}
            />
          </div>
          <div className="form-group">
            <label htmlFor="telefone">Telefone:</label>
            <input
              id="telefone"
              type="tel"
              name="telefone"
              value={formData.telefone}
              onChange={handleChange}
              disabled={enviando}
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={enviando}
            />
          </div>
          <button type="submit" disabled={enviando} className="btn-primary">
            {enviando ? 'Criando...' : 'Criar Destinatário'}
          </button>
        </form>
      )}

      <div className="table-responsive">
        <table className="destinatarios-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Endereço</th>
              <th>Telefone</th>
              <th>Email</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {destinatarios.length === 0 ? (
              <tr><td colSpan="6" className="text-center">Nenhum destinatário encontrado</td></tr>
            ) : (
              destinatarios.map(dest => (
                <tr key={dest.id}>
                  <td>#{dest.id}</td>
                  <td>{dest.nome}</td>
                  <td>{dest.endereco}</td>
                  <td>{dest.telefone || '-'}</td>
                  <td>{dest.email || '-'}</td>
                  <td>
                    <button
                      onClick={() => handleDeleteDestinatario(dest.id)}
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
