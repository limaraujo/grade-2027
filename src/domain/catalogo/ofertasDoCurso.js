import { normalizarNome } from '../shared/nomes.js';

export function nomesVisiveisDoCurso(curso, cursos, curriculos) {
  if (curso === 'all') return null;
  return new Set([
    ...(curriculos[curso]?.componentes || []).map(item => normalizarNome(item.nome)),
    ...cursos.filter(item => item.origin.includes(curso)).map(item => normalizarNome(item.name)),
  ]);
}

export function ofertaVisivelNoCurso(turma, curso, nomesVisiveis) {
  return curso === 'all' || turma.local || turma.origin.includes(curso) || nomesVisiveis.has(normalizarNome(turma.name));
}
