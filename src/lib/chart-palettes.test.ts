import assert from 'node:assert/strict';
import test from 'node:test';
import {
  JOURNAL_CHART_PALETTES,
  contrastTextForColor,
  getJournalChartColor,
  selectJournalChartPalette,
  tintJournalColor,
} from './chart-palettes.ts';

test('journal chart palettes are curated, long enough, and internally distinct', () => {
  assert.equal(JOURNAL_CHART_PALETTES.length, 4);
  for (const palette of JOURNAL_CHART_PALETTES) {
    assert.ok(palette.colors.length >= 10);
    assert.equal(new Set(palette.colors).size, palette.colors.length);
  }
});

test('palette selection is deterministic while allowing controlled variation by diagram', () => {
  const source = 'xychart-beta\n  bar "A" [1, 2, 3]';
  assert.equal(selectJournalChartPalette(source, 0), selectJournalChartPalette(source, 0));

  const selectedIds = new Set(
    Array.from({ length: 24 }, (_, index) => selectJournalChartPalette(source, index).id),
  );
  assert.ok(selectedIds.size > 1);
});

test('chart labels choose a readable contrast color', () => {
  assert.equal(contrastTextForColor('#3C5488'), '#ffffff');
  assert.equal(contrastTextForColor('#F0E442'), '#102430');
});

test('diagram element colors cycle predictably through the selected palette', () => {
  const palette = JOURNAL_CHART_PALETTES[0]!;
  assert.equal(getJournalChartColor(palette, 0), palette.colors[0]);
  assert.equal(getJournalChartColor(palette, 1), palette.colors[1]);
  assert.equal(getJournalChartColor(palette, palette.colors.length), palette.colors[0]);
  assert.equal(getJournalChartColor(palette, -1), palette.colors.at(-1));
});

test('diagram fills can be softened into deterministic journal tints', () => {
  assert.equal(tintJournalColor('#000000', 0.1), '#e6e6e6');
  assert.equal(tintJournalColor('#FFFFFF', 0.1), '#ffffff');
  assert.equal(tintJournalColor('#FF0000', 0.2), '#ffcccc');
});
