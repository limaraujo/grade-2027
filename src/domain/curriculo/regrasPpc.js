import curriculos from '../../../data/curriculos.json' with { type: 'json' };
import requisitos from '../../../data/requisitos.json' with { type: 'json' };
import raw from '../../../data/disciplinas.json' with { type: 'json' };
import { criarClassificador } from './curriculo.js';
import { normalizarNome } from '../shared/nomes.js';

const { nomeCanonico } = criarClassificador(curriculos);

export const nomesConhecidos = [...new Set([
  ...raw.map(([, nome]) => nome),
  ...Object.values(curriculos).flatMap(perfil => [...perfil.obrigatorias, ...perfil.eletivas]),
  ...Object.values(requisitos).flatMap(perfil => Object.values(perfil.disciplinas).map(regra => regra.nome)),
])];

const indices = Object.fromEntries(Object.entries(requisitos).map(([curso, perfil]) => [curso,
  new Map(Object.values(perfil.disciplinas).map(regra => [normalizarNome(nomeCanonico(curso, regra.nome)), regra]))
]));

export function regraPpc(curso, nome) {
  return indices[curso]?.get(normalizarNome(nomeCanonico(curso, nome)));
}

export function nomeParaRequisito(curso, nome) {
  return nomeCanonico(curso, nome);
}
