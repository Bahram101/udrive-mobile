const CYRILLIC_TO_LATIN: Record<string, string> = {
  А: "A",
  В: "B",
  Е: "E",
  К: "K",
  М: "M",
  Н: "H",
  О: "O",
  Р: "P",
  С: "C",
  Т: "T",
  У: "Y",
  Х: "X",
};

const MODERN_KZ_PLATE_REGEX = /^\d{3}[A-Z]{2,3}(0[1-9]|1\d|20)$/;
const OLD_KZ_PLATE_REGEX = /^[A-Z]\d{3}[A-Z]{2,3}$/;

/**
 * Normalizes a Kazakhstan license plate: trims, removes spaces and dashes,
 * uppercases, and maps Cyrillic look-alike letters to Latin equivalents.
 */
export function normalizeCarNumber(value: string): string {
  return value
    .trim()
    .replace(/[\s-]+/g, "")
    .toUpperCase()
    .replace(/[АВЕКМНОРСТУХ]/g, (char) => CYRILLIC_TO_LATIN[char] ?? char);
}

export function isValidKzCarNumber(value: string): boolean {
  const normalized = normalizeCarNumber(value);
  return (
    MODERN_KZ_PLATE_REGEX.test(normalized) ||
    OLD_KZ_PLATE_REGEX.test(normalized)
  );
}
