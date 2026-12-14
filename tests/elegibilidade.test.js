import test from 'node:test';
import assert from 'node:assert/strict';
import { verificarExpressao } from '../src/domain/curriculo/elegibilidade.js';
import { nomesConhecidos, nomeParaRequisito, regraPpc } from '../src/domain/curriculo/regrasPpc.js';
import { normalizarNome } from '../src/domain/shared/nomes.js';

test('requisitos do PPC encontram nomes antigos no currículo atual', () => {
  assert.ok(regraPpc('CC', 'MATEMÁTICA DISCRETA PARA COMPUTAÇÃO'));
  const canonico = nome => nomeParaRequisito('CC', nome);
  assert.equal(verificarExpressao('Matemática Discreta', [], nomesConhecidos, canonico).estado, 'pendente');
  assert.equal(verificarExpressao('Matemática Discreta', ['MATEMÁTICA DISCRETA PARA COMPUTAÇÃO'], nomesConhecidos, canonico).estado, 'ok');
});

test('lista de pré-requisitos exige todos os componentes reconhecidos', () => {
  const expressao = regraPpc('CC', 'Aprendizado de Máquina e Ciência de Dados').pre;
  const um = verificarExpressao(expressao, ['Introdução à Programação'], nomesConhecidos);
  assert.equal(um.estado, 'pendente');
  assert.deepEqual(um.faltam.map(normalizarNome), ['ALGEBRA VETORIAL E LINEAR PARA COMPUTACAO']);
  assert.equal(verificarExpressao(expressao, ['Introdução à Programação', 'Álgebra Vetorial e Linear para Computação'], nomesConhecidos).estado, 'ok');
});

test('alternativas incompletas ou referências ilegíveis nunca liberam a disciplina', () => {
  const nomes = ['Algoritmos', 'Banco de Dados'];
  assert.equal(verificarExpressao('Algoritmos OU Banco de Dados', ['Banco de Dados'], nomes).estado, 'ok');
  assert.equal(verificarExpressao('Algoritmos OU', [], nomes).estado, 'desconhecido');
  assert.equal(verificarExpressao('Disciplina inexistente', [], nomes).estado, 'desconhecido');
});
