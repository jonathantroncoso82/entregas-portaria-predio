import React from 'react';

const STATUS_MAP = {
  pending: { label: 'Aguardando', color: '#f59e0b', bg: '#fef3c7' },
  notified: { label: 'Notificado', color: '#3b82f6', bg: '#dbeafe' },
  collected: { label: 'Retirado', color: '#10b981', bg: '#d1fae5' },
  returned: { label: 'Devolvido', color: '#ef4444', bg: '#fee2e2' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_MAP[status] || { label: status, color: '#6b7280', bg: '#f3f4f6' };
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '9999px',
        fontSize: '0.78rem',
        fontWeight: 600,
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.color}33`,
      }}
    >
      {cfg.label}
    </span>
  );
}
