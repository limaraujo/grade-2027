import test from 'node:test';
import assert from 'node:assert/strict';
import curriculos from '../data/curriculos.json' with { type: 'json' };
import { criarClassificador } from '../src/domain/curriculo/curriculo.js';
import { conclusoesLegadas, limparConclusaoLegada } from '../src/domain/historico/historicoLocal.js';

const { classificar, nomeCanonico } = criarClassificador(curriculos);
const disciplina = { code: 'CIN0132', name: 'MATEMÁTICA DISCRETA PARA COMPUTAÇÃO' };

test('marcação antiga aparece no histórico e um desmarque a remove', () => {
  const legadas = conclusoesLegadas(['CIN0132'], [disciplina], 'CC', classificar, nomeCanonico);
  assert.deepEqual(legadas.obrigatorias, ['MATEMÁTICA DISCRETA PARA COMPUTAÇÃO']);
  assert.deepEqual(limparConclusaoLegada(['CIN0132'], [disciplina], 'CC', 'Matemática Discreta', nomeCanonico), []);
  assert.deepEqual(conclusoesLegadas([], [disciplina], 'CC', classificar, nomeCanonico).obrigatorias, []);
});
