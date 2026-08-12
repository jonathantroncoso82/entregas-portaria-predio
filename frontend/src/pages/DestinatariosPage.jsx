import React, { useEffect, useState } from 'react';
import { api } from '../api/client.js';

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { fontSize: '1.5rem', fontWeight: 700, color: '#1a202c' },
  btn: {
    padding: '8px 18px', borderRadius: '8px', border: 'none', cursor: 'pointer',
    background: '#3B82F6', color: '#fff', fontWeight: 600, fontSize: '0.9rem',
  },
  btnSecondary: {
    padding: '8px 18px', borderRadius: '8px', border: '1px solid #CBD5E0', cursor: 'pointer',
    background: '#fff', color: '#374151', fontWeight: 600, fontSize: '0.9rem',
  },
  card: {
    background: '#fff', borderRadius: '12px', padding: '16px 20px',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)', marginBottom: '12px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  },
  name: { fontWeight: 700, fontSize: '1rem', color: '#1a202c' },
  sub: { fontSize: '0.85rem', color: '#6B7280', marginTop: '2px' },
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
  },
  modal: {
    background: '#fff', borderRadius: '16px', padding: '32px',
    width: '100%', maxWidth: '480px', boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
  },
  modalTitle: { fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px', color: '#1a202c' },
  label: { display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '4px' },
  input: {
    width: '100%', padding: '8px 12px', borderRadius: '8px',
    border: '1px solid #CBD5E0', fontSize: '0.95rem', marginBottom: '14px',
    outline: 'none', boxSizing: 'border-box',
  },
  row: { display: 'flex', gap: '12px', marginTop: '8px' },
  error: { color: '#DC2626', fontSize: '0.85rem', marginBottom: '12px' },
};

export default function DestinatariosPage() {
  const [destinatarios, setDestinatarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ nome: '', apartamento: '', bloco: '', telefone: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/destinatarios');
      setDestinatarios(data);
    } catch {
      setError('Erro ao carregar destinatários.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.nome.trim() || !form.apartamento.trim()) {
      setError('Nome e apartamento são obrigatórios.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/api/destinatarios', form);
      setShowModal(false);
      setForm({ nome: '', apartamento: '', bloco: '', telefone: '', email: '' });
      load();
    } catch {
      setError('Erro ao salvar destinatário.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <h1 style={styles.title}>Destinatários</h1>
        <button style={styles.btn} onClick={() => { setShowModal(true); setError(''); }}>
          + Novo Destinatário
        </button>
      </div>

      {loading && <p style={{ color: '#6B7280' }}>Carregando...</p>}

      {!loading && destinatarios.length === 0 && (
        <p style={{ color: '#6B7280', textAlign: 'center', marginTop: '48px' }}>
          Nenhum destinatário cadastrado.
        </p>
      )}

      {destinatarios.map((d) => (
        <div key={d.id} style={styles.card}>
          <div>
            <div style={styles.name}>{d.nome}</div>
            <div style={styles.sub}>
              Apto {d.apartamento}{d.bloco ? ` — Bloco ${d.bloco}` : ''}
              {d.telefone ? ` · ${d.telefone}` : ''}
              {d.email ? ` · ${d.email}` : ''}
            </div>
          </div>
        </div>
      ))}

      {showModal && (
        <div style={styles.overlay} onClick={() => setShowModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={styles.modalTitle}>Novo Destinatário</h2>
            <form onSubmit={handleSubmit}>
              {error && <p style={styles.error}>{error}</p>}
              <label style={styles.label}>Nome *</label>
              <input style={styles.input} name="nome" value={form.nome} onChange={handleChange} placeholder="Nome completo" />
              <label style={styles.label}>Apartamento *</label>
              <input style={styles.input} name="apartamento" value={form.apartamento} onChange={handleChange} placeholder="Ex: 101" />
              <label style={styles.label}>Bloco</label>
              <input style={styles.input} name="bloco" value={form.bloco} onChange={handleChange} placeholder="Ex: A" />
              <label style={styles.label}>Telefone</label>
              <input style={styles.input} name="telefone" value={form.telefone} onChange={handleChange} placeholder="(11) 99999-9999" />
              <label style={styles.label}>E-mail</label>
              <input style={styles.input} name="email" value={form.email} onChange={handleChange} placeholder="email@exemplo.com" />
              <div style={styles.row}>
                <button type="button" style={styles.btnSecondary} onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" style={styles.btn} disabled={saving}>
                  {saving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
