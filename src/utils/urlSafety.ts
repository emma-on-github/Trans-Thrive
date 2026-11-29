export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatShortPerspective(perspective: string): string {
  switch (perspective) {
    case 'Transfeminine (MtF)':
      return 'MtF';
    case 'Transmasculine (FtM)':
      return 'FtM';
    case 'Non-Binary':
      return 'Non-Binary';
    default:
      return 'Community';
  }
}
