const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const ID_RE = /^[23456789abcdefghjkmnpqrstuvwxyz]{7}$/;

export function isShortId(value: string): boolean {
  return ID_RE.test(value);
}

export function makeShortId(bytes: Uint8Array = randomBytes(7)): string {
  const out = Array.from(
    { length: 7 },
    (_, i) => ALPHABET[bytes[i % bytes.length]! % ALPHABET.length],
  );
  return out.join("");
}

function randomBytes(n: number): Uint8Array {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    return crypto.getRandomValues(new Uint8Array(n));
  }
  const buf = new Uint8Array(n);
  for (let i = 0; i < n; i++) buf[i] = Math.floor(Math.random() * 256);
  return buf;
}
