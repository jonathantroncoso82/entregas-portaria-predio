import React from 'react';
import StatusBadge from './StatusBadge.jsx';

const cardStyle = {
  background: '#fff',
  borderRadius: '10px',
  boxShadow: '0 1px 4px rgba(0,0,0,0.10)',
  padding: '16px 20px',
  marginBottom: '12px',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
};

const rowStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' };

function fmt(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

export default function EntregaCard({ entrega, onChangeStatus }) {
  const {
    id,
    destinatario_nome,
    apartamento,
    bloco,
    entregador_nome,
    empresa_entregador,
    descricao_produto,
    quantidade,
    status,
    recebido_em,
    retirado_em,
    observacoes,
  } = entrega;

  return (
    <div style={cardStyle}>
      <div style={rowStyle}>
        <span style={{ fontWeight: 700, fontSize: '1rem', color: '#1a202c' }}>
          {destinatario_nome}
          <span style={{ fontWeight: 400, color: '#6B7280', fontSize: '0.9rem' }}>
            {' '}— Apto {apartamento}{bloco ? ` / Bloco ${bloco}` : ''}
          </span>
        </span>
        <StatusBadge status={status} />
      </div>

      <div style={{ color: '#374151', fontSize: '0.9rem' }}>
        <strong>Produto:</strong> {descricao_produto}
        {quantidade > 1 && <span style={{ color: '#6B7280' }}> ({quantidade} unidades)</span>}
      </div>

      <div style={{ color: '#6B7280', fontSize: '0.85rem' }}>
        <strong>Entregador:</strong> {entregador_nome || '—'}
        {empresa_entregador && ` (${empresa_entregador})`}
      </div>

      <div style={{ color: '#6B7280', fontSize: '0.82rem', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <span><strong>Recebido:</strong> {fmt(recebido_em)}</span>
        {retirado_em && <span><strong>Retirado:</strong> {fmt(retirado_em)}</span>}
      </div>

      {observacoes && (
        <div style={{ color: '#6B7280', fontSize: '0.82rem', fontStyle: 'italic' }}>
          Obs: {observacoes}
        </div>
      )}

      {status === 'aguardando_retirada' && (
        <div style={{ display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onChangeStatus(id, 'retirado')}
            style={{
              padding: '5px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer',
              background: '#10B981', color: '#fff', fontWeight: 600, fontSize: '0.82rem',
            }}
          >
            ✓ Marcar como Retirado
          </button>
          <button
            onClick={() => onChangeStatus(id, 'devolvido')}
            style={{
              padding: '5px 14px', borderRadius: '6px', border: 'none', cursor: 'pointer',
              background: '#EF4444', color: '#fff', fontWeight: 600, fontSize: '0.82rem',
            }}
          >
            ✗ Devolver
          </button>
        </div>
      )}
    </div>
  );
}
