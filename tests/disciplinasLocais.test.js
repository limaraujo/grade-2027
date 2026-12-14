import test from 'node:test';
import assert from 'node:assert/strict';
import { validarDisciplinaLocal, validarDisciplinasLocais } from '../src/domain/catalogo/disciplinasLocais.js';
import { aulasDoSigaa, horarioLegivel } from '../src/domain/grade/horarios.js';

const id = 'local-123e4567-e89b-42d3-a456-426614174000';
const base = { name: '  Projeto   pessoal ', turma: 'Única', teacher: '', hours: 60, meetings: [
  { day: 2, start: 10, end: 13 }, { day: 4, start: 18, end: 20 },
] };

test('disciplina local conserva identidade e horários ao ser restaurada', () => {
  const disciplina = validarDisciplinaLocal(base, id);
  assert.equal(disciplina.name, 'Projeto pessoal');
  assert.equal(disciplina.slot, '2M56 2T1 4N12');
  assert.equal(aulasDoSigaa(disciplina.slot).length, 5);
  assert.match(horarioLegivel(disciplina.slot), /Segunda-feira/);
  assert.deepEqual(validarDisciplinasLocais(JSON.parse(JSON.stringify([disciplina, disciplina]))), [disciplina]);
});

test('cadastro aceita horário a definir e rejeita encontros sobrepostos', () => {
  assert.equal(validarDisciplinaLocal({ ...base, meetings: [] }, id).slot, '');
  assert.throws(() => validarDisciplinaLocal({ ...base, meetings: [
    { day: 2, start: 10, end: 12 }, { day: 2, start: 11, end: 13 },
  ] }, id), /sobrepor/);
  assert.deepEqual(validarDisciplinasLocais([{ ...base, id: 'fora-do-padrao' }]), []);
});
