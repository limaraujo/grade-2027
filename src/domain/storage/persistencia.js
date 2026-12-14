export const armazenamento = {
  erro: false,
  falhou() {
    this.erro = true;
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('armazenamento-falhou'));
  },
  getItem(chave) {
    try { return globalThis.localStorage.getItem(chave); }
    catch { this.falhou(); return null; }
  },
  setItem(chave, valor) {
    try { globalThis.localStorage.setItem(chave, valor); }
    catch { this.falhou(); }
  },
};
const objeto = valor => valor !== null && typeof valor === 'object' && !Array.isArray(valor);
export function validarBackup(data) {
  if (!objeto(data) || !Array.isArray(data.selected)) throw new Error('Backup inválido');
  for (const campo of ['completedRequired', 'completedElectives']) {
    if (data[campo] === undefined) continue;
    if (!objeto(data[campo]) || Object.values(data[campo]).some(lista => !Array.isArray(lista) || lista.some(nome => typeof nome !== 'string'))) throw new Error('Histórico inválido');
  }
  if (data.colors !== undefined && (!objeto(data.colors) || Object.values(data.colors).some(cor => typeof cor !== 'string' || !/^#[0-9a-f]{6}$/i.test(cor)))) throw new Error('Cores inválidas');
  return data;
}
