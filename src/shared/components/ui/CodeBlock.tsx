import React, { type ReactNode } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { useCopy } from "@/shared/hooks/useCopy";

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  wrap?: boolean;
  className?: string;
}

function highlightJsonLine(line: string): ReactNode {
  const nodes: ReactNode[] = [];
  const re =
    /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+\.?\d*)|\b(true|false|null)\b/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = re.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={key++} className="text-code-muted">
          {line.slice(lastIndex, match.index)}
        </span>,
      );
    }
    if (match[1] && match[2]) {
      nodes.push(
        <span key={key++} className="text-[#E5C88A] font-medium">
          {match[1]}
        </span>,
      );
      nodes.push(
        <span key={key++} className="text-code-muted">
          {match[2]}
        </span>,
      );
    } else if (match[1]) {
      nodes.push(
        <span key={key++} className="text-[#B4DAA0]">
          {match[1]}
        </span>,
      );
    } else if (match[3]) {
      nodes.push(
        <span key={key++} className="text-[#E5C88A]">
          {match[3]}
        </span>,
      );
    } else if (match[4]) {
      nodes.push(
        <span key={key++} className="text-[#83D1C2] font-semibold">
          {match[4]}
        </span>,
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    nodes.push(
      <span key={key} className="text-code-muted">
        {line.slice(lastIndex)}
      </span>,
    );
  }

  return nodes.length ? nodes : <span className="text-code-muted">{line}</span>;
}

function highlightBashLine(line: string): ReactNode {
  const nodes: ReactNode[] = [];
  const re = /\b(npx|npm|flatron|dotnet)\b|(--[a-zA-Z0-9-]+)|("[^"]*"|'[^']*')/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = re.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={key++} className="text-code">
          {line.slice(lastIndex, match.index)}
        </span>,
      );
    }
    if (match[1]) {
      nodes.push(
        <span key={key++} className="text-[#83D1C2] font-semibold">
          {match[1]}
        </span>,
      );
    } else if (match[2]) {
      nodes.push(
        <span key={key++} className="whitespace-nowrap text-[#E5C88A]">
          {match[2]}
        </span>,
      );
    } else if (match[3]) {
      nodes.push(
        <span key={key++} className="text-[#B4DAA0]">
          {match[3]}
        </span>,
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    nodes.push(
      <span key={key} className="text-code">
        {line.slice(lastIndex)}
      </span>,
    );
  }

  return nodes.length ? nodes : <span className="text-code">{line}</span>;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = "bash",
  filename,
  showLineNumbers = false,
  wrap = false,
  className = "",
}) => {
  const { copied, copy } = useCopy();
  const lines = code.trim().split("\n");

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-[var(--bg-code-border)] code-surface ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[var(--bg-code-border)] bg-[var(--bg-code-header)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          {filename ? (
            <span className="font-mono text-xs text-code font-medium">
              {filename}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 font-mono text-xs text-code-muted">
              <Terminal className="h-3.5 w-3.5 text-accent" />
              {language}
            </span>
          )}
        </div>

        <button
          onClick={() => copy(code)}
          type="button"
          className="flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs text-code transition-colors hover:bg-white/10 hover:text-code"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-success" />
              <span className="text-success font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-code-muted" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div tabIndex={wrap ? undefined : 0} role={wrap ? undefined : "region"} aria-label={wrap ? undefined : `${filename ?? language} code: ${lines[0]}`} className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-code">
        <pre className="flex flex-col gap-0.5 font-mono">
          {lines.map((line, idx) => (
            <span key={idx} className="flex min-h-[1.25rem]">
              {showLineNumbers && (
                <span className="mr-3 inline-block w-5 select-none text-right font-mono text-xs text-code-muted">
                  {idx + 1}
                </span>
              )}
              <span className={`min-w-0 flex-1 ${wrap ? "break-words whitespace-pre-wrap" : "whitespace-pre"}`}>
                {language === "json"
                  ? highlightJsonLine(line)
                  : language === "bash"
                    ? highlightBashLine(line)
                    : line}
              </span>
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
};
