import { useState } from 'react';
import { Circle, Square, Triangle, X } from 'lucide-react';

// Definição dos dentes (números FDI)
const dentesSuperiores = [18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28];
const dentesInferiores = [48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];

const condicoes = [
  { id: 'caries', label: 'Cárie', cor: '#ef4444', icone: Circle },
  { id: 'restauracao', label: 'Restauração', cor: '#3b82f6', icone: Square },
  { id: 'extracao', label: 'Extração', cor: '#6b7280', icone: X },
  { id: 'tratamento_canal', label: 'Canal', cor: '#f59e0b', icone: Triangle },
  { id: 'coroa', label: 'Coroa', cor: '#8b5cf6', icone: Circle },
];

export default function Odontograma({ value = {}, onChange }) {
  // Estado local: mapeamento dente -> array de condições
  const [dentesState, setDentesState] = useState(value || {});
  const [condicaoAtiva, setCondicaoAtiva] = useState('caries');

  const handleDenteClick = (dente) => {
    setDentesState(prev => {
      const condicoesDente = prev[dente] || [];
      let novasCondicoes;
      if (condicoesDente.includes(condicaoAtiva)) {
        novasCondicoes = condicoesDente.filter(c => c !== condicaoAtiva);
      } else {
        novasCondicoes = [...condicoesDente, condicaoAtiva];
      }
      const newState = { ...prev, [dente]: novasCondicoes };
      if (onChange) onChange(newState);
      return newState;
    });
  };

  const getCorDente = (dente) => {
    const conds = dentesState[dente] || [];
    if (conds.length === 0) return '#e2e8f0';
    // Se múltiplas, usa a primeira cor da lista (pode melhorar)
    const cond = condicoes.find(c => c.id === conds[0]);
    return cond ? cond.cor : '#e2e8f0';
  };

  const renderDente = (numero, x, y) => {
    const cor = getCorDente(numero);
    return (
      <g key={numero} onClick={() => handleDenteClick(numero)} style={{ cursor: 'pointer' }}>
        <rect x={x} y={y} width="28" height="36" rx="4" fill={cor} stroke="#94a3b8" strokeWidth="1.5" />
        <text x={x+14} y={y+22} fontSize="10" textAnchor="middle" fill="#1e293b" fontWeight="bold">{numero}</text>
        {/* Exibir ícones das condições (mini) */}
        {dentesState[numero] && dentesState[numero].map((condId, idx) => {
          const cond = condicoes.find(c => c.id === condId);
          if (!cond) return null;
          const Icon = cond.icone;
          return (
            <Icon key={idx} size={10} color="white" style={{ position: 'absolute' }} x={x+2+idx*10} y={y+24} />
          );
        })}
      </g>
    );
  };

  // Layout simplificado: dois arcos (superior e inferior)
  const larguraTotal = 600;
  const espacamento = 34;
  const inicioX = 40;
  const ySuperior = 30;
  const yInferior = 100;

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200">
      <div className="flex gap-2 mb-4 flex-wrap">
        {condicoes.map(cond => (
          <button
            key={cond.id}
            onClick={() => setCondicaoAtiva(cond.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              condicaoAtiva === cond.id 
                ? 'bg-slate-800 text-white' 
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
            style={{ borderLeft: condicaoAtiva === cond.id ? `4px solid ${cond.cor}` : 'none' }}
          >
            <cond.icone size={14} color={condicaoAtiva === cond.id ? 'white' : cond.cor} />
            {cond.label}
          </button>
        ))}
      </div>
      
      <div className="overflow-x-auto">
        <svg width={larguraTotal} height="180" viewBox={`0 0 ${larguraTotal} 180`} className="mx-auto">
          {/* Arco Superior */}
          {dentesSuperiores.map((dente, idx) => renderDente(dente, inicioX + idx * espacamento, ySuperior))}
          {/* Arco Inferior */}
          {dentesInferiores.map((dente, idx) => renderDente(dente, inicioX + idx * espacamento, yInferior))}
        </svg>
      </div>
      <p className="text-xs text-slate-500 mt-2">Clique em um dente para aplicar/remover a condição selecionada.</p>
    </div>
  );
}
