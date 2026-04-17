import { useState, useEffect } from 'react';
import { Search, Plus, Phone, Mail, Calendar, X, Trash2 } from 'lucide-react';
import api from '../services/api';

export default function Pacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [novoPaciente, setNovoPaciente] = useState({
    nome: '', telefone: '', email: '', dataNascimento: '', endereco: ''
  });

  useEffect(() => { fetchPacientes(); }, []);

  async function fetchPacientes() {
    try {
      const response = await api.get('/pacientes');
      setPacientes(response.data || []);
    } catch (error) {
      console.error('Erro ao carregar pacientes:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePaciente(e) {
    e.preventDefault();
    try {
      const response = await api.post('/pacientes', novoPaciente);
      setPacientes([...pacientes, response.data]);
      setShowModal(false);
      setNovoPaciente({ nome: '', telefone: '', email: '', dataNascimento: '', endereco: '' });
    } catch (error) {
      alert('Erro ao cadastrar paciente.');
    }
  }

  async function handleRemoverPaciente(id, nome) {
    if (!window.confirm(`Tem certeza que deseja remover o paciente "${nome}"?`)) return;
    try {
      await api.delete(`/pacientes/${id}`);
      setPacientes(pacientes.filter(p => p._id !== id));
    } catch (error) {
      alert('Erro ao remover paciente.');
    }
  }

  const pacientesFiltrados = pacientes.filter(p => p.nome?.toLowerCase().includes(busca.toLowerCase()));

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-slate-500">Carregando pacientes...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-slate-900">Pacientes</h1><p className="text-slate-500 mt-1">Gerencie o cadastro dos seus pacientes.</p></div>
        <button onClick={() => setShowModal(true)} className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm">+ Novo Paciente</button>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input type="text" placeholder="Buscar paciente..." className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500" value={busca} onChange={(e) => setBusca(e.target.value)} />
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Nome</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Contato</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Data Nasc.</th><th className="px-6 py-4 text-left text-sm font-semibold text-slate-600"></th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pacientesFiltrados.map((paciente) => (
                <tr key={paciente._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-medium text-slate-900">{paciente.nome}</td>
                  <td className="px-6 py-4"><div className="flex flex-col space-y-1"><span className="flex items-center gap-1 text-sm text-slate-600"><Phone size={14} /> {paciente.telefone || '—'}</span><span className="flex items-center gap-1 text-sm text-slate-600"><Mail size={14} /> {paciente.email || '—'}</span></div></td>
                  <td className="px-6 py-4"><span className="flex items-center gap-1 text-sm text-slate-600"><Calendar size={14} /> {paciente.dataNascimento || '—'}</span></td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleRemoverPaciente(paciente._id, paciente.nome)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors" title="Remover paciente">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4"><h2 className="text-xl font-bold text-slate-900">Novo Paciente</h2><button onClick={() => setShowModal(false)} className="p-1 hover:bg-slate-100 rounded-lg"><X size={20}/></button></div>
            <form onSubmit={handleCreatePaciente} className="space-y-4">
              <input type="text" placeholder="Nome completo" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novoPaciente.nome} onChange={(e) => setNovoPaciente({...novoPaciente, nome: e.target.value})} required />
              <input type="tel" placeholder="Telefone" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novoPaciente.telefone} onChange={(e) => setNovoPaciente({...novoPaciente, telefone: e.target.value})} />
              <input type="email" placeholder="E-mail" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novoPaciente.email} onChange={(e) => setNovoPaciente({...novoPaciente, email: e.target.value})} />
              <input type="date" placeholder="Data de Nascimento" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novoPaciente.dataNascimento} onChange={(e) => setNovoPaciente({...novoPaciente, dataNascimento: e.target.value})} />
              <input type="text" placeholder="Endereço" className="w-full px-4 py-2.5 border border-slate-200 rounded-xl" value={novoPaciente.endereco} onChange={(e) => setNovoPaciente({...novoPaciente, endereco: e.target.value})} />
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl hover:bg-slate-50">Cancelar</button><button type="submit" className="flex-1 bg-teal-600 text-white py-2.5 rounded-xl hover:bg-teal-700">Salvar</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
