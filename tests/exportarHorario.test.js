import test from 'node:test';
import assert from 'node:assert/strict';
import { dadosDoHorario, horarioJSON } from '../src/domain/grade/exportarHorario.js';

test('exportação inclui aulas, horários indisponíveis e turma sem horário', () => {
  const turmas = [
    { id: 'a', code: 'CIN0001', name: 'Disciplina A', slot: '2M34' },
    { id: 'b', code: 'CIN0002', name: 'Disciplina B', slot: '' },
  ];
  const aulas = new Map([['a', [{ day: 2, hour: 8 }, { day: 2, hour: 9 }]], ['b', []]]);
  const dados = dadosDoHorario(turmas, aulas, ['7:10']);
  assert.deepEqual(dados.dias, [2, 3, 4, 5, 6, 7]);
  assert.deepEqual(dados.horas, [8, 9, 10]);
  assert.deepEqual(dados.blocos.map(bloco => [bloco.turma.id, bloco.inicio, bloco.fim]), [['a', 8, 10]]);
  assert.deepEqual(dados.semHorario, [turmas[1]]);
});

test('JSON contém apenas a seleção e as disciplinas locais necessárias para restaurá-la', () => {
  const turmas = [{ id: 'a' }, { id: 'local-1', local: true, name: 'Projeto pessoal' }];
  assert.deepEqual(horarioJSON(turmas), { semester: '2027.1', selected: turmas, localCourses: [turmas[1]] });
});
