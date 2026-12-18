const AUTO_DESCRIPTION_LENGTH = 160;

interface DescriptionSource {
  body?: string;
  data: {
    description?: string;
  };
}

export function stripMarkdown(body = ''): string {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<https?:\/\/[^>]+>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}(?:#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/\[\^[^\]]+\]/g, ' ')
    .replace(/[*_~`>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getPostDescription(post: DescriptionSource): string {
  const explicit = post.data.description?.trim();
  if (explicit) return explicit;

  const plainText = stripMarkdown(post.body);
  const characters = [...plainText];
  if (characters.length <= AUTO_DESCRIPTION_LENGTH) return plainText;

  return `${characters.slice(0, AUTO_DESCRIPTION_LENGTH - 1).join('')}…`;
}
