import { useMemo, useState, type ReactNode } from 'react';
import { IconCheck, IconCode, IconCopy } from './Icons';

interface CodeBlockProps {
  title?: string;
  code: string;
  lang?: 'th' | 'en';
}

interface Token {
  type: 'plain' | 'comment' | 'string' | 'keyword' | 'boolean' | 'number' | 'fn' | 'type' | 'punct';
  value: string;
}

const KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'await',
  'async',
  'instanceof',
  'typeof',
  'type',
  'interface',
  'as',
  'default',
]);

const BOOLEANS = new Set(['true', 'false', 'null', 'undefined']);

const TYPES_AND_BUILTINS = new Set([
  'console',
  'Date',
  'Error',
  'TypeError',
  'RangeError',
  'ThaiID',
  'ThaiIDInfo',
  'ThaiIDError',
  'ThaiAddress',
  'BOTHoliday',
  'ThaiBahtError',
  'ThaiPhone',
  'ThaiPhoneError',
  'ThaiPhoneInfo',
  'ThaiDateStyle',
  'String',
  'Number',
  'Boolean',
  'Array',
  'Object',
  'Map',
  'Set',
  'Promise',
]);

// Single-pass TS/JS tokenizer so comments and strings are never double-highlighted.
const TOKEN_REGEX =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b(?=\s*\()|\b[A-Za-z_$][A-Za-z0-9_$]*\b|[{}()[\].,:;=?+\-*/<>|&!]+)/g;

function tokenizeTS(code: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;

  for (const match of code.matchAll(TOKEN_REGEX)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      tokens.push({ type: 'plain', value: code.slice(lastIndex, start) });
    }

    const value = match[0];
    if (value.startsWith('//') || value.startsWith('/*')) {
      tokens.push({ type: 'comment', value });
    } else if (value.startsWith("'") || value.startsWith('"') || value.startsWith('`')) {
      tokens.push({ type: 'string', value });
    } else if (/^\d/.test(value)) {
      tokens.push({ type: 'number', value });
    } else if (KEYWORDS.has(value)) {
      tokens.push({ type: 'keyword', value });
    } else if (BOOLEANS.has(value)) {
      tokens.push({ type: 'boolean', value });
    } else if (TYPES_AND_BUILTINS.has(value)) {
      tokens.push({ type: 'type', value });
    } else if (/^[A-Za-z_$]/.test(value)) {
      const after = code.slice(start + value.length);
      tokens.push({ type: /^\s*\(/.test(after) ? 'fn' : 'plain', value });
    } else {
      tokens.push({ type: 'punct', value });
    }

    lastIndex = start + value.length;
  }

  if (lastIndex < code.length) {
    tokens.push({ type: 'plain', value: code.slice(lastIndex) });
  }

  return tokens;
}

export function CodeBlock({ title = 'TypeScript', code, lang = 'th' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const highlighted = useMemo<ReactNode[]>(() => {
    return tokenizeTS(code).map((tok, i) =>
      tok.type === 'plain' ? (
        tok.value
      ) : (
        <span key={i} className={`tok-${tok.type}`}>
          {tok.value}
        </span>
      ),
    );
  }, [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const copyLabel = lang === 'en' ? (copied ? 'Copied' : 'Copy code') : copied ? 'คัดลอกแล้ว' : 'คัดลอกโค้ด';

  return (
    <div className="code-block">
      <div className="code-header">
        <span className="code-title">
          <IconCode size={14} />
          {title}
        </span>
        <button type="button" className="code-copy-btn" onClick={handleCopy}>
          {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
          {copyLabel}
        </button>
      </div>
      <pre className="code-pre">
        <code>{highlighted}</code>
      </pre>
    </div>
  );
}
