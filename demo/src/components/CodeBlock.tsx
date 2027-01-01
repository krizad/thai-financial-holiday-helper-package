import { useState } from 'react';

interface CodeBlockProps {
  title?: string;
  code: string;
  lang?: 'th' | 'en';
}

export function CodeBlock({ title = 'TypeScript', code, lang = 'th' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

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
        <span className="code-title">{title}</span>
        <button type="button" className="code-copy-btn" onClick={handleCopy}>
          {copyLabel}
        </button>
      </div>
      <pre className="code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}
