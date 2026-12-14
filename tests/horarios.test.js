import test from 'node:test';
import assert from 'node:assert/strict';
import {statusDoHorario} from '../src/domain/grade/horarios.js';
const turma = {id:'a', slot:'2M34 4M56'};

test('horário é compatível com grade vazia, independentemente de requisitos', () => {
 assert.equal(statusDoHorario({...turma, pre:{estado:'pendente'}}, []).texto, 'Horário compatível');
 assert.equal(statusDoHorario(turma, [turma]).texto, 'Horário compatível');
});

test('conflitos usam dia e hora e incluem turmas já selecionadas', () => {
 const conflito = {id:'b', slot:'24M3'};
 assert.equal(statusDoHorario(turma, [conflito]).texto, 'Horário incompatível');
 assert.equal(statusDoHorario(turma, [turma, conflito]).texto, 'Horário incompatível');
 assert.equal(statusDoHorario(turma, [{id:'b', slot:'3M34'}]).texto, 'Horário compatível');
 assert.equal(statusDoHorario(turma, [{id:'b', slot:'2T34'}]).texto, 'Horário compatível');
 assert.equal(statusDoHorario(turma, [{id:'b', slot:'2M56'}]).texto, 'Horário compatível');
});

test('horários ausentes não são anunciados como compatíveis', () => {
 assert.equal(statusDoHorario({id:'b', slot:''}, [turma]).texto, 'Horário a definir');
 assert.equal(statusDoHorario(turma, [{id:'b', slot:''}]).texto, 'Horário a conferir');
});


test('outra turma da mesma disciplina tem prioridade sobre o status de horário', () => {
 const selecionada = {id:'CIN0140-01', code:'CIN0140', slot:'2M34'};
 for (const slot of ['2M34', '3T12', '']) {
  assert.equal(statusDoHorario({id:'CIN0140-02', code:'CIN0140', slot}, [selecionada]).texto,
   'Disciplina já selecionada');
 }
 assert.equal(statusDoHorario(selecionada, [selecionada]).texto, 'Horário compatível');
 assert.equal(statusDoHorario({id:'CIN0137-01', code:'CIN0137', slot:'2M34'}, [selecionada]).texto,
  'Horário incompatível');
});


test('tooltip identifica todas as turmas em conflito e a disciplina já selecionada', () => {
 const grade = [
  {id:'b', code:'B', name:'BANCO DE DADOS', turma:'02', slot:'2M3'},
  {id:'c', code:'C', name:'COMPILADORES', turma:'03', slot:'4M5'},
 ];
 const conflito = statusDoHorario(turma, grade);
 assert.match(conflito.detalhe, /Banco de dados · Turma 02/);
 assert.match(conflito.detalhe, /Compiladores · Turma 03/);
 assert.match(conflito.detalhe, /Segunda-feira/);
 const repetida = statusDoHorario({id:'b2', code:'B', slot:'3M1'}, grade);
 assert.match(repetida.detalhe, /Banco de dados · Turma 02/);
 assert.match(statusDoHorario(turma, [{id:'d', name:'ALGORITMOS', turma:'01', slot:''}]).detalhe, /Algoritmos · Turma 01/);
});
