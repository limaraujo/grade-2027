import test from 'node:test';
import assert from 'node:assert/strict';
import {filtrarHorario,validarHorariosExcluidos} from '../src/domain/grade/filtros.js';
import {aulasDoSigaa} from '../src/domain/grade/horarios.js';

test('excluir um horário remove a turma inteira, incluindo dias combinados', () => {
 const aulas = aulasDoSigaa('24M34 6T12');
 assert.equal(filtrarHorario(aulas, {bloqueados:['4:9']}), false);
 assert.equal(filtrarHorario(aulas, {bloqueados:['3:9']}), true);
 assert.equal(filtrarHorario(aulas, {bloqueados:['4:10']}), true);
 assert.equal(filtrarHorario(aulas, {bloqueados:[]}), true);
 assert.equal(filtrarHorario(aulasDoSigaa('7N4'), {bloqueados:['7:21']}), false);
});

test('exclusões combinam com filtros existentes e horários desconhecidos', () => {
 const aulas = aulasDoSigaa('2M34');
 assert.equal(filtrarHorario(aulas, {turnos:['T'], bloqueados:['3:8']}), false);
 assert.equal(filtrarHorario(aulas, {turnos:['M'], dias:[2], inicio:'8', fim:'10', bloqueados:['3:8']}), true);
 assert.equal(filtrarHorario(aulas, {turnos:['M'], bloqueados:['2:8']}), false);
 assert.equal(filtrarHorario([], {bloqueados:['2:8']}), false);
 assert.equal(filtrarHorario([], {bloqueados:[]}), true);
});

test('marcações persistidas são validadas e deduplicadas', () => {
 assert.deepEqual(validarHorariosExcluidos(JSON.parse(JSON.stringify(['2:8','7:21','2:8']))), ['2:8','7:21']);
 assert.deepEqual(validarHorariosExcluidos(['0:8','2:22','2:5',null,{},'2:8']), ['2:8']);
 assert.deepEqual(validarHorariosExcluidos({}), []);
});


test('busca por horário encontra qualquer célula marcada e respeita as exclusões', () => {
 const aulas = aulasDoSigaa('2M34 4M56');
 assert.equal(filtrarHorario(aulas,{horariosBusca:['4:10']}),true);
 assert.equal(filtrarHorario(aulas,{horariosBusca:['3:8']}),false);
 assert.equal(filtrarHorario(aulas,{horariosBusca:['3:8','4:10']}),true);
 assert.equal(filtrarHorario(aulas,{horariosBusca:['4:10'],bloqueados:['2:8']}),false);
 assert.equal(filtrarHorario(aulas,{horariosBusca:['4:10'],turnos:['T']}),false);
});

test('dias escolhidos aceitam qualquer dia, mas turnos e faixa valem para todas as aulas', () => {
 const aulas = aulasDoSigaa('2M34 4T12');
 assert.equal(filtrarHorario(aulas,{dias:[2]}),true);
 assert.equal(filtrarHorario(aulas,{dias:[6]}),false);
 assert.equal(filtrarHorario(aulas,{turnos:['M']}),false);
 assert.equal(filtrarHorario(aulas,{inicio:'8',fim:'11'}),false);
 assert.equal(filtrarHorario(aulas,{inicio:'11',fim:'9'}),false);
 assert.equal(filtrarHorario(aulas,{inicio:'8',fim:'14'}),true);
});
