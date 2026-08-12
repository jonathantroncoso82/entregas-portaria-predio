import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

const inputStyle = {
  width: '100%',
  padding: '8px 12px',
  border: '1px solid #CBD5E0',
  borderRadius: '6px',
  fontSize: '0.95rem',
  outline: 'none',
  marginTop: '4px',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.85rem',
  fontWeight: 600,
  color: '#4A5568',
  marginBottom: '2px',
};

const fieldStyle = { marginBottom: '16px' };

export default function NovaEntregaPage() {
  const navigate = useNavigate();
  const [destinatarios, setDestinatarios] = useState([]);
  const [entregadores, setEntregadores] = useState([]);
  const [form, setForm] = useState({
    destinatario_id: '',
    entregador_id: '',
    descricao_produto: '',
    quantidade: 1,
    volume: '',
    transportadora: '',
    codigo_rastreio: '',
    observacoes: '',
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api.get('/api/destinatarios').then(setDestinatarios).catch(console.error);
    api.get('/api/entregadores').then(setEntregadores).catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    if (!form.destinatario_id || !form.descricao_produto) {
      setErro('Destinatário e descrição do produto são obrigatórios.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/entregas', {
        ...form,
        destinatario_id: parseInt(form.destinatario_id, 10),
        entregador_id: form.entregador_id ? parseInt(form.entregador_id, 10) : null,
        quantidade: parseInt(form.quantidade, 10) || 1,
      });
      navigate('/entregas');
    } catch (err) {
      setErro(err.message || 'Erro ao registrar entrega.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px', color: '#1A202C' }}>
        Registrar Nova Entrega
      </h1>

      <form
        onSubmit={handleSubmit}
        style={{
          background: '#fff',
          borderRadius: '10px',
          padding: '28px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
          maxWidth: '640px',
        }}
      >
        {erro && (
          <div style={{ background: '#FEE2E2', color: '#991B1B', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '0.9rem' }}>
            {erro}
          </div>
        )}

        <div style={fieldStyle}>
          <label style={labelStyle}>Destinatário *</label>
          <select name="destinatario_id" value={form.destinatario_id} onChange={handleChange} style={inputStyle} required>
            <option value="">Selecione o destinatário...</option>
            {destinatarios.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nome} — Apto {d.apartamento}{d.bloco ? ` / Bloco ${d.bloco}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Entregador</label>
          <select name="entregador_id" value={form.entregador_id} onChange={handleChange} style={inputStyle}>
            <option value="">Selecione o entregador (opcional)...</option>
            {entregadores.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nome}{e.empresa ? ` — ${e.empresa}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Descrição do Produto *</label>
          <input
            type="text"
            name="descricao_produto"
            value={form.descricao_produto}
            onChange={handleChange}
            placeholder="Ex: Caixa Amazon, Envelope Correios..."
            style={inputStyle}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
          <div>
            <label style={labelStyle}>Quantidade</label>
            <input type="number" name="quantidade" value={form.quantidade} onChange={handleChange} min="1" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Volume / Tamanho</label>
            <input type="text" name="volume" value={form.volume} onChange={handleChange} placeholder="Ex: Pequeno, Grande..." style={inputStyle} />
          </div>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Transportadora</label>
          <input type="text" name="transportadora" value={form.transportadora} onChange={handleChange} placeholder="Ex: Correios, Jadlog, Rappi..." style={inputStyle} />
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Código de Rastreio</label>
          <input type="text" name="codigo_rastreio" value={form.codigo_rastreio} onChange={handleChange} placeholder="Ex: BR123456789BR" style={inputStyle} />
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Observações</label>
          <textarea
            name="observacoes"
            value={form.observacoes}
            onChange={handleChange}
            rows={3}
            placeholder="Informações adicionais..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? '#A0AEC0' : '#3B82F6',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              padding: '10px 24px',
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? 'Registrando...' : 'Registrar Entrega'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/entregas')}
            style={{
              background: '#EDF2F7',
              color: '#4A5568',
              border: 'none',
              borderRadius: '6px',
              padding: '10px 24px',
              fontWeight: 600,
              fontSize: '0.95rem',
              cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
