import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillTemplate, toTemplate, variablesOf } from '../src/habits.js';

const id = '550e8400-e29b-41d4-a716-446655440000';

test('a UUID is one argument, even next to punctuation', () => {
  assert.equal(toTemplate(`open ${id} now`), 'open {uuid} now');
  assert.equal(toTemplate(`inspect (${id}), commit abc1234, line 42`),
    'inspect ({uuid}), commit {commit}, line {number}');
});

test('UUID arguments are numbered independently and can be filled', () => {
  const other = 'ABCDEF01-2345-4678-9ABC-DEF012345678';
  const prompt = `compare ${id} with ${other}`;
  const template = toTemplate(prompt);
  assert.equal(template, 'compare {uuid} with {uuid2}');
  assert.deepEqual(variablesOf(template), ['uuid', 'uuid2']);
  assert.equal(fillTemplate(template, { uuid: id, uuid2: other }), prompt);
});

test('UUIDs inside URLs, paths and quoted text keep their enclosing type', () => {
  assert.equal(toTemplate(`open https://example.org/${id} /tmp/${id} "${id}"`),
    'open {url} {path} {text}');
});

test('partial UUIDs and parts of longer identifiers are not UUID arguments', () => {
  for (const value of [id.slice(1), id + '0', 'x' + id, id + '_suffix']) {
    assert.ok(!variablesOf(toTemplate(value)).includes('uuid'));
  }
});
