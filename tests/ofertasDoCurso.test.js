import test from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/disciplinas.json' with { type: 'json' };
import curriculos from '../data/curriculos.json' with { type: 'json' };
import { nomesVisiveisDoCurso, ofertaVisivelNoCurso } from '../src/domain/catalogo/ofertasDoCurso.js';

const ofertas = raw.map(([code, name, turma, origin, teacher, slot, hours]) => ({ code, name, turma, origin, teacher, slot, hours }));

test('turmas com mesmo nome são agrupáveis no curso mesmo com códigos e origens distintos', () => {
  const nomes = nomesVisiveisDoCurso('CC', ofertas, curriculos);
  const ruy = ofertas.find(item => item.code === 'CIN0141' && item.teacher === 'Ruy Queiroz');
  const anjolina = ofertas.find(item => item.code === 'CIN0014' && item.teacher === 'Anjolina Oliveira');
  assert.equal(ofertaVisivelNoCurso(ruy, 'CC', nomes), true);
  assert.equal(ofertaVisivelNoCurso(anjolina, 'CC', nomes), true);
  assert.notEqual(ruy.code, anjolina.code);
  assert.equal(ofertaVisivelNoCurso({ name: 'Matéria sem relação', origin: 'EC' }, 'CC', nomes), false);
});
