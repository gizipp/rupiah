// Indonesian word representations for numbers
const SATUAN = [
  "", "satu", "dua", "tiga", "empat", "lima",
  "enam", "tujuh", "delapan", "sembilan",
];

const BELASAN = [
  "sepuluh", "sebelas", "dua belas", "tiga belas", "empat belas",
  "lima belas", "enam belas", "tujuh belas", "delapan belas", "sembilan belas",
];

const PULUHAN = [
  "", "", "dua puluh", "tiga puluh", "empat puluh", "lima puluh",
  "enam puluh", "tujuh puluh", "delapan puluh", "sembilan puluh",
];

const SATUAN_BESAR = ["", "ribu", "juta", "miliar", "triliun", "kuadriliun"];

/**
 * Convert a number (0-999) to Indonesian words.
 */
function chunkToWords(n: number): string {
  if (n === 0) return "";
  if (n < 10) return SATUAN[n];
  if (n < 20) return BELASAN[n - 10];
  if (n < 100) {
    const puluh = Math.floor(n / 10);
    const sisa = n % 10;
    return PULUHAN[puluh] + (sisa ? " " + SATUAN[sisa] : "");
  }
  const ratus = Math.floor(n / 100);
  const sisa = n % 100;
  const prefix = ratus === 1 ? "seratus" : SATUAN[ratus] + " ratus";
  return prefix + (sisa ? " " + chunkToWords(sisa) : "");
}

/**
 * Convert a number to Indonesian words (terbilang).
 *
 * @example
 * words(1500000) // "satu juta lima ratus ribu"
 * words(0)       // "nol"
 */
export function words(amount: number): string {
  if (!Number.isFinite(amount)) throw new Error("Amount must be a finite number");

  const isNegative = amount < 0;
  const n = Math.abs(Math.floor(amount));

  if (n === 0) return "nol";

  // Special case: 1000 → "seribu"
  if (n === 1000) return isNegative ? "minus seribu" : "seribu";

  const parts: string[] = [];
  let remaining = n;
  let unitIndex = 0;

  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      let chunkStr = chunkToWords(chunk);
      let unit = SATUAN_BESAR[unitIndex];
      // Special case: 1000 → "seribu" not "satu ribu"
      if (unitIndex === 1 && chunk === 1) {
        chunkStr = "seribu";
        unit = "";
      }
      parts.unshift(chunkStr + (unit ? " " + unit : ""));
    }
    remaining = Math.floor(remaining / 1000);
    unitIndex++;
  }

  const result = parts.join(" ");
  return isNegative ? "minus " + result : result;
}

export interface FormatOptions {
  /** Thousand separator. Default: "." */
  dot?: string;
  /** Decimal separator. Default: "," */
  decimal?: string;
  /** Include "Rp" prefix. Default: true */
  symbol?: boolean;
  /** Decimal places. Default: 0 */
  precision?: number;
}

/**
 * Format a number as Indonesian Rupiah.
 *
 * @example
 * format(1500000)              // "Rp 1.500.000"
 * format(1500000, { symbol: false })  // "1.500.000"
 * format(1500000, { dot: ',' })       // "Rp 1,500,000"
 */
export function format(amount: number, options?: FormatOptions): string {
  const {
    dot = ".",
    decimal = ",",
    symbol = true,
    precision = 0,
  } = options ?? {};

  if (!Number.isFinite(amount)) throw new Error("Amount must be a finite number");

  const isNegative = amount < 0;
  const abs = Math.abs(amount);

  let intPart: string;
  let decPart = "";

  if (precision > 0) {
    const fixed = abs.toFixed(precision);
    const [int, dec] = fixed.split(".");
    intPart = int;
    decPart = dec ?? "";
  } else {
    intPart = Math.floor(abs).toString();
  }

  // Add thousand separators
  const formatted = intPart.replace(/(\d)(?=(\d{3})+$)/g, `$1${dot}`);

  let result = formatted;
  if (decPart) {
    result += decimal + decPart;
  }
  if (isNegative) {
    result = "-" + result;
  }

  return symbol ? `Rp ${result}` : result;
}

/**
 * Parse a Rupiah string to number.
 *
 * @example
 * parse("Rp 1.500.000")    // 1500000
 * parse("1.500.000")       // 1500000
 * parse("Rp 1,5jt")        // NaN (use short() for abbreviations)
 */
export function parse(text: string): number {
  if (typeof text !== "string") throw new Error("Input must be a string");

  // Remove "Rp", spaces, and thousand separators (dots/commas used as thousands)
  const cleaned = text
    .replace(/rp\s*/gi, "")
    .replace(/\s/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "") // dots as thousands
    .replace(/,(?=\d{3}(\D|$))/g, ""); // commas as thousands

  // Handle comma as decimal separator
  const withDotDecimal = cleaned.replace(",", ".");

  const num = Number(withDotDecimal);
  if (!Number.isFinite(num)) throw new Error(`Cannot parse "${text}" as number`);
  return num;
}

export interface ShortOptions {
  /** Decimal places for abbreviation. Default: 1 */
  precision?: number;
  /** Include "Rp" prefix. Default: true */
  symbol?: boolean;
}

const SHORT_UNITS = [
  { threshold: 1_000_000_000_000, suffix: "T" },
  { threshold: 1_000_000_000, suffix: "M" },
  { threshold: 1_000_000, suffix: "jt" },
  { threshold: 1_000, suffix: "rb" },
];

/**
 * Format a number as short Rupiah abbreviation.
 *
 * @example
 * short(1500000)     // "Rp 1,5jt"
 * short(2500000000)  // "Rp 2,5M"
 * short(1500000000000) // "Rp 1,5T"
 */
export function short(amount: number, options?: ShortOptions): string {
  const { precision = 1, symbol = true } = options ?? {};

  if (!Number.isFinite(amount)) throw new Error("Amount must be a finite number");

  const isNegative = amount < 0;
  const abs = Math.abs(amount);

  for (const { threshold, suffix } of SHORT_UNITS) {
    if (abs >= threshold) {
      const value = abs / threshold;
      // Remove trailing zeros: 1.5 → "1.5", 2.0 → "2"
      const formatted = Number(value.toFixed(precision)).toString().replace(".", ",");
      const result = `${formatted}${suffix}`;
      return symbol ? `Rp ${isNegative ? "-" : ""}${result}` : `${isNegative ? "-" : ""}${result}`;
    }
  }

  return format(amount, { symbol });
}
