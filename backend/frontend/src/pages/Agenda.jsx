import { useState, useEffect } from 'react';
import { Plus, X, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function Agenda() {
  const [consultas, setConsultas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [novaConsulta, setNovaConsulta] = useState({
    pacienteNome: '', data: '', hora: '', procedimento: '', valor: ''
  });

  useEffect(() => { fetchConsultas(); }, []);

  async function fetchConsultas() {
    try {
      const response = await api.get('/agenda');
      setConsultas(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar consultas:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateConsulta(e) {
    e.preventDefault();
    setError('');
    try {
      const response = await api.post('/agenda', {
        ...novaConsulta,
        valor: parseFloat(novaConsulta.valor) || 0,
      });
      setConsultas([...consultas, response.data]);
      setShowModal(false);
      setNovaConsulta({ pacienteNome: '', data: '', hora: '', procedimento: '', valor: '' });
    } catch (error) {
      if (error.response?.status === 409) {
        setError('Já existe uma consulta agendada para este dia e horário.');
      } else if (error.response?.status === 400) {
        setError(error.response.data.erro || 'Dados inválidos.');
      } else {
        setError('Erro ao criar consulta. Tente novamente.');
      }
    }
  }

  async function handleMarcarPago(id) {
    try {
      await api.patch(`/agenda/${id}/pagar`);
      setConsultas(consultas.map(c => c._id === id ? { ...c, statusPagamento: 'pago' } : c));
    } catch (error) {
      alert('Erro ao marcar como pago.');
    }
  }

  async function handleCancelar(id) {
    if (!window.confirm('Tem certeza que deseja cancelar esta consulta?')) return;
    try {
      await api.delete(`/agenda/${id}`);
      setConsultas(consultas.filter(c => c._id !== id));
    } catch (error) {
      alert('Erro ao cancelar consulta.');
    }
  }

  const consultasOrdenadas = [...consultas].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-slate-500">Carregando agenda...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-900">Agenda</h1><p className="text-slate-500 mt-1">Gerencie seus horários e consultas.</p></div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm"><Plus size={18} /> Nova Consulta</button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Paciente</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Data</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Hora</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Procedimento</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Valor</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Status</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Ações</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {consultasOrdenadas.length === 0 ? (
                <tr><td colSpan="7" className="px-6 py-8 text-center text-slate-500">Nenhuma consulta agendada.</td></tr>
              ) : (
                consultasOrdenadas.map((consulta) => (
                  <tr key={consulta._id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-medium text-slate-900">{consulta.pacienteNome}</td>
                    <td className="px-6 py-4 text-slate-600">{consulta.data}</td>
                    <td className="px-6 py-4 text-slate-600">{consulta.hora}</td>
                    <td className="px-6 py-4 text-slate-600">{consulta.procedimento}</td>
                    <td className="px-6 py-4 text-slate-600">R$ {consulta.valor?.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${consulta.statusPagamento === 'pago' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        <CheckCircle size={14} /> {consulta.statusPagamento}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {consulta.statusPagamento !== 'pago' && (
                          <button onClick={() => handleMarcarPago(consulta._id)} className="text-teal-600 hover:text-teal-700 text-sm font-medium">Pagar</button>
                        )}
                        <button onClick={() => handleCancelar(consulta._id)} className="text-rose-600 hover:text-rose-700" title="Cancelar consulta">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-bold text-slate-900">Nova Consulta</h2><button onClick={() => { setShowModal(false); setError(''); }} className="p-1 hover:bg-slate-100 rounded-lg"><X size={20}/></button></div>
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700">
                <AlertCircle size={18} />
                <span className="text-sm">{error}</span>
              </div>
            )}
            <form onSubmit={handleCreateConsulta} className="space-y-4">
              <input type="text" placeholder="Nome do Paciente" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novaConsulta.pacienteNome} onChange={(e) => setNovaConsulta({...novaConsulta, pacienteNome: e.target.value})} required />
              <input type="date" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novaConsulta.data} onChange={(e) => setNovaConsulta({...novaConsulta, data: e.target.value})} required />
              <input type="time" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novaConsulta.hora} onChange={(e) => setNovaConsulta({...novaConsulta, hora: e.target.value})} required />
              <input type="text" placeholder="Procedimento" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novaConsulta.procedimento} onChange={(e) => setNovaConsulta({...novaConsulta, procedimento: e.target.value})} required />
              <input type="number" step="0.01" placeholder="Valor (R$)" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novaConsulta.valor} onChange={(e) => setNovaConsulta({...novaConsulta, valor: e.target.value})} />
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => { setShowModal(false); setError(''); }} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50">Cancelar</button><button type="submit" className="flex-1 bg-teal-600 text-white py-2.5 rounded-xl hover:bg-teal-700">Salvar</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
