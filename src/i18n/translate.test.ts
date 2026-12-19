import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveUiLocaleFromLanguages, translate } from './translate.ts';

test('renders Chinese interface messages with parameters', () => {
  assert.equal(
    translate('zh-CN', 'pagination.summary', {
      current: 2,
      total: 4,
      perPage: 10,
    }),
    '第 2 页，共 4 页 · 每页 10 篇文章',
  );
});

test('renders English interface messages with parameters', () => {
  assert.equal(
    translate('en', 'pagination.summary', {
      current: 2,
      total: 4,
      perPage: 10,
    }),
    'Page 2 of 4 · 10 articles per page',
  );
});

test('leaves unknown placeholders untouched', () => {
  assert.equal(translate('en', 'home.headingSearch', {}), 'Search: {query}');
});

test('resolves the interface locale from browser language preferences', () => {
  assert.equal(resolveUiLocaleFromLanguages(['zh-CN']), 'zh-CN');
  assert.equal(resolveUiLocaleFromLanguages(['zh-Hant-TW']), 'zh-CN');
  assert.equal(resolveUiLocaleFromLanguages(['en-US']), 'en');
  assert.equal(resolveUiLocaleFromLanguages(['en-GB', 'zh-CN']), 'en');
  assert.equal(resolveUiLocaleFromLanguages(['fr-FR', 'zh-CN']), 'zh-CN');
  assert.equal(resolveUiLocaleFromLanguages(['ja-JP']), 'en');
  assert.equal(resolveUiLocaleFromLanguages([], 'zh-CN'), 'zh-CN');
});
