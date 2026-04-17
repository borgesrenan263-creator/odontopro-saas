import { useEffect, useState } from 'react';
import { Users, CalendarCheck, Banknote, TrendingUp, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalConsultas: 0,
    faturamentoTotal: 0,
    totalPago: 0,
    totalPendente: 0,
    novosPacientesMes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [proximasConsultas, setProximasConsultas] = useState([]);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const [dashRes, agendaRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/agenda'),
        ]);
        setStats(dashRes.data);
        
        const consultas = agendaRes.data || [];
        const hoje = new Date().toISOString().split('T')[0];
        const futuras = consultas
          .filter(c => c.data >= hoje)
          .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
          .slice(0, 4);
        setProximasConsultas(futuras);
      } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  const statCards = [
    { title: 'Total Consultas', value: stats.totalConsultas, icon: CalendarCheck, color: 'bg-teal-50 text-teal-600' },
    { title: 'Faturamento Total', value: `R$ ${stats.faturamentoTotal.toFixed(2)}`, icon: Banknote, color: 'bg-amber-50 text-amber-600' },
    { title: 'Total Pago', value: `R$ ${stats.totalPago.toFixed(2)}`, icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
    { title: 'Novos Pacientes (mês)', value: stats.novosPacientesMes, icon: Users, color: 'bg-blue-50 text-blue-600' },
  ];

  const chartData = [
    { name: 'Jan', consultas: 120 },
    { name: 'Fev', consultas: 145 },
    { name: 'Mar', consultas: 160 },
    { name: 'Abr', consultas: 178 },
    { name: 'Mai', consultas: 190 },
    { name: 'Jun', consultas: stats.totalConsultas },
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-slate-500">Carregando dashboard...</p></div>;
  }

  return (
    <div className="space-y-8">
      <div><h1 className="text-3xl font-bold text-slate-900">Bem-vindo de volta, Dr.</h1><p className="text-slate-500 mt-1">Aqui está o resumo da sua clínica hoje.</p></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div key={stat.title} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div><p className="text-sm font-medium text-slate-500">{stat.title}</p><p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p></div>
              <div className={`p-3 rounded-xl ${stat.color}`}><stat.icon size={24} /></div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Consultas por Mês</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs><linearGradient id="colorConsultas" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0d9488" stopOpacity={0.3}/><stop offset="95%" stopColor="#0d9488" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="consultas" stroke="#0d9488" strokeWidth={3} fill="url(#colorConsultas)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Próximas Consultas</h2>
          <div className="space-y-3">
            {proximasConsultas.length > 0 ? (
              proximasConsultas.map((consulta, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                  <span className="text-sm font-medium text-teal-600 bg-teal-50 px-2 py-1 rounded-lg">{consulta.hora || '--:--'}</span>
                  <div className="flex-1"><p className="font-medium text-slate-900">{consulta.pacienteNome || 'Paciente'}</p><p className="text-sm text-slate-500">{consulta.procedimento || 'Consulta'} • {consulta.data || ''}</p></div>
                </div>
              ))
            ) : <p className="text-slate-500 text-center py-4">Nenhuma consulta futura</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
