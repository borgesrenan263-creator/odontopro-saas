import { useEffect, useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Download } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

export default function Financeiro() {
  const [financeiro, setFinanceiro] = useState({ faturamentoTotal: 0, totalPago: 0, totalPendente: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFinanceiro() {
      try {
        const response = await api.get('/dashboard');
        setFinanceiro(response.data);
      } catch (error) {
        console.error('Erro ao carregar dados financeiros:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchFinanceiro();
  }, []);

  const handleExportExcel = async () => {
    try {
      const response = await api.get('/relatorio/excel', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'relatorio.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Erro ao exportar relatório.');
    }
  };

  const receitaMensal = [
    { mes: 'Jan', receita: 32500 },
    { mes: 'Fev', receita: 35800 },
    { mes: 'Mar', receita: 41200 },
    { mes: 'Abr', receita: financeiro.faturamentoTotal },
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-slate-500">Carregando financeiro...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-900">Financeiro</h1><p className="text-slate-500 mt-1">Acompanhe receitas, despesas e fluxo de caixa.</p></div>
        <button onClick={handleExportExcel} className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 px-4 py-2.5 rounded-xl font-medium transition-colors shadow-sm"><Download size={18} /> Exportar Relatório</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">Receita Total</p><div className="p-2 bg-emerald-50 rounded-lg"><TrendingUp size={18} className="text-emerald-600" /></div></div><p className="text-2xl font-bold text-slate-900 mt-2">R$ {financeiro.faturamentoTotal.toFixed(2)}</p></div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">Total Pago</p><div className="p-2 bg-emerald-50 rounded-lg"><DollarSign size={18} className="text-emerald-600" /></div></div><p className="text-2xl font-bold text-slate-900 mt-2">R$ {financeiro.totalPago.toFixed(2)}</p></div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">Total Pendente</p><div className="p-2 bg-rose-50 rounded-lg"><TrendingDown size={18} className="text-rose-600" /></div></div><p className="text-2xl font-bold text-slate-900 mt-2">R$ {financeiro.totalPendente.toFixed(2)}</p></div>
      </div>
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Receita Mensal</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={receitaMensal}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="mes" stroke="#94a3b8" /><YAxis stroke="#94a3b8" /><Tooltip /><Bar dataKey="receita" fill="#0d9488" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
