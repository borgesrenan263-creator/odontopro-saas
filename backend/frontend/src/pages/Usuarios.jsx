import { useState, useEffect } from 'react';
import { Plus, X, Trash2, Shield, Download, AlertCircle } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function Usuarios() {
  const { user: currentUser } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [novoUsuario, setNovoUsuario] = useState({
    nome: '',
    email: '',
    senha: '',
    role: 'dentista'
  });

  useEffect(() => {
    fetchUsuarios();
  }, []);

  async function fetchUsuarios() {
    try {
      const res = await api.get('/usuarios');
      setUsuarios(res.data);
    } catch (err) {
      console.error('Erro ao carregar usuários', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateUsuario(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/usuarios', novoUsuario);
      setUsuarios([...usuarios, res.data]);
      setShowModal(false);
      setNovoUsuario({ nome: '', email: '', senha: '', role: 'dentista' });
    } catch (err) {
      setError(err.response?.data?.erro || 'Erro ao criar usuário.');
    }
  }

  async function handleDeleteUsuario(id, email) {
    if (!window.confirm(`Tem certeza que deseja remover o usuário "${email}"?`)) return;
    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios(usuarios.filter(u => u._id !== id));
    } catch (err) {
      alert(err.response?.data?.erro || 'Erro ao remover usuário.');
    }
  }

  async function handleBackup() {
    try {
      const response = await api.get('/backup/download', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'backup_odontopro.zip';
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="?(.+?)"?$/);
        if (match) filename = match[1];
      }
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Erro ao baixar backup.');
    }
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="p-8 text-center text-slate-500">
        <Shield size={48} className="mx-auto mb-4 text-slate-300" />
        <h2 className="text-xl font-semibold">Acesso Restrito</h2>
        <p>Apenas administradores podem gerenciar usuários.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Usuários</h1>
          <p className="text-slate-500 mt-1">Gerencie os dentistas e administradores do sistema.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleBackup}
            className="flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition-colors"
            title="Baixar backup completo do sistema"
          >
            <Download size={18} /> Backup
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl"
          >
            <Plus size={18} /> Novo Usuário
          </button>
        </div>
      </div>

      {/* Tabela de usuários... (igual antes) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Nome</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">E-mail</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Função</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600">Criado em</th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-slate-600"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-8 text-center">Carregando...</td></tr>
            ) : usuarios.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">Nenhum usuário cadastrado.</td></tr>
            ) : (
              usuarios.map(u => (
                <tr key={u._id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4 font-medium">{u.nome}</td>
                  <td className="px-6 py-4 text-slate-600">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      u.role === 'admin' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      <Shield size={12} /> {u.role === 'admin' ? 'Administrador' : 'Dentista'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 text-sm">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDeleteUsuario(u._id, u.email)}
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                      disabled={u._id === currentUser._id}
                      title={u._id === currentUser._id ? 'Você não pode se deletar' : 'Remover'}
                    >
                      <Trash2 size={18} className={u._id === currentUser._id ? 'opacity-30' : ''} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal (igual antes) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Novo Usuário</h2>
              <button onClick={() => { setShowModal(false); setError(''); }}><X size={20}/></button>
            </div>
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700">
                <AlertCircle size={18} /> {error}
              </div>
            )}
            <form onSubmit={handleCreateUsuario} className="space-y-4">
              <input type="text" placeholder="Nome completo" className="w-full px-4 py-2 border rounded-xl" value={novoUsuario.nome} onChange={e => setNovoUsuario({...novoUsuario, nome: e.target.value})} required />
              <input type="email" placeholder="E-mail" className="w-full px-4 py-2 border rounded-xl" value={novoUsuario.email} onChange={e => setNovoUsuario({...novoUsuario, email: e.target.value})} required />
              <input type="password" placeholder="Senha" className="w-full px-4 py-2 border rounded-xl" value={novoUsuario.senha} onChange={e => setNovoUsuario({...novoUsuario, senha: e.target.value})} required />
              <select className="w-full px-4 py-2 border rounded-xl" value={novoUsuario.role} onChange={e => setNovoUsuario({...novoUsuario, role: e.target.value})}>
                <option value="dentista">Dentista</option>
                <option value="admin">Administrador</option>
              </select>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border rounded-xl">Cancelar</button>
                <button type="submit" className="flex-1 bg-teal-600 text-white py-2 rounded-xl">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
