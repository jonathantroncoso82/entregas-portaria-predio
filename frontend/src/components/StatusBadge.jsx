import React from 'react';

const STATUS_CONFIG = {
  aguardando_retirada: { label: 'Aguardando Retirada', bg: '#FEF3C7', color: '#92400E', border: '#F59E0B' },
  retirado: { label: 'Retirado', bg: '#D1FAE5', color: '#065F46', border: '#10B981' },
  devolvido: { label: 'Devolvido', bg: '#FEE2E2', color: '#991B1B', border: '#EF4444' },
  extraviado: { label: 'Extraviado', bg: '#F3F4F6', color: '#374151', border: '#9CA3AF' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { label: status, bg: '#F3F4F6', color: '#374151', border: '#9CA3AF' };

  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '0.78rem',
        fontWeight: 600,
        background: cfg.bg,
        color: cfg.color,
        border: `1px solid ${cfg.border}`,
        whiteSpace: 'nowrap',
      }}
    >
      {cfg.label}
    </span>
  );
}
