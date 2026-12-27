import { useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import type { DocCodeLanguage } from '../../data/docsTypes';

interface DocsCodeBlockProps {
  code: string;
  language: DocCodeLanguage;
  title?: string;
}

const BASH_BINARIES = new Set([
  'rl-ctl',
  'site-agent',
  'docker',
  'compose',
  'printf',
  'curl',
  'chmod',
  'systemctl',
  'python',
]);

function highlightBashLine(line: string, lineKey: number): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return (
      <span style={{ color: 'var(--ink-4)' }}>{line}</span>
    );
  }

  const tokenRegex = /("(?:\\.|[^"\\])*"|'[^']*'|#.*$|\$[A-Za-z_][A-Za-z0-9_]*|\$\{[^}]+\}|--?[A-Za-z0-9-]+|[\\|<>]+)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      const before = line.slice(lastIndex, match.index);
      parts.push(renderBashPlain(before, `${lineKey}-p-${idx++}`));
    }
    const tok = match[0];
    if (tok.startsWith('#')) {
      parts.push(
        <span key={`${lineKey}-c-${idx++}`} style={{ color: 'var(--ink-4)' }}>
          {tok}
        </span>,
      );
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      parts.push(
        <span key={`${lineKey}-s-${idx++}`} style={{ color: '#0d703e' }}>
          {tok}
        </span>,
      );
    } else if (tok.startsWith('$')) {
      parts.push(
        <span key={`${lineKey}-v-${idx++}`} style={{ color: '#945200' }}>
          {tok}
        </span>,
      );
    } else if (tok.startsWith('-')) {
      parts.push(
        <span key={`${lineKey}-f-${idx++}`} style={{ color: 'var(--accent)' }}>
          {tok}
        </span>,
      );
    } else {
      parts.push(
        <span key={`${lineKey}-o-${idx++}`} style={{ color: 'var(--ink-3)', fontWeight: 600 }}>
          {tok}
        </span>,
      );
    }
    lastIndex = match.index + tok.length;
  }

  if (lastIndex < line.length) {
    parts.push(renderBashPlain(line.slice(lastIndex), `${lineKey}-end`));
  }

  return parts;
}

function renderBashPlain(chunk: string, keyPrefix: string): ReactNode {
  const words = chunk.split(/(\s+)/);
  return words.map((w, i) => {
    if (BASH_BINARIES.has(w)) {
      return (
        <span key={`${keyPrefix}-${i}`} style={{ color: 'var(--ink)', fontWeight: 600 }}>
          {w}
        </span>
      );
    }
    return <span key={`${keyPrefix}-${i}`}>{w}</span>;
  });
}

function highlightJsonLine(line: string, lineKey: number): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('//')) {
    return <span style={{ color: 'var(--ink-4)' }}>{line}</span>;
  }

  const tokenRegex = /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    if (match[1]) {
      const colonIdx = match[1].lastIndexOf(':');
      parts.push(
        <span key={`${lineKey}-k-${idx++}`} style={{ color: 'var(--accent)' }}>
          {match[1].slice(0, colonIdx)}
        </span>,
      );
      parts.push(
        <span key={`${lineKey}-cl-${idx++}`} style={{ color: 'var(--ink-3)' }}>
          {match[1].slice(colonIdx)}
        </span>,
      );
    } else if (match[2]) {
      parts.push(
        <span key={`${lineKey}-s-${idx++}`} style={{ color: '#0d703e' }}>
          {match[2]}
        </span>,
      );
    } else {
      parts.push(
        <span key={`${lineKey}-n-${idx++}`} style={{ color: '#945200' }}>
          {match[0]}
        </span>,
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }

  return parts;
}

function highlightYamlLine(line: string, lineKey: number): ReactNode {
  const trimmed = line.trimStart();
  if (trimmed.startsWith('#')) {
    return <span style={{ color: 'var(--ink-4)' }}>{line}</span>;
  }
  const keyMatch = /^(\s*)([A-Za-z0-9_.-]+)(\s*:)(.*)$/.exec(line);
  if (!keyMatch) return line;
  return (
    <>
      {keyMatch[1]}
      <span style={{ color: 'var(--accent)' }}>{keyMatch[2]}</span>
      <span style={{ color: 'var(--ink-3)' }}>{keyMatch[3]}</span>
      <span style={{ color: '#0d703e' }}>{keyMatch[4]}</span>
    </>
  );
}

function highlightLine(line: string, language: DocCodeLanguage, idx: number): ReactNode {
  if (!line) return ' ';
  if (language === 'bash') return highlightBashLine(line, idx);
  if (language === 'json') return highlightJsonLine(line, idx);
  if (language === 'yaml') return highlightYamlLine(line, idx);
  return line;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function DocsCodeBlock({ code, language, title }: DocsCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');

  const handleCopy = async () => {
    const ok = await copyText(code.replace(/\n$/, ''));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const copyButton = (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Копировать"
      title={copied ? 'Скопировано' : 'Копировать'}
      className="inline-flex h-7 w-7 items-center justify-center rounded border transition-colors cursor-pointer shrink-0"
      style={{
        backgroundColor: copied ? 'var(--ok-soft)' : 'var(--panel)',
        borderColor: copied ? 'var(--ok-line)' : 'var(--line)',
        color: copied ? 'var(--ok)' : 'var(--ink-3)',
      }}
    >
      {copied ? (
        <Check className="w-3.5 h-3.5" aria-hidden="true" />
      ) : (
        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <div
      className="relative my-5 overflow-hidden rounded-lg border"
      style={{
        backgroundColor: 'var(--panel-2)',
        borderColor: 'var(--line)',
      }}
    >
      {title && (
        <div
          className="flex items-center justify-between gap-3 border-b px-3.5 py-2"
          style={{
            backgroundColor: 'var(--sidebar-bg)',
            borderColor: 'var(--line)',
          }}
        >
          <span className="truncate text-xs font-medium" style={{ color: 'var(--ink-2)' }}>
            {title}
          </span>
          {copyButton}
        </div>
      )}

      {!title && <div className="absolute top-2 right-2 z-10">{copyButton}</div>}

      <div className="overflow-x-auto">
        <pre
          className={`m-0 py-3 font-mono-tech text-[0.78125rem] leading-[1.65] ${
            !title ? 'pr-11' : ''
          }`}
          style={{ color: 'var(--ink-2)' }}
        >
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx}>
                  <td
                    aria-hidden="true"
                    className="select-none align-top text-right pr-3 pl-3.5 border-r w-[1%]"
                    style={{
                      color: 'var(--ink-4)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    {idx + 1}
                  </td>
                  <td className="align-top pl-3.5 pr-4 whitespace-pre">
                    <code>{highlightLine(line, language, idx)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </pre>
      </div>
    </div>
  );
}
