import {normalizarNome} from '../shared/nomes.js';

// Apenas grafias antigas do histórico local; não declara equivalência entre códigos.
const nomesAntigos = {
 CC: {'MATEMATICA DISCRETA': 'MATEMATICA DISCRETA PARA COMPUTACAO'},
 EC: {
  'ALGORITMOS E ESTRUTURA DE DADOS': 'ALGORITMOS E ESTRUTURAS DE DADOS',
  'COMPLEMENTACAO DE MATEMATICA PARA COMPUTACAO': 'COMPLEMENTOS DE MATEMATICA PARA COMPUTACAO',
  'PROJETO CO DESENVOLVIMENTO HARDWARE SOFTWARE': 'PROJETO DE CO DESENVOLVIMENTO HARDWARE SOFTWARE',
 },
};

export function criarClassificador(perfis) {
 const indices = Object.fromEntries(Object.entries(perfis).map(([curso, perfil]) => [curso, {
  codigos: new Map(perfil.componentes.map(c => [c.codigo, c])),
  nomes: new Map(perfil.componentes.map(c => [normalizarNome(c.nome), c])),
 }]));
 const componente = (curso, {code, name}) => {
  const indice = indices[curso];
  if (!indice) return undefined;
  if (code) return indice.codigos.get(code);
  const nome = normalizarNome(name);
  return indice.nomes.get(nomesAntigos[curso]?.[nome] || nome);
 };
 const classificar = (curso, disciplina) => {
  if (!indices[curso]) return 'Selecione seu curso';
  const item = componente(curso, disciplina);
  return item?.natureza === 'OBRIGATÓRIO' ? 'Obrigatória'
   : item?.natureza === 'ELETIVO' ? 'Eletiva de perfil' : 'Eletiva livre';
 };
 const nomeCanonico = (curso, nome) => componente(curso, {name: nome})?.nome || nome;
 return {classificar, nomeCanonico};
}

export function rotuloClassificacao(curso, disciplina, classificacao) {
 const trabalhoDeGraduacao = (disciplina.code === 'IF691' && curso === 'CC') || (disciplina.code === 'IF813' && curso === 'EC');
 return trabalhoDeGraduacao && normalizarNome(disciplina.name) === 'TRABALHO DE GRADUACAO'
  ? 'Obrigatória' : classificacao;
}

export function atualizarHistorico(perfis, obrigatorias, eletivas) {
 const {classificar, nomeCanonico} = criarClassificador(perfis);
 const resultado = {obrigatorias: {...obrigatorias}, eletivas: {...eletivas}};
 for (const curso of Object.keys(perfis)) {
  const nomes = [...new Set([...(obrigatorias[curso] || []), ...(eletivas[curso] || [])]
   .map(nome => nomeCanonico(curso, nome)))];
  resultado.obrigatorias[curso] = nomes.filter(name => classificar(curso, {name}) === 'Obrigatória');
  resultado.eletivas[curso] = nomes.filter(name => classificar(curso, {name}) !== 'Obrigatória');
 }
 return resultado;
}
