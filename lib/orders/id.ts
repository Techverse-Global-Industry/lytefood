/** Letters and digits that cannot be mistaken for each other when read aloud or copied. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export const ORDER_ID_PATTERN = /^[A-Z]{2}-[2-9A-HJKMNP-Z]{4}$/;

function randomBytes(count: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(count));
}

/** Branch code, then four random letters, such as AV-7K3Q. */
export function makeOrderId(branchCode: string, random = randomBytes): string {
  let suffix = "";
  for (const byte of random(4)) suffix += ALPHABET[byte % ALPHABET.length];
  return `${branchCode}-${suffix}`;
}
