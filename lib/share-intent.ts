export function tweetIntent(url: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(url)}`;
}

export function whatsappIntent(url: string): string {
  return `https://wa.me/?text=${encodeURIComponent(url)}`;
}

export function isUrlOnlyShareText(text: string, url: string): boolean {
  return text.trim() === url.trim();
}
