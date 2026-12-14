import { aulasDoSigaa } from '../grade/horarios.js';

const faixa = hora => hora < 12 ? ['M', hora - 5] : hora < 18 ? ['T', hora - 11] : ['N', hora - 17];

export function horarioLocal(encontros) {
  return encontros.flatMap(({ day, start, end }) => {
    const grupos = new Map();
    for (let hora = start; hora < end; hora++) {
      const [turno, periodo] = faixa(hora);
      grupos.set(turno, `${grupos.get(turno) || ''}${periodo}`);
    }
    return [...grupos].map(([turno, periodos]) => `${day}${turno}${periodos}`);
  }).join(' ');
}

export function validarDisciplinaLocal(dados, identificador) {
  const name = String(dados?.name || '').trim().replace(/\s+/g, ' ');
  const teacher = String(dados?.teacher || '').trim().replace(/\s+/g, ' ');
  const turma = String(dados?.turma || 'Única').trim().replace(/\s+/g, ' ');
  const hours = Number(dados?.hours);
  const meetings = dados?.meetings;
  if (!name || name.length > 120) throw new Error('Informe um nome com até 120 caracteres.');
  if (teacher.length > 120 || !turma || turma.length > 40) throw new Error('Confira o professor e a identificação da turma.');
  if (!Number.isInteger(hours) || hours < 1 || hours > 300) throw new Error('Informe uma carga horária entre 1 e 300 horas.');
  if (!Array.isArray(meetings)) throw new Error('Confira os encontros semanais.');
  if (meetings.length > 30) throw new Error('Há encontros demais nesta disciplina.');
  const encontros = meetings.map(item => ({ day: Number(item.day), start: Number(item.start), end: Number(item.end) }));
  if (encontros.some(item => !Number.isInteger(item.day) || item.day < 1 || item.day > 7 || !Number.isInteger(item.start) || !Number.isInteger(item.end) || item.start < 8 || item.end > 22 || item.start >= item.end)) {
    throw new Error('Use dias válidos e horários entre 08:00 e 22:00.');
  }
  const ocupados = new Set();
  for (const { day, start, end } of encontros) for (let hora = start; hora < end; hora++) {
    const chave = `${day}:${hora}`;
    if (ocupados.has(chave)) throw new Error('Os encontros da disciplina não podem se sobrepor.');
    ocupados.add(chave);
  }
  const slot = horarioLocal(encontros);
  if (aulasDoSigaa(slot).length !== ocupados.size) throw new Error('Não foi possível ler os horários informados.');
  const id = typeof identificador === 'string' && /^local-[a-f0-9-]{36}$/i.test(identificador) ? identificador : `local-${crypto.randomUUID()}`;
  return { id, code: `LOCAL-${id.slice(6, 14).toUpperCase()}`, name, turma, origin: 'Local', teacher, slot, hours, meetings: encontros, local: true };
}

export function validarDisciplinasLocais(valor) {
  if (!Array.isArray(valor)) return [];
  const vistos = new Set();
  return valor.flatMap(item => {
    try {
      if (typeof item?.id !== 'string' || !/^local-[a-f0-9-]{36}$/i.test(item.id) || vistos.has(item.id)) return [];
      const disciplina = validarDisciplinaLocal(item, item.id);
      vistos.add(disciplina.id);
      return [disciplina];
    } catch { return []; }
  });
}
