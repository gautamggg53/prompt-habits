import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHistory } from '../src/index.js';

const isKept = (text) => parseHistory(JSON.stringify({ text, time: 1 }), (line) => line).length === 1;

test('skips passwords written in Turkish', () => {
  for (const text of [
    'şifre: kedicik',
    'veritabanına bağlan, şifre=kedicik',
    'Şifre: kedicik ile giriş yap',
    'ŞİFRE: kedicik',
    'şifrem: kedicik',
    'sunucunun parolası: kedicik',
    'DB_ŞİFRE=kedicik',
  ]) {
    assert.ok(!isKept(text), text);
  }
});

test('keeps prompts that only talk about passwords in Turkish', () => {
  for (const text of ['şifre sıfırlama sayfasını düzelt', 'parola alanını kontrol et', 'şifreleme kodunu açıkla']) {
    assert.ok(isKept(text), text);
  }
});
