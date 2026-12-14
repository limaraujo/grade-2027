import { normalizarNome } from "../shared/nomes.js";

const componentePorNome = (perfil, nome) => perfil?.componentes.find(item => normalizarNome(item.nome) === normalizarNome(nome));
const destino = item => item.natureza === "OBRIGATÓRIO" ? "obrigatorias" : "eletivas";

export function sincronizarHistorico(perfis, obrigatorias, eletivas) {
  const resultado = { obrigatorias: structuredClone(obrigatorias), eletivas: structuredClone(eletivas) };
  const codigos = new Set();
  for (const [curso, perfil] of Object.entries(perfis)) {
    for (const nome of [...(obrigatorias[curso] || []), ...(eletivas[curso] || [])]) {
      const item = componentePorNome(perfil, nome);
      if (item) codigos.add(item.codigo);
    }
  }
  for (const [curso, perfil] of Object.entries(perfis)) {
    for (const item of perfil.componentes) {
      if (!codigos.has(item.codigo)) continue;
      const lista = resultado[destino(item)][curso] || [];
      if (!lista.some(nome => normalizarNome(nome) === normalizarNome(item.nome))) resultado[destino(item)][curso] = [...lista, item.nome];
    }
  }
  return resultado;
}

export function alterarConclusoes(perfis, obrigatorias, eletivas, curso, nomes, marcar) {
  const resultado = sincronizarHistorico(perfis, obrigatorias, eletivas);
  for (const nome of nomes) {
    const origem = componentePorNome(perfis[curso], nome);
    for (const [outroCurso, perfil] of Object.entries(perfis)) {
      const itens = origem ? perfil.componentes.filter(item => item.codigo === origem.codigo) : outroCurso === curso ? [{ nome, natureza: "ELETIVO" }] : [];
      for (const item of itens) {
        const chave = destino(item);
        const lista = resultado[chave][outroCurso] || [];
        resultado[chave][outroCurso] = marcar
          ? lista.some(valor => normalizarNome(valor) === normalizarNome(item.nome)) ? lista : [...lista, item.nome]
          : lista.filter(valor => normalizarNome(valor) !== normalizarNome(item.nome));
      }
    }
  }
  return resultado;
}
