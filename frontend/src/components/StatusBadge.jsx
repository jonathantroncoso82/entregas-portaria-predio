import React from 'react';

const STATUS_MAP = {
  pending: { label: 'Aguardando Retirada', color: '#e67e22', bg: '#fef3e2' },
  picked_up: { label: 'Retirado', color: '#27ae60', bg: '#eafaf1' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, color: '#7f8c8d', bg: '#ecf0f1' };
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: '12px',
        fontSize: '0.78rem',
        fontWeight: 600,
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.color}`,
      }}
    >
      {cfg.label}
    </span>
  );
}
