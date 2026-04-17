import { useState, useEffect } from 'react';
import { Search, Plus, X, Calendar, FileText, User, Trash2, AlertCircle, Image, Link2 } from 'lucide-react';
import api from '../services/api';
import Odontograma from '../components/Odontograma';

export default function Prontuarios() {
  const [pacientes, setPacientes] = useState([]);
  const [pacienteSelecionado, setPacienteSelecionado] = useState(null);
  const [prontuarios, setProntuarios] = useState([]);
  const [consultasPaciente, setConsultasPaciente] = useState([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [novoRegistro, setNovoRegistro] = useState({
    data: new Date().toISOString().split('T')[0],
    descricao: '',
    procedimento: '',
    consultaId: '',
    imagens: [],
  });
  const [odontogramaData, setOdontogramaData] = useState({});
  const [arquivosSelecionados, setArquivosSelecionados] = useState([]);

  useEffect(() => {
    async function loadPacientes() {
      try {
        const res = await api.get('/pacientes');
        setPacientes(res.data);
      } catch (err) {
        console.error('Erro ao carregar pacientes', err);
      }
    }
    loadPacientes();
  }, []);

  async function carregarProntuarios(pacienteId) {
    setLoading(true);
    try {
      const res = await api.get(`/prontuarios?pacienteId=${pacienteId}`);
      setProntuarios(res.data);
    } catch (err) {
      console.error('Erro ao carregar prontuários', err);
    } finally {
      setLoading(false);
    }
  }

  async function carregarConsultasPaciente(pacienteId) {
    try {
      // Filtrar consultas pelo nome do paciente (já que não temos pacienteId na consulta)
      const paciente = pacientes.find(p => p._id === pacienteId);
      if (!paciente) return;
      const res = await api.get('/agenda');
      const consultas = res.data.filter(c => c.pacienteNome === paciente.nome);
      setConsultasPaciente(consultas);
    } catch (err) {
      console.error('Erro ao carregar consultas', err);
    }
  }

  function selecionarPaciente(paciente) {
    setPacienteSelecionado(paciente);
    setBusca('');
    carregarProntuarios(paciente._id);
    carregarConsultasPaciente(paciente._id);
  }

  async function handleSalvarRegistro(e) {
    e.preventDefault();
    setError('');
    if (!pacienteSelecionado) return;

    const formData = new FormData();
    formData.append('pacienteId', pacienteSelecionado._id);
    formData.append('pacienteNome', pacienteSelecionado.nome);
    formData.append('data', novoRegistro.data);
    formData.append('descricao', novoRegistro.descricao);
    formData.append('procedimento', novoRegistro.procedimento);
    if (novoRegistro.consultaId) formData.append('consultaId', novoRegistro.consultaId);
    formData.append('odontograma', JSON.stringify(odontogramaData));
    
    arquivosSelecionados.forEach(file => {
      formData.append('imagens', file);
    });

    try {
      const res = await api.post('/prontuarios', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProntuarios([res.data, ...prontuarios]);
      setShowModal(false);
      // Limpar
      setNovoRegistro({ data: new Date().toISOString().split('T')[0], descricao: '', procedimento: '', consultaId: '' });
      setOdontogramaData({});
      setArquivosSelecionados([]);
    } catch (err) {
      setError(err.response?.data?.erro || 'Erro ao salvar registro.');
    }
  }

  async function handleExcluirRegistro(id) {
    if (!window.confirm('Excluir este registro do prontuário?')) return;
    try {
      await api.delete(`/prontuarios/${id}`);
      setProntuarios(prontuarios.filter(p => p._id !== id));
    } catch (err) {
      alert('Erro ao excluir registro.');
    }
  }

  const pacientesFiltrados = pacientes.filter(p =>
    p.nome?.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Prontuário Eletrônico</h1>
          <p className="text-slate-500 mt-1">Histórico clínico, odontograma e imagens.</p>
        </div>
      </div>

      {/* Seleção de paciente */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <User size={20} className="text-teal-600" />
          {pacienteSelecionado ? `Paciente: ${pacienteSelecionado.nome}` : 'Selecione um paciente'}
        </h2>

        {!pacienteSelecionado ? (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Digite o nome do paciente..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            {busca && pacientesFiltrados.length > 0 && (
              <div className="mt-2 border border-slate-200 rounded-xl divide-y max-h-60 overflow-y-auto">
                {pacientesFiltrados.map(p => (
                  <div key={p._id} className="p-3 hover:bg-slate-50 cursor-pointer" onClick={() => selecionarPaciente(p)}>
                    <p className="font-medium">{p.nome}</p>
                    <p className="text-sm text-slate-500">{p.telefone} • {p.email}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center justify-between">
            <div className="text-slate-600">
              {pacienteSelecionado.telefone} • {pacienteSelecionado.email}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm">
                <Plus size={16} /> Novo Registro
              </button>
              <button onClick={() => { setPacienteSelecionado(null); setProntuarios([]); }} className="px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 text-sm">
                Trocar paciente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Histórico */}
      {pacienteSelecionado && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-semibold text-slate-900 mb-4">Histórico de Atendimentos</h3>
          {loading ? (
            <p className="text-slate-500">Carregando...</p>
          ) : prontuarios.length === 0 ? (
            <p className="text-slate-500">Nenhum registro encontrado.</p>
          ) : (
            <div className="space-y-4">
              {prontuarios.map(reg => (
                <div key={reg._id} className="border border-slate-200 rounded-xl p-4 relative">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Calendar size={18} className="text-teal-600" />
                      <div>
                        <p className="font-medium">{new Date(reg.data).toLocaleDateString('pt-BR')}</p>
                        {reg.procedimento && <p className="text-sm text-teal-700">{reg.procedimento}</p>}
                        {reg.consulta && (
                          <p className="text-xs text-slate-500 flex items-center gap-1"><Link2 size={12}/> Consulta: {reg.consulta.data} {reg.consulta.hora}</p>
                        )}
                      </div>
                    </div>
                    <button onClick={() => handleExcluirRegistro(reg._id)} className="text-rose-500 hover:text-rose-700">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="mt-2 pl-9">
                    <p className="text-slate-700 whitespace-pre-wrap">{reg.descricao}</p>
                    {reg.odontograma && Object.keys(reg.odontograma).length > 0 && (
                      <div className="mt-2 text-sm text-slate-600">Odontograma registrado.</div>
                    )}
                    {reg.imagens?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {reg.imagens.map((img, i) => (
                          <a key={i} href={`http://localhost:3000${img}`} target="_blank" rel="noreferrer">
                            <img src={`http://localhost:3000${img}`} alt="anexo" className="h-16 w-16 object-cover rounded border" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Novo Registro */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-white rounded-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Novo Registro de Prontuário</h2>
              <button onClick={() => { setShowModal(false); setError(''); }}><X size={20} /></button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700">
                <AlertCircle size={18} /> {error}
              </div>
            )}
            <form onSubmit={handleSalvarRegistro} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Data</label>
                  <input type="date" className="w-full px-4 py-2 border rounded-xl" value={novoRegistro.data} onChange={e => setNovoRegistro({...novoRegistro, data: e.target.value})} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Procedimento</label>
                  <input type="text" className="w-full px-4 py-2 border rounded-xl" value={novoRegistro.procedimento} onChange={e => setNovoRegistro({...novoRegistro, procedimento: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Associar a consulta (opcional)</label>
                <select className="w-full px-4 py-2 border rounded-xl" value={novoRegistro.consultaId} onChange={e => setNovoRegistro({...novoRegistro, consultaId: e.target.value})}>
                  <option value="">Nenhuma</option>
                  {consultasPaciente.map(c => (
                    <option key={c._id} value={c._id}>{c.data} {c.hora} - {c.procedimento}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Descrição / Evolução</label>
                <textarea rows={3} className="w-full px-4 py-2 border rounded-xl" value={novoRegistro.descricao} onChange={e => setNovoRegistro({...novoRegistro, descricao: e.target.value})} required />
              </div>
              
              {/* Odontograma */}
              <div>
                <label className="block text-sm font-medium mb-2">Odontograma</label>
                <Odontograma value={odontogramaData} onChange={setOdontogramaData} />
              </div>

              {/* Upload de imagens */}
              <div>
                <label className="block text-sm font-medium mb-1">Imagens (máx 5MB cada)</label>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={(e) => setArquivosSelecionados(Array.from(e.target.files))}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                />
                {arquivosSelecionados.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {arquivosSelecionados.map((file, i) => (
                      <div key={i} className="text-xs bg-slate-100 p-1 rounded">{file.name}</div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); setError(''); }} className="flex-1 py-2 border rounded-xl">Cancelar</button>
                <button type="submit" className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700">Salvar Registro</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
