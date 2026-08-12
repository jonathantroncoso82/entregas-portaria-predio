import React from 'react';
import StatusBadge from './StatusBadge.jsx';

const cardStyle = {
  background: '#fff',
  borderRadius: '10px',
  padding: '16px 20px',
  marginBottom: '12px',
  boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '12px',
};

const btnStyle = {
  padding: '6px 14px',
  borderRadius: '6px',
  border: 'none',
  background: '#2980b9',
  color: '#fff',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '0.82rem',
  whiteSpace: 'nowrap',
};

export default function DeliveryCard({ delivery, onPickup }) {
  const arrivedAt = new Date(delivery.arrived_at).toLocaleString('pt-BR');
  const pickedAt = delivery.picked_up_at
    ? new Date(delivery.picked_up_at).toLocaleString('pt-BR')
    : null;

  return (
    <div style={cardStyle}>
      <div>
        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
          {delivery.resident_name} — Apto {delivery.apartment}
        </div>
        <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '4px' }}>
          <strong>Transportadora:</strong> {delivery.carrier_name || 'Não informada'}
        </div>
        {delivery.tracking_code && (
          <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '4px' }}>
            <strong>Rastreio:</strong> {delivery.tracking_code}
          </div>
        )}
        {delivery.description && (
          <div style={{ fontSize: '0.85rem', color: '#555', marginBottom: '4px' }}>
            <strong>Descrição:</strong> {delivery.description}
          </div>
        )}
        <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '6px' }}>
          Chegou em: {arrivedAt}
          {pickedAt && <span> · Retirado em: {pickedAt}</span>}
        </div>
        {delivery.notes && (
          <div style={{ fontSize: '0.8rem', color: '#888', marginTop: '2px' }}>
            Obs: {delivery.notes}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
        <StatusBadge status={delivery.status} />
        {delivery.status === 'pending' && onPickup && (
          <button style={btnStyle} onClick={() => onPickup(delivery.id)}>
            Confirmar Retirada
          </button>
        )}
      </div>
    </div>
  );
}
