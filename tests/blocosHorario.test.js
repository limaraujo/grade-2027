import test from 'node:test';
import assert from 'node:assert/strict';
import {blocosDoHorario, corDaDisciplina} from '../src/domain/grade/blocosHorario.js';
import {aulasDoSigaa} from '../src/domain/grade/horarios.js';
const horas = Array.from({length:14}, (_,i)=>i+8);
const montar = turmas => blocosDoHorario(turmas, new Map(turmas.map(t=>[t.id,aulasDoSigaa(t.slot)])), horas);

test('une apenas horas consecutivas da mesma turma e do mesmo dia', () => {
 const blocos=montar([{id:'a',slot:'24M345 2T12 2N1'}]);
 assert.deepEqual(blocos.map(b=>[b.dia,b.inicio,b.fim]), [[2,8,11],[2,12,14],[2,18,19],[4,8,11]]);
 assert.ok(blocos.every(b=>b.coluna===0&&b.colunas===1));
});

test('turmas sobrepostas permanecem visíveis em colunas distintas', () => {
 const blocos=montar([{id:'a',slot:'2M345'},{id:'b',slot:'2M45'},{id:'c',slot:'2M6'}]);
 assert.equal(blocos[0].colunas,2);
 assert.equal(blocos[1].colunas,2);
 assert.notEqual(blocos[0].coluna,blocos[1].coluna);
 assert.equal(blocos[2].colunas,1);
});

test('recorta blocos pelo turno visível e não cria blocos para horário ausente', () => {
 const turmas=[{id:'a'},{id:'b'}];
 const blocos=blocosDoHorario(turmas,new Map([['a',aulasDoSigaa('2M56 2T12')],['b',[]]]),[12,13,14,15,16,17]);
 assert.deepEqual(blocos.map(b=>[b.inicio,b.fim]),[[12,14]]);
});

test('cor personalizada usa código da disciplina e possui fallback válido', () => {
 assert.equal(corDaDisciplina('CIN0203',{'CIN0203':'#ab12ef'}),'#ab12ef');
 assert.equal(corDaDisciplina('CIN0203',{'CIN0203':'inválida'}),corDaDisciplina('CIN0203'));
 assert.match(corDaDisciplina('CIN0203'),/^#[0-9a-f]{6}$/);
});
