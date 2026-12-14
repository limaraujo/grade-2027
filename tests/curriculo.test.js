import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {criarClassificador, atualizarHistorico} from '../src/domain/curriculo/curriculo.js';
const ler = nome => JSON.parse(readFileSync(new URL(`../data/${nome}.json`, import.meta.url)));
const perfis = ler('curriculos');
const periodos = ler('periodos');
const {classificar} = criarClassificador(perfis);

test('natureza depende do código e do currículo selecionado', () => {
 assert.equal(classificar('CC', {code:'CIN0037', name:'REDES NEURAIS'}), 'Eletiva de perfil');
 assert.equal(classificar('IA', {code:'CIN0037', name:'REDES NEURAIS'}), 'Obrigatória');
 assert.equal(classificar('CC', {code:'CIN0132', name:'MATEMÁTICA DISCRETA PARA COMPUTAÇÃO'}), 'Obrigatória');
 assert.equal(classificar('CC', {code:'CIN0166', name:'PLANEJAMENTO E GESTÃO DA QUALIDADE DE SOFTWARE'}), 'Eletiva de perfil');
 assert.equal(classificar('CC', {code:'CIN0067', name:'REDES DEFINIDAS POR SOFTWARE'}), 'Eletiva de perfil');
 assert.equal(classificar('CC', {code:'CIN0171', name:'TESTE DE SOFTWARE AVANÇADO'}), 'Eletiva de perfil');
 // Um nome igual não cria equivalência curricular para outro código.
 assert.equal(classificar('CC', {code:'CIN0007', name:'SISTEMAS DIGITAIS'}), 'Eletiva livre');
 assert.equal(classificar('all', {code:'CIN0037'}), 'Selecione seu curso');
});

test('TCCs e estágios são obrigatórios e constam nos períodos', () => {
 for (const [curso, codigo] of [['CC','CIN0151'],['IA','CIN0151'],['EC','CIN0035'],['EC','CIN0036'],['SI','CIN0188'],['SI','CIN0191']]) {
  assert.equal(classificar(curso, {code:codigo}), 'Obrigatória');
 }
 for (const curso of Object.keys(perfis)) {
  assert.deepEqual(Object.values(periodos[curso]).flat().sort(), [...perfis[curso].obrigatorias].sort());
 }
});

test('histórico antigo conserva conclusões e atualiza nomes e categorias', () => {
 const resultado = atualizarHistorico(perfis,
  {CC:['MATEMÁTICA DISCRETA','CONCEPÇÃO DE ARTEFATOS DIGITAIS'], EC:['ALGORITMOS E ESTRUTURA DE DADOS']},
  {CC:['TRABALHO DE CONCLUSÃO DE CURSO','REDES DEFINIDAS POR SOFTWARE']});
 assert.deepEqual(resultado.obrigatorias.CC, ['MATEMÁTICA DISCRETA PARA COMPUTAÇÃO','CONCEPCAO DE ARTEFATOS DIGITAIS','TRABALHO DE CONCLUSÃO DE CURSO']);
 assert.deepEqual(resultado.eletivas.CC, ['REDES DEFINIDAS POR SOFTWARE']);
 assert.deepEqual(resultado.obrigatorias.EC, ['ALGORITMOS E ESTRUTURAS DE DADOS']);
 assert.deepEqual(atualizarHistorico(perfis, resultado.obrigatorias, resultado.eletivas), resultado);
});
