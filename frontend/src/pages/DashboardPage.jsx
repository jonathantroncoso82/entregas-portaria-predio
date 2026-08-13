import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client from '../api/client.js';

const cardStyle = {
  background: '#fff',
  borderRadius: 12,
  padding: '24px 28px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  flex: 1,
  minWidth: 160,
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentDeliveries, setRecentDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, deliveriesRes] = await Promise.all([
          client.get('/dashboard/stats'),
          client.get('/deliveries?limit=5'),
        ]);
        setStats(statsRes.data);
        setRecentDeliveries(deliveriesRes.data.deliveries || deliveriesRes.data);
      } catch (e) {
        setError('Erro ao carregar dados do dashboard.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <div style={{ padding: 32 }}>Carregando...</div>;
  if (error) return <div style={{ padding: 32, color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: '32px 24px', maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 24, fontSize: '1.6rem', fontWeight: 700 }}>
        Dashboard — Recepção
      </h1>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 32 }}>
        <div style={cardStyle}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#f59e0b' }}>
            {stats?.pending ?? 0}
          </div>
          <div style={{ color: '#6b7280', marginTop: 4 }}>Aguardando Retirada</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#3b82f6' }}>
            {stats?.notified ?? 0}
          </div>
          <div style={{ color: '#6b7280', marginTop: 4 }}>Notificados</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>
            {stats?.collected ?? 0}
          </div>
          <div style={{ color: '#6b7280', marginTop: 4 }}>Retirados Hoje</div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1' }}>
            {stats?.total ?? 0}
          </div>
          <div style={{ color: '#6b7280', marginTop: 4 }}>Total (30 dias)</div>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Entregas Recentes</h2>
          <Link to="/deliveries" style={{ color: '#6366f1', fontWeight: 600, fontSize: '0.9rem' }}>
            Ver todas →
          </Link>
        </div>
        {recentDeliveries.length === 0 ? (
          <p style={{ color: '#9ca3af' }}>Nenhuma entrega registrada.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#6b7280' }}>Destinatário</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#6b7280' }}>Transportadora</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#6b7280' }}>Rastreio</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#6b7280' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#6b7280' }}>Data</th>
              </tr>
            </thead>
            <tbody>
              {recentDeliveries.map((d) => (
                <tr key={d.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '10px 12px' }}>{d.resident_name || d.recipient_name || '—'}</td>
                  <td style={{ padding: '10px 12px' }}>{d.carrier_name || '—'}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{d.tracking_code || '—'}</td>
                  <td style={{ padding: '10px 12px' }}>{d.status}</td>
                  <td style={{ padding: '10px 12px' }}>
                    {d.received_at ? new Date(d.received_at).toLocaleDateString('pt-BR') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
