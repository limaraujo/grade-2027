// Intervalos contíguos da mesma turma, com colunas independentes para sobreposições.
export function blocosDoHorario(turmas, horarios, horasVisiveis) {
  const visiveis = new Set(horasVisiveis);
  const blocos = [];
  for (const turma of turmas) {
    const aulas = horarios.get(turma.id) || [];
    for (const dia of new Set(aulas.map(a => a.day))) {
      const horas = [...new Set(aulas.filter(a => a.day === dia && visiveis.has(a.hour)).map(a => a.hour))].sort((a,b) => a-b);
      let bloco;
      for (const hora of horas) {
        if (bloco && bloco.fim === hora) bloco.fim = hora + 1;
        else {
          bloco = {turma, dia, inicio:hora, fim:hora+1};
          blocos.push(bloco);
        }
      }
    }
  }
  for (const dia of new Set(blocos.map(b => b.dia))) {
    const ordenados = blocos.filter(b => b.dia === dia).sort((a,b) => a.inicio-b.inicio || b.fim-a.fim);
    let grupo = [], fimGrupo = -1;
    const distribuir = () => {
      const finais = [];
      for (const bloco of grupo) {
        let coluna = finais.findIndex(fim => fim <= bloco.inicio);
        if (coluna < 0) coluna = finais.length;
        finais[coluna] = bloco.fim;
        bloco.coluna = coluna;
      }
      grupo.forEach(bloco => {bloco.colunas = finais.length;});
    };
    for (const bloco of ordenados) {
      if (bloco.inicio >= fimGrupo) { distribuir(); grupo = []; }
      grupo.push(bloco);
      fimGrupo = Math.max(...grupo.map(b => b.fim));
    }
    distribuir();
  }
  return blocos;
}

export function corDaDisciplina(codigo, cores = {}) {
  if (/^#[0-9a-f]{6}$/i.test(cores?.[codigo] || '')) return cores[codigo];
  return '#525252';
}
