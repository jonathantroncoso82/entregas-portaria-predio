import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalEntregas: 0,
    entregasPendentes: 0,
    entregasEntregues: 0,
    totalDestinatarios: 0,
    totalEntregadores: 0,
    totalRecepcoes: 0
  });
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    carregarStats();
  }, []);

  const carregarStats = async () => {
    try {
      setCarregando(true);
      const [entregas, destinatarios, entregadores, recepcoes] = await Promise.all([
        axios.get('/api/entregas'),
        axios.get('/api/destinatarios'),
        axios.get('/api/entregadores'),
        axios.get('/api/recepcoes')
      ]);

      const entregasPendentes = entregas.data.filter(e => e.status === 'pendente').length;
      const entregasEntregues = entregas.data.filter(e => e.status === 'entregue').length;

      setStats({
        totalEntregas: entregas.data.length,
        entregasPendentes,
        entregasEntregues,
        totalDestinatarios: destinatarios.data.length,
        totalEntregadores: entregadores.data.length,
        totalRecepcoes: recepcoes.data.length
      });
    } catch (error) {
      console.error('Erro ao carregar stats:', error);
      setErro('Erro ao carregar dados do dashboard');
    } finally {
      setCarregando(false);
    }
  };

  if (carregando) return <div className="loading">Carregando dashboard...</div>;

  return (
    <div className="dashboard">
      <h1>📊 Dashboard</h1>
      {erro && <div className="error-message">{erro}</div>}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total de Entregas</h3>
          <p className="stat-value">{stats.totalEntregas}</p>
        </div>
        <div className="stat-card">
          <h3>Entregas Pendentes</h3>
          <p className="stat-value pending">{stats.entregasPendentes}</p>
        </div>
        <div className="stat-card">
          <h3>Entregas Entregues</h3>
          <p className="stat-value success">{stats.entregasEntregues}</p>
        </div>
        <div className="stat-card">
          <h3>Total de Destinatários</h3>
          <p className="stat-value">{stats.totalDestinatarios}</p>
        </div>
        <div className="stat-card">
          <h3>Total de Entregadores</h3>
          <p className="stat-value">{stats.totalEntregadores}</p>
        </div>
        <div className="stat-card">
          <h3>Total de Recepções</h3>
          <p className="stat-value">{stats.totalRecepcoes}</p>
        </div>
      </div>
    </div>
  );
}
