// A apresentação não altera os identificadores nem o histórico salvo.
export function limparNome(nome) {
  return nome.normalize('NFC')
    .replace(/\b(?:CIN|IF|MA|FI|EL|LE|IN)\s*\d{3,4}\s*[-–:]?\s*/gi, '')
    .replace(/\bCÓDIGO\s*[-–:]?\s*/gi, '')
    .replace(/\s+/g, ' ').trim();
}
export function nomeExibido(nome) {
  return limparNome(nome).toLocaleLowerCase('pt-BR')
    .replace(/(^|[.;]\s+)(\p{L})/gu, (_,inicio,letra)=>inicio+letra.toLocaleUpperCase('pt-BR'))
    .replace(/\b(ia|llm|llmops|mlops)\b/gi, sigla=>sigla.toUpperCase());
}
export const normalizarNome = nome => {
  const normalizado = limparNome(nome).normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
  return normalizado
    .replace(/\bTRABALHO DE CONCLUSAO DE CURSO\b/g, 'TRABALHO DE GRADUACAO')
    .replace(/\bTCC\b/g, 'TRABALHO DE GRADUACAO');
};
