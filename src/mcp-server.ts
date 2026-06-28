/**
 * MCP (Model Context Protocol) server for rupiah.
 *
 * Exposes rupiah tools for AI agents:
 * - format_rupiah: Format number as Rupiah
 * - parse_rupiah: Parse Rupiah string to number
 * - terbilang: Convert number to Indonesian words
 * - short_rupiah: Format as short abbreviation
 *
 * @example
 * ```bash
 * npx rupiah-mcp
 * ```
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { format, parse, short, words } from "./index.js";

const server = new McpServer({
  name: "rupiah",
  version: "0.1.0",
  description: "Indonesian Rupiah toolkit. Format, parse, abbreviate, and convert numbers to Indonesian words (terbilang).",
});

server.tool(
  "format_rupiah",
  "Format angka menjadi string Rupiah Indonesia. Contoh: 1500000 → 'Rp 1.500.000'",
  {
    amount: z.number().describe("Angka yang akan diformat. Contoh: 1500000"),
    symbol: z.boolean().optional().describe("Sertakan simbol 'Rp'. Default: true"),
    dot: z.string().optional().describe("Pemisah ribuan. Default: '.' (titik)"),
  },
  async ({ amount, symbol, dot }) => {
    const result = format(amount, { symbol, dot });
    return { content: [{ type: "text", text: result }] };
  }
);

server.tool(
  "parse_rupiah",
  "Parse string Rupiah menjadi angka. Contoh: 'Rp 1.500.000' → 1500000",
  {
    text: z.string().describe("String Rupiah. Contoh: 'Rp 1.500.000' atau '1.500.000'"),
  },
  async ({ text }) => {
    const result = parse(text);
    return { content: [{ type: "text", text: result.toString() }] };
  }
);

server.tool(
  "terbilang",
  "Ubah angka menjadi kata-kata bahasa Indonesia (terbilang). Contoh: 1500000 → 'satu juta lima ratus ribu'",
  {
    amount: z.number().describe("Angka yang akan dikonversi. Contoh: 1500000"),
  },
  async ({ amount }) => {
    const result = words(amount);
    return { content: [{ type: "text", text: result }] };
  }
);

server.tool(
  "short_rupiah",
  "Format angka sebagai singkatan Rupiah. Contoh: 1500000 → 'Rp 1,5jt', 2500000000 → 'Rp 2,5M'",
  {
    amount: z.number().describe("Angka yang akan disingkat. Contoh: 1500000"),
    precision: z.number().optional().describe("Jumlah desimal. Default: 1"),
  },
  async ({ amount, precision }) => {
    const result = short(amount, { precision });
    return { content: [{ type: "text", text: result }] };
  }
);

export { server };

// Run if executed directly
const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const transport = new StdioServerTransport();
  server.connect(transport).catch(console.error);
}
