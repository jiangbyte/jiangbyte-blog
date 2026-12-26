export interface JournalChartPalette {
  readonly id: 'nature' | 'science' | 'lancet' | 'jama';
  readonly label: string;
  readonly colors: readonly string[];
}

export const JOURNAL_CHART_PALETTES: readonly JournalChartPalette[] = [
  {
    id: 'nature',
    label: 'Nature / NPG',
    colors: [
      '#3C5488',
      '#4DBBD5',
      '#00A087',
      '#F39B7F',
      '#E64B35',
      '#8491B4',
      '#91D1C2',
      '#DC0000',
      '#7E6148',
      '#B09C85',
    ],
  },
  {
    id: 'science',
    label: 'Science / AAAS',
    colors: [
      '#3B4992',
      '#EE0000',
      '#008B45',
      '#631879',
      '#008280',
      '#BB0021',
      '#5F559B',
      '#A20056',
      '#808180',
      '#1B1919',
    ],
  },
  {
    id: 'lancet',
    label: 'The Lancet',
    colors: [
      '#00468B',
      '#ED0000',
      '#42B6ED',
      '#0099B4',
      '#925E9F',
      '#FDAF91',
      '#AD002A',
      '#ADB6B6',
      '#1B1919',
      '#6B6B6B',
    ],
  },
  {
    id: 'jama',
    label: 'JAMA',
    colors: [
      '#374E55',
      '#DF8F44',
      '#00A1D5',
      '#B24745',
      '#79AF97',
      '#6A6599',
      '#80796B',
      '#4E79A7',
      '#F28E2B',
      '#59A14F',
    ],
  },
] as const;

export const DEFAULT_JOURNAL_CHART_PALETTE = JOURNAL_CHART_PALETTES[0]!;

const hashSource = (value: string) =>
  [...value].reduce(
    (hash, character) => Math.imul(hash ^ character.codePointAt(0)!, 16777619) >>> 0,
    2166136261,
  );

export function selectJournalChartPalette(source: string, diagramIndex = 0): JournalChartPalette {
  const normalizedIndex = Number.isFinite(diagramIndex) ? Math.max(0, Math.trunc(diagramIndex)) : 0;
  const hash = hashSource(`${normalizedIndex}\u0000${source.trim()}`);
  return JOURNAL_CHART_PALETTES[hash % JOURNAL_CHART_PALETTES.length]!;
}

export function getJournalChartColor(palette: JournalChartPalette, index: number): string {
  const colors = palette.colors;
  const normalizedIndex = Number.isFinite(index) ? Math.trunc(index) : 0;
  return colors[((normalizedIndex % colors.length) + colors.length) % colors.length]!;
}

export function tintJournalColor(hexColor: string, strength = 0.14): string {
  const value = hexColor.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return hexColor;

  const normalizedStrength = Number.isFinite(strength) ? Math.min(1, Math.max(0, strength)) : 0.14;
  const channels = [0, 2, 4].map((offset) => {
    const channel = Number.parseInt(value.slice(offset, offset + 2), 16);
    return Math.round(channel * normalizedStrength + 255 * (1 - normalizedStrength));
  });
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

export function contrastTextForColor(hexColor: string): '#ffffff' | '#102430' {
  const value = hexColor.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(value)) return '#102430';

  const luminance = (color: string) => {
    const channels = [0, 2, 4].map((offset) => {
      const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
  };
  const colorLuminance = luminance(value);
  const inkLuminance = luminance('102430');
  const whiteContrast = 1.05 / (colorLuminance + 0.05);
  const inkContrast = (colorLuminance + 0.05) / (inkLuminance + 0.05);
  return whiteContrast >= inkContrast ? '#ffffff' : '#102430';
}
