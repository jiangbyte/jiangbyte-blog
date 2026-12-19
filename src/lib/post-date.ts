import { parseContentFilename } from './content-filename.ts';

export function parsePostDateFromFilename(source: string): Date | null {
  try {
    return parseContentFilename(source).date;
  } catch {
    return null;
  }
}
