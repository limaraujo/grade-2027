import { normalizarNome } from '../shared/nomes.js';

export function conclusoesLegadas(codigos, courses, curso, classificar, nomeCanonico) {
  const feitos = new Set(codigos);
  const obrigatorias = new Set();
  const eletivas = new Set();
  for (const disciplina of courses) {
    if (disciplina.local || !feitos.has(disciplina.code)) continue;
    const destino = classificar(curso, disciplina) === 'Obrigatória' ? obrigatorias : eletivas;
    destino.add(nomeCanonico(curso, disciplina.name));
  }
  return { obrigatorias: [...obrigatorias], eletivas: [...eletivas] };
}

export function limparConclusaoLegada(codigos, courses, curso, nome, nomeCanonico) {
  const chave = normalizarNome(nomeCanonico(curso, nome));
  return codigos.filter(code => !courses.some(disciplina => disciplina.code === code && normalizarNome(nomeCanonico(curso, disciplina.name)) === chave));
}
