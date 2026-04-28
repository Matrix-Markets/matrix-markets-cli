const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const GREEN = "\x1b[32m";
const RED = "\x1b[31m";
const YELLOW = "\x1b[33m";
const CYAN = "\x1b[36m";
const WHITE = "\x1b[37m";
const GRAY = "\x1b[90m";

export function success(msg: string) {
  console.log(`${GREEN}${msg}${RESET}`);
}

export function error(msg: string) {
  console.error(`${RED}error:${RESET} ${msg}`);
}

export function warn(msg: string) {
  console.log(`${YELLOW}${msg}${RESET}`);
}

export function info(msg: string) {
  console.log(`${CYAN}${msg}${RESET}`);
}

export function dim(msg: string) {
  console.log(`${DIM}${msg}${RESET}`);
}

export function heading(msg: string) {
  console.log(`\n${BOLD}${WHITE}${msg}${RESET}`);
}

export function kv(key: string, value: string | number | boolean | null | undefined) {
  const v = value === null || value === undefined ? "-" : String(value);
  console.log(`  ${GRAY}${key.padEnd(20)}${RESET}${v}`);
}

export function table(headers: string[], rows: string[][]) {
  const widths = headers.map((h, i) =>
    Math.max(h.length, ...rows.map((r) => (r[i] || "").length))
  );

  const sep = widths.map((w) => "─".repeat(w + 2)).join("┼");
  const headerLine = headers
    .map((h, i) => ` ${BOLD}${h.padEnd(widths[i])}${RESET} `)
    .join("│");

  console.log(headerLine);
  console.log(sep);
  for (const row of rows) {
    const line = row
      .map((cell, i) => ` ${cell.padEnd(widths[i])} `)
      .join("│");
    console.log(line);
  }
}

export function pnlColor(value: string | number): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (n > 0) return `${GREEN}+${n}${RESET}`;
  if (n < 0) return `${RED}${n}${RESET}`;
  return String(n);
}

export function sideColor(side: string): string {
  return side === "B" || side.toLowerCase() === "buy"
    ? `${GREEN}${side}${RESET}`
    : `${RED}${side}${RESET}`;
}
