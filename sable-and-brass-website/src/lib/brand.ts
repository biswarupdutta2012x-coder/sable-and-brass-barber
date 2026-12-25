/** Short monogram for the circular logo mark, derived from the business name. */
export function getMonogram(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => word.replace(/[^A-Za-z0-9&]/g, ''))
    .filter((word) => word.length > 0 && word !== '&' && word.toLowerCase() !== 'and');

  if (name.includes('&') && words.length >= 2) {
    return `${words[0][0]}&${words[1][0]}`.toUpperCase();
  }

  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }

  return (words[0] ?? name).slice(0, 3).toUpperCase();
}
