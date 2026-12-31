import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toName } from '../src/names.js';

for (const [input, expected] of [
  ['Straße prüfen', 'strasse-prufen'],
  ['STRAẞE PRÜFEN', 'strasse-prufen'],
  ['Smørrebrød', 'smorrebrod'],
  ['ØRESUND', 'oresund'],
  ['zażółć', 'zazolc'],
  ['ŁÓDŹ', 'lodz'],
  ['encyclopædia', 'encyclopaedia'],
  ['ÆTHER', 'aether'],
  ['Ǽ', 'ae'],
]) {
  test('folds Latin letters in ' + input, () => {
    assert.equal(toName(input), expected);
  });
}

test('retains words and marks in non-Latin scripts and other existing spellings', () => {
  assert.equal(toName('जाँच Straße 中文 شغّل'), 'जाँच-strasse-中文-شغّل');
  assert.equal(toName('Testleri çalıştır'), 'testleri-calistir');
  assert.equal(toName('Résumé: проверь файл'), 'resume-проверь-файл');
  assert.equal(toName('œ đ þ'), 'œ-đ-þ');
  assert.equal(toName('...'), 'prompt');
});

test('applies letter folding before the five-word and 48-code-point limits', () => {
  assert.equal(toName('one two three four æ six'), 'one-two-three-four-ae');
  assert.equal(toName('a'.repeat(47) + 'ßz'), 'a'.repeat(47) + 's');
  const prefix = '𠀀'.repeat(47);
  assert.equal(toName(prefix + 'æb'), prefix + 'a');
});

test('folded names use the existing collision and habit id endings', () => {
  assert.equal(toName('Straße prüfen', new Set(['strasse-prufen'])), 'strasse-prufen-2');
  const taken = new Set(['strasse-prufen']);
  const expected = toName('strasse prufen', new Set(taken), 'synthetic id');
  assert.equal(toName('Straße prüfen', taken, 'synthetic id'), expected);
  assert.equal(toName('Straße prüfen', taken, 'synthetic id'), expected + '-2');
});
