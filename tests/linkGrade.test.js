import test from 'node:test';
import assert from 'node:assert/strict';
import { criarLinkGrade, lerLinkGrade } from '../src/domain/grade/linkGrade.js';
import { validarDisciplinaLocal } from '../src/domain/catalogo/disciplinasLocais.js';

test('link preserva o caminho do Pages, turmas locais e apenas as cores selecionadas', () => {
  const local = validarDisciplinaLocal({ name: 'Cálculo & Física + IA', hours: 30,
    meetings: [{ day: 3, start: 10, end: 12 }] });
  const turma = { id: 'CIN0140-01', code: 'CIN0140' };
  const url = new URL(criarLinkGrade('https://example.org/grade-2027/?x=1#grade',
    [local, turma], { CIN0140: '#abcdef', outra: '#111111' }));
  assert.equal(url.pathname, '/grade-2027/');
  assert.equal(url.search, '');
  assert.ok(!url.hash.includes('outra'));
  assert.deepEqual(lerLinkGrade(url.hash, new Map([[turma.id, turma]])),
    { turmas: [local, turma], cores: { CIN0140: '#abcdef' } });
  assert.ok(lerLinkGrade(url.hash, new Map()).invalido);
});

test('ignora navegação normal e rejeita conteúdo local inválido', () => {
  assert.equal(lerLinkGrade('#grade', new Map()), null);
  assert.ok(lerLinkGrade('#grade-2027-1?local=%7B', new Map()).invalido);
});
