import { blocosDoHorario, corDaDisciplina } from './blocosHorario.js';
import { nomeExibido } from '../shared/nomes.js';

const NOMES_DIAS = { 1: 'Domingo', 2: 'Segunda', 3: 'Terça', 4: 'Quarta', 5: 'Quinta', 6: 'Sexta', 7: 'Sábado' };
const HORAS = Array.from({ length: 14 }, (_, i) => i + 8);
const ARQUIVO = 'horario-ufpe-2027-1';

export function dadosDoHorario(chosen, courseSchedule, bloqueados = []) {
  const diasComAulas = new Set(chosen.flatMap(turma => (courseSchedule.get(turma.id) || []).map(aula => aula.day)));
  const dias = [2, 3, 4, 5, 6, ...[7, 1].filter(dia => diasComAulas.has(dia) || bloqueados.some(chave => chave.startsWith(`${dia}:`)))];
  const horasComAulas = chosen.flatMap(turma => (courseSchedule.get(turma.id) || []).map(aula => aula.hour));
  const horasBloqueadas = bloqueados.map(chave => Number(chave.split(':')[1]));
  const usadas = [...horasComAulas, ...horasBloqueadas].filter(hora => HORAS.includes(hora));
  const horas = usadas.length ? HORAS.filter(hora => hora >= Math.min(...usadas) && hora <= Math.max(...usadas)) : HORAS;
  const blocos = blocosDoHorario(chosen, courseSchedule, horas);
  const semHorario = chosen.filter(turma => !(courseSchedule.get(turma.id) || []).length);
  return { dias, horas, blocos, semHorario };
}

export function horarioJSON(chosen) {
  return {
    semester: '2027.1',
    selected: chosen,
    localCourses: chosen.filter(turma => turma.local === true),
  };
}

export function baixarArquivo(blob, nome) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function textoEmLinhas(ctx, texto, largura, maximo = 4) {
  const linhas = [];
  for (const palavra of String(texto).split(/\s+/)) {
    const atual = linhas.length - 1;
    if (atual < 0 || ctx.measureText(`${linhas[atual]} ${palavra}`).width > largura) linhas.push(palavra);
    else linhas[atual] += ` ${palavra}`;
  }
  return linhas.slice(0, maximo).map((linha, i) => i === maximo - 1 && linhas.length > maximo ? `${linha}…` : linha);
}

export function desenharHorario(canvas, chosen, courseSchedule, bloqueados = [], cores = {}) {
  const { dias, horas, blocos, semHorario } = dadosDoHorario(chosen, courseSchedule, bloqueados);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Não foi possível preparar a imagem.');
  const margem = 36, horaLargura = 76, diaLargura = 190, cabecalho = 50, linhaAltura = 90;
  const largura = horaLargura + dias.length * diaLargura;
  const rodape = semHorario.length ? 58 + semHorario.length * 24 : 38;
  canvas.width = margem * 2 + largura;
  canvas.height = 106 + cabecalho + horas.length * linhaAltura + rodape;
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('Minha grade semanal · UFPE 2027.1', margem, 49);
  ctx.fillStyle = '#a3a3a3';
  ctx.font = '15px Arial, sans-serif';
  ctx.fillText(`${chosen.length} disciplina${chosen.length === 1 ? '' : 's'} selecionada${chosen.length === 1 ? '' : 's'}`, margem, 78);
  const topo = 106;
  ctx.fillStyle = '#262626';
  ctx.fillRect(margem, topo, largura, cabecalho);
  ctx.fillStyle = '#fafafa';
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Hora', margem + 14, topo + cabecalho / 2);
  dias.forEach((dia, i) => ctx.fillText(NOMES_DIAS[dia], margem + horaLargura + i * diaLargura + 12, topo + cabecalho / 2));
  const bloqueadosSet = new Set(bloqueados);
  horas.forEach((hora, linha) => {
    const y = topo + cabecalho + linha * linhaAltura;
    ctx.fillStyle = '#171717';
    ctx.fillRect(margem, y, horaLargura, linhaAltura);
    ctx.fillStyle = '#a3a3a3';
    ctx.font = '14px Arial, sans-serif';
    ctx.fillText(`${String(hora).padStart(2, '0')}:00`, margem + 12, y + 24);
    dias.forEach((dia, coluna) => {
      const x = margem + horaLargura + coluna * diaLargura;
      const bloqueado = bloqueadosSet.has(`${dia}:${hora}`);
      ctx.fillStyle = bloqueado ? '#2a191b' : '#0a0a0a';
      ctx.fillRect(x, y, diaLargura, linhaAltura);
      if (bloqueado) {
        ctx.fillStyle = '#fca5a5';
        ctx.font = '12px Arial, sans-serif';
        ctx.fillText('Indisponível', x + 9, y + linhaAltura - 14);
      }
      ctx.strokeStyle = '#363636';
      ctx.strokeRect(x + .5, y + .5, diaLargura, linhaAltura);
    });
  });
  blocos.forEach(bloco => {
    const { turma, dia, inicio, fim, coluna, colunas } = bloco;
    const indiceDia = dias.indexOf(dia);
    const indiceHora = horas.indexOf(inicio);
    if (indiceDia < 0 || indiceHora < 0) return;
    const larguraBloco = diaLargura / colunas;
    const x = margem + horaLargura + indiceDia * diaLargura + coluna * larguraBloco + 3;
    const y = topo + cabecalho + indiceHora * linhaAltura + 3;
    const w = larguraBloco - 6, h = (fim - inicio) * linhaAltura - 6;
    const codigo = turma.code || turma.id;
    ctx.fillStyle = '#262626';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = corDaDisciplina(codigo, cores);
    ctx.fillRect(x, y, 5, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 9, y + 5, w - 14, h - 10);
    ctx.clip();
    ctx.fillStyle = '#fafafa';
    ctx.font = 'bold 13px Arial, sans-serif';
    textoEmLinhas(ctx, nomeExibido(turma.name), w - 22, Math.max(1, Math.min(4, Math.floor((h - 39) / 17)))).forEach((linha, i) => ctx.fillText(linha, x + 12, y + 17 + i * 17));
    ctx.fillStyle = '#d4d4d4';
    ctx.font = '11px Arial, sans-serif';
    ctx.fillText(`${codigo} · ${String(inicio).padStart(2, '0')}:00–${String(fim).padStart(2, '0')}:00`, x + 12, y + h - 25);
    if (h >= 75) ctx.fillText(turma.teacher || 'Professor a definir', x + 12, y + h - 10);
    ctx.restore();
  });
  if (semHorario.length) {
    let y = topo + cabecalho + horas.length * linhaAltura + 28;
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillText('Disciplinas sem horário informado', margem, y);
    ctx.fillStyle = '#fafafa';
    ctx.font = '13px Arial, sans-serif';
    semHorario.forEach(turma => { y += 24; ctx.fillText(`${nomeExibido(turma.name)} · ${turma.code || turma.id}`, margem, y); });
  }
  return canvas;
}

function pdfDaImagem(canvas) {
  const jpeg = atob(canvas.toDataURL('image/jpeg', .92).split(',')[1]);
  const imagem = Uint8Array.from(jpeg, caractere => caractere.charCodeAt(0));
  const largura = 595, altura = Math.round(largura * canvas.height / canvas.width);
  const encoder = new TextEncoder();
  const partes = [], posicoes = [0];
  let tamanho = 0;
  const adicionar = bytes => { partes.push(bytes); tamanho += bytes.length; };
  const texto = valor => adicionar(encoder.encode(valor));
  texto('%PDF-1.4\n');
  const objeto = (numero, conteudo) => { posicoes[numero] = tamanho; texto(`${numero} 0 obj\n${conteudo}\nendobj\n`); };
  objeto(1, '<< /Type /Catalog /Pages 2 0 R >>');
  objeto(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  objeto(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${largura} ${altura}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  posicoes[4] = tamanho;
  texto(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imagem.length} >>\nstream\n`);
  adicionar(imagem);
  texto('\nendstream\nendobj\n');
  const conteudo = `q ${largura} 0 0 ${altura} 0 0 cm /Im0 Do Q`;
  objeto(5, `<< /Length ${encoder.encode(conteudo).length} >>\nstream\n${conteudo}\nendstream`);
  const inicioXref = tamanho;
  texto('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) texto(`${String(posicoes[i]).padStart(10, '0')} 00000 n \n`);
  texto(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF`);
  return new Blob(partes, { type: 'application/pdf' });
}

export async function exportarHorario(formato, chosen, courseSchedule, bloqueados, cores) {
  if (formato === 'json') {
    baixarArquivo(new Blob([JSON.stringify(horarioJSON(chosen), null, 2)], { type: 'application/json' }), `${ARQUIVO}.json`);
    return;
  }
  const canvas = desenharHorario(document.createElement('canvas'), chosen, courseSchedule, bloqueados, cores);
  if (formato === 'pdf') {
    baixarArquivo(pdfDaImagem(canvas), `${ARQUIVO}.pdf`);
    return;
  }
  if (formato === 'png') {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('Não foi possível gerar a imagem.');
    baixarArquivo(blob, `${ARQUIVO}.png`);
  }
}
