export function publicUrl(href: string): string {
  try {
    const url = new URL(href, "https://bingo.local");
    url.hash = "";
    url.searchParams.delete("b");
    if (!/^[a-z][a-z0-9+.-]*:/i.test(href)) {
      return `${url.pathname}${url.search}`;
    }
    return url.toString();
  } catch {
    return href.split("#")[0] ?? href;
  }
}
