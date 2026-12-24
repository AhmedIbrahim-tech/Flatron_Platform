export type Shell = "bash" | "powershell";

const UNSAFE_IN_DOUBLE_QUOTES = /[$`"\\%!\u201C\u201D\u201E\u2018\u2019\u201A\u201B]/;
const POWERSHELL_SINGLE_QUOTES = /['\u2018\u2019\u201A\u201B]/g;
const SAFE_UNQUOTED = /^[A-Za-z0-9._/@-]+$/;

export function stripControlChars(value: string): string {
  return value.replace(/\p{Cc}+/gu, " ").trim();
}

export function quoteShellArg(value: string, shell: Shell): string {
  const text = stripControlChars(value);
  if (!UNSAFE_IN_DOUBLE_QUOTES.test(text)) {
    return `"${text}"`;
  }
  return shell === "powershell"
    ? `'${text.replace(POWERSHELL_SINGLE_QUOTES, "$&$&")}'`
    : `'${text.replaceAll("'", `'\\''`)}'`;
}

export function formatShellArg(value: string, shell: Shell): string {
  const text = stripControlChars(value);
  return SAFE_UNQUOTED.test(text) ? text : quoteShellArg(text, shell);
}

export function detectShell(): Shell {
  return /Windows/i.test(navigator.userAgent) ? "powershell" : "bash";
}
