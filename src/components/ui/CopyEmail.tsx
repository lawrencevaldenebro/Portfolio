import { useEffect, useRef, useState, useId } from 'react';
import { SITE, mailtoHref } from '../../content/site';
import styles from './CopyEmail.module.css';

/** Email as a real link + a copy button (many visitors have no mail client set up). */
export function CopyEmail({ className = '' }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const textId = useId();
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard blocked (permissions / insecure context): fall back to selecting the text.
      const range = document.createRange();
      const node = document.getElementById(textId);
      if (node) {
        range.selectNodeContents(node);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  };

  return (
    <div className={`${styles.wrap} ${className}`}>
      <a id={textId} className={styles.email} href={mailtoHref}>
        {SITE.email}
      </a>
      <button type="button" className={styles.copy} onClick={copy} data-copied={copied}>
        {copied ? 'Copied' : 'Copy email'}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </div>
  );
}
