import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import EntregaCard from '../components/EntregaCard.jsx';

const STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'aguardando_retirada', label: 'Aguardando Retirada' },
  { value: 'retirado', label: 'Retirado' },
  { value: 'devolvido', label: 'Devolvido' },
  { value: 'extraviado', label: 'Extraviado' },
];

export default function EntregasPage() {
  const [entregas, setEntregas] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const params = filtroStatus ? `?status=${filtroStatus}` : '';
      const data = await api.get(`/api/entregas${params}`);
      setEntregas(data);
    } catch (e) {
      setErro(e.message);
    } finally {
      setLoading(false);
    }
  }, [filtroStatus]);

  useEffect(() => { carregar(); }, [carregar]);

  const atualizarStatus = async (id, novoStatus) => {
    try {
      await api.patch(`/api/entregas/${id}/status`, { status: novoStatus });
      carregar();
    } catch (e) {
      alert('Erro ao atualizar status: ' + e.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#1e3a5f' }}>📦 Entregas Registradas</h1>
        <Link
          to="/entregas/nova"
          style={{ background: '#2563eb', color: '#fff', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}
        >
          + Nova Entrega
        </Link>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value)}
          style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.95rem', background: '#fff' }}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {loading && <p style={{ color: '#64748b' }}>Carregando entregas…</p>}
      {erro && <p style={{ color: '#dc2626' }}>Erro: {erro}</p>}

      {!loading && !erro && entregas.length === 0 && (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
          <p style={{ fontSize: '1.1rem' }}>Nenhuma entrega encontrada.</p>
        </div>
      )}

      <div style={{ display: 'grid', gap: '16px' }}>
        {entregas.map((e) => (
          <EntregaCard key={e.id} entrega={e} onAtualizarStatus={atualizarStatus} />
        ))}
      </div>
    </div>
  );
}
