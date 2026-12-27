'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { button } from './button';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const Icon = copied ? Check : Copy;
  return (
    <button type="button" onClick={copy} aria-label={copied ? 'დაკოპირდა' : label} className={button.icon}>
      <Icon className="size-4" />
    </button>
  );
}
