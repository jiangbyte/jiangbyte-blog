const POST_FILENAME_DATE = /^(\d{4})-(\d{2})-(\d{2})(?:-|$)/;

export function parsePostDateFromFilename(source: string): Date | null {
  const filename = source.split('/').at(-1) ?? '';
  const match = POST_FILENAME_DATE.exec(filename);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}
