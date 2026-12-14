import test from 'node:test';
import assert from 'node:assert/strict';
import { armazenamento, validarBackup } from '../src/domain/storage/persistencia.js';

test('rejeita histórico inválido antes de restaurar o planejamento', () => {
  for (const valor of [123, {}, ['Algoritmos', 123]]) {
    assert.throws(() => validarBackup({selected: [], completedRequired: {CC: valor}}));
    assert.throws(() => validarBackup({selected: [], completedElectives: {CC: valor}}));
  }
  const backup = {selected: ['CIN0140-01'], completedRequired: {CC: ['Algoritmos']}};
  assert.equal(validarBackup(backup), backup);
});

test('falhas do armazenamento não interrompem a aplicação', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Bloqueado'); } });
    assert.equal(armazenamento.getItem('grade'), null);
    assert.doesNotThrow(() => armazenamento.setItem('grade', '[]'));
    assert.equal(armazenamento.erro, true);
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});
