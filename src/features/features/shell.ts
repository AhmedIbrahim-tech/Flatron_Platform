export type Shell = "bash" | "powershell";

/**
 * Characters that keep a special meaning inside double quotes in at least one
 * of bash, PowerShell or cmd.exe. Curly quotes count because PowerShell treats
 * them as straight ones.
 */
const UNSAFE_IN_DOUBLE_QUOTES = /[$`"\\%!\u201C\u201D\u201E\u2018\u2019\u201A\u201B]/;
const POWERSHELL_SINGLE_QUOTES = /['\u2018\u2019\u201A\u201B]/g;
const SAFE_UNQUOTED = /^[A-Za-z0-9._/@-]+$/;

/**
 * Replaces control characters with a space, so that pasted text can never
 * start a new command line.
 */
export function stripControlChars(value: string): string {
  return value.replace(/\p{Cc}+/gu, " ").trim();
}

/**
 * Quotes one argument for pasting into a terminal. Ordinary text gets double
 * quotes, which every shell reads the same way. Text containing a character
 * some shell would expand gets single quotes, where nothing is expanded; only
 * the way to write a quote inside them differs between shells.
 */
export function quoteShellArg(value: string, shell: Shell): string {
  const text = stripControlChars(value);
  if (!UNSAFE_IN_DOUBLE_QUOTES.test(text)) {
    return `"${text}"`;
  }
  return shell === "powershell"
    ? `'${text.replace(POWERSHELL_SINGLE_QUOTES, "$&$&")}'`
    : `'${text.replaceAll("'", `'\\''`)}'`;
}

/** Leaves identifier-like values bare and quotes everything else. */
export function formatShellArg(value: string, shell: Shell): string {
  const text = stripControlChars(value);
  return SAFE_UNQUOTED.test(text) ? text : quoteShellArg(text, shell);
}

export function detectShell(): Shell {
  return /Windows/i.test(navigator.userAgent) ? "powershell" : "bash";
}
