import React from 'react';
import StatusBadge from './StatusBadge.jsx';

export default function DeliveryCard({ delivery, onUpdateStatus }) {
  const arrivedAt = delivery.arrived_at
    ? new Date(delivery.arrived_at).toLocaleString('pt-BR')
    : '—';

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 10,
        padding: '16px 20px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 700, fontSize: '1rem' }}>
          #{delivery.id} — {delivery.recipient_name || 'Destinatário'}
        </span>
        <StatusBadge status={delivery.status} />
      </div>
      <div style={{ fontSize: '0.88rem', color: '#555' }}>
        <span>Transportadora: <strong>{delivery.carrier_name || '—'}</strong></span>
        {' · '}
        <span>Rastreio: <strong>{delivery.tracking_code || '—'}</strong></span>
      </div>
      <div style={{ fontSize: '0.85rem', color: '#777' }}>
        Chegada: {arrivedAt}
        {delivery.apartment && ` · Apto: ${delivery.apartment}`}
        {delivery.building_name && ` · Prédio: ${delivery.building_name}`}
      </div>
      {delivery.notes && (
        <div style={{ fontSize: '0.83rem', color: '#888', fontStyle: 'italic' }}>
          Obs: {delivery.notes}
        </div>
      )}
      {onUpdateStatus && delivery.status === 'pending' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            onClick={() => onUpdateStatus(delivery.id, 'notified')}
            style={btnStyle('#3b82f6')}
          >
            Notificar
          </button>
          <button
            onClick={() => onUpdateStatus(delivery.id, 'collected')}
            style={btnStyle('#10b981')}
          >
            Marcar Retirado
          </button>
        </div>
      )}
      {onUpdateStatus && delivery.status === 'notified' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
          <button
            onClick={() => onUpdateStatus(delivery.id, 'collected')}
            style={btnStyle('#10b981')}
          >
            Marcar Retirado
          </button>
          <button
            onClick={() => onUpdateStatus(delivery.id, 'returned')}
            style={btnStyle('#ef4444')}
          >
            Devolver
          </button>
        </div>
      )}
    </div>
  );
}

function btnStyle(color) {
  return {
    background: color,
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '5px 14px',
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
  };
}
