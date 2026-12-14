import { validarDisciplinasLocais } from '../catalogo/disciplinasLocais.js';

const prefixo = '#grade-2027-1?';
const corValida = valor => typeof valor === 'string' && /^#[0-9a-f]{6}$/i.test(valor);

export function criarLinkGrade(endereco, turmas, cores) {
  const url = new URL(endereco);
  url.search = '';
  const dados = new URLSearchParams();
  for (const turma of turmas) {
    if (turma.local) {
      const { id, name, teacher, hours, meetings, turma: grupo } = turma;
      dados.append('local', JSON.stringify({ id, name, teacher, hours, meetings, turma: grupo }));
    } else {
      dados.append('t', turma.id);
    }
    const cor = cores[turma.code];
    if (corValida(cor)) dados.set(turma.code, cor.slice(1));
  }
  url.hash = prefixo + dados;
  return url.href;
}

export function lerLinkGrade(hash, catalogo) {
  if (!hash.startsWith(prefixo)) return null;
  try {
    const dados = new URLSearchParams(hash.slice(prefixo.length));
    const turmas = [], cores = {}, vistos = new Set();
    for (const [campo, valor] of dados) {
      if (campo !== 't' && campo !== 'local') continue;
      const turma = campo === 't' ? catalogo.get(valor) : validarDisciplinasLocais([JSON.parse(valor)])[0];
      if (!turma || vistos.has(turma.id)) return { invalido: true };
      vistos.add(turma.id);
      turmas.push(turma);
      const cor = '#' + dados.get(turma.code);
      if (corValida(cor)) cores[turma.code] = cor;
    }
    return turmas.length ? { turmas, cores } : { invalido: true };
  } catch {
    return { invalido: true };
  }
}
