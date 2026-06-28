import { describe, it, expect } from "vitest";
import { format, parse, short, words } from "../src/index";

describe("format", () => {
  it("formats with default options", () => {
    expect(format(1500000)).toBe("Rp 1.500.000");
    expect(format(0)).toBe("Rp 0");
    expect(format(1000)).toBe("Rp 1.000");
    expect(format(1000000000)).toBe("Rp 1.000.000.000");
  });

  it("formats without symbol", () => {
    expect(format(1500000, { symbol: false })).toBe("1.500.000");
  });

  it("formats with custom dot", () => {
    expect(format(1500000, { dot: "," })).toBe("Rp 1,500,000");
  });

  it("formats negative numbers", () => {
    expect(format(-1500000)).toBe("Rp -1.500.000");
  });

  it("formats with precision", () => {
    expect(format(1500000.5, { precision: 2 })).toBe("Rp 1.500.000,50");
  });

  it("formats small numbers", () => {
    expect(format(1)).toBe("Rp 1");
    expect(format(999)).toBe("Rp 999");
  });

  it("throws on invalid input", () => {
    expect(() => format(Infinity)).toThrow();
    expect(() => format(NaN)).toThrow();
  });
});

describe("parse", () => {
  it("parses standard Rupiah format", () => {
    expect(parse("Rp 1.500.000")).toBe(1500000);
  });

  it("parses without symbol", () => {
    expect(parse("1.500.000")).toBe(1500000);
  });

  it("parses plain number", () => {
    expect(parse("1500000")).toBe(1500000);
  });

  it("parses with spaces", () => {
    expect(parse("Rp 1.500.000")).toBe(1500000);
  });

  it("parses negative", () => {
    expect(parse("-1.500.000")).toBe(-1500000);
  });

  it("parses zero", () => {
    expect(parse("0")).toBe(0);
    expect(parse("Rp 0")).toBe(0);
  });

  it("throws on invalid input", () => {
    expect(() => parse("abc")).toThrow();
  });
});

describe("short", () => {
  it("formats billions (M)", () => {
    expect(short(2500000000)).toBe("Rp 2,5M");
    expect(short(1000000000)).toBe("Rp 1M");
  });

  it("formats millions (jt)", () => {
    expect(short(1500000)).toBe("Rp 1,5jt");
    expect(short(10000000)).toBe("Rp 10jt");
  });

  it("formats thousands (rb)", () => {
    expect(short(1500)).toBe("Rp 1,5rb");
    expect(short(50000)).toBe("Rp 50rb");
  });

  it("formats trillions (T)", () => {
    expect(short(1500000000000)).toBe("Rp 1,5T");
  });

  it("falls back to regular format for small numbers", () => {
    expect(short(999)).toBe("Rp 999");
  });

  it("formats without symbol", () => {
    expect(short(1500000, { symbol: false })).toBe("1,5jt");
  });

  it("formats negative", () => {
    expect(short(-1500000)).toBe("Rp -1,5jt");
  });

  it("respects precision", () => {
    expect(short(1550000, { precision: 0 })).toBe("Rp 2jt");
    expect(short(1550000, { precision: 2 })).toBe("Rp 1,55jt");
  });
});

describe("words (terbilang)", () => {
  it("converts zero", () => {
    expect(words(0)).toBe("nol");
  });

  it("converts single digits", () => {
    expect(words(1)).toBe("satu");
    expect(words(9)).toBe("sembilan");
  });

  it("converts tens", () => {
    expect(words(10)).toBe("sepuluh");
    expect(words(15)).toBe("lima belas");
    expect(words(20)).toBe("dua puluh");
    expect(words(25)).toBe("dua puluh lima");
  });

  it("converts hundreds", () => {
    expect(words(100)).toBe("seratus");
    expect(words(150)).toBe("seratus lima puluh");
    expect(words(200)).toBe("dua ratus");
  });

  it("converts thousands", () => {
    expect(words(1000)).toBe("seribu");
    expect(words(1500)).toBe("seribu lima ratus");
    expect(words(10000)).toBe("sepuluh ribu");
    expect(words(100000)).toBe("seratus ribu");
  });

  it("converts millions", () => {
    expect(words(1000000)).toBe("satu juta");
    expect(words(1500000)).toBe("satu juta lima ratus ribu");
    expect(words(10000000)).toBe("sepuluh juta");
  });

  it("converts billions", () => {
    expect(words(1000000000)).toBe("satu miliar");
    expect(words(2500000000)).toBe("dua miliar lima ratus juta");
  });

  it("converts trillions", () => {
    expect(words(1000000000000)).toBe("satu triliun");
  });

  it("converts negative numbers", () => {
    expect(words(-1500000)).toBe("minus satu juta lima ratus ribu");
  });

  it("converts complex numbers", () => {
    expect(words(1234567890)).toBe(
      "satu miliar dua ratus tiga puluh empat juta lima ratus enam puluh tujuh ribu delapan ratus sembilan puluh"
    );
  });

  it("throws on invalid input", () => {
    expect(() => words(Infinity)).toThrow();
    expect(() => words(NaN)).toThrow();
  });
});
