import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FiSearch, FiArrowUpRight, FiCornerDownLeft } from 'react-icons/fi';

const PROJECT_ITEMS = [
  { id: 'vendorbridge', label: 'VendorBridge ERP', hint: 'full-stack · procurement' },
  { id: 'assetflow', label: 'AssetFlow ERP', hint: 'full-stack · assets' },
  { id: 'assetflow-infra', label: 'AssetFlow Infrastructure', hint: 'devops · self-hosted' },
  { id: 'auditlens', label: 'AuditLens', hint: 'ai · policy review' },
  { id: 'cuebolt', label: 'Cuebolt', hint: 'ai · computer-use agent' },
];

const SECTION_ITEMS = [
  { label: 'About', href: '#about', hint: 'who I am' },
  { label: 'Skills', href: '#skills', hint: 'tech stack orbit' },
  { label: 'Projects', href: '#projects', hint: 'featured work' },
  { label: 'Experience', href: '#experience', hint: 'work & education timeline' },
  { label: 'Contact', href: '#contactme', hint: 'send a message' },
];

const LINK_ITEMS = [
  { label: 'Download resume', href: '/resume.pdf', hint: 'PDF' },
  { label: 'GitHub profile', href: 'https://github.com/BhaveshSab', hint: 'code' },
  {
    label: 'LinkedIn profile',
    href: 'https://www.linkedin.com/in/bhavesh-sabnani-256946372/',
    hint: 'work history',
  },
  { label: 'Send an email', href: 'mailto:bhavesh.sabnani2005@gmail.com', hint: 'direct' },
];

function openHref(href) {
  const a = document.createElement('a');
  a.href = href;
  if (href.startsWith('http')) {
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  } else if (href.startsWith('/')) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/**
 * CommandMenu — a small keyboard-first jump menu.
 * Open with Ctrl+K (or Cmd+K), move with ↑ / ↓, open with Enter, close with Esc.
 */
export default function CommandMenu({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(
    () => [
      ...SECTION_ITEMS.map((item) => ({
        id: `section-${item.href}`,
        group: 'Sections',
        label: item.label,
        hint: item.hint,
        run: () => {
          window.location.hash = item.href;
        },
      })),
      ...PROJECT_ITEMS.map((item) => ({
        id: `project-${item.id}`,
        group: 'Projects',
        label: item.label,
        hint: item.hint,
        run: () => {
          window.dispatchEvent(
            new CustomEvent('portfolio:open-project', { detail: item.id })
          );
        },
      })),
      ...LINK_ITEMS.map((item) => ({
        id: `link-${item.label}`,
        group: 'Links',
        label: item.label,
        hint: item.hint,
        run: () => openHref(item.href),
      })),
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.group} ${item.label} ${item.hint}`.toLowerCase().includes(q)
    );
  }, [items, query]);

  // Reset and focus the input each time the menu opens.
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    return () => clearTimeout(t);
  }, [open]);

  // Keep the highlighted row inside the filtered list.
  useEffect(() => {
    setActive((i) => Math.min(i, Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  if (!open) return null;

  const run = (item) => {
    onClose();
    item.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) =>
        filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filtered[active];
      if (item) run(item);
    }
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center px-4 pt-[12vh]">
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#8fb2d8]/40 bg-[#080d1a] shadow-[0_30px_80px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center gap-3 border-b border-[#64789c]/30 px-4 py-3">
          <FiSearch className="shrink-0 text-[#6ca6ff]" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Jump to a section, project or link…"
            aria-label="Search commands"
            className="w-full bg-transparent font-mono text-sm text-[#e6eeff] outline-none placeholder:text-[#8296ba]"
          />
          <kbd className="rounded border border-[#64789c]/60 px-1.5 py-0.5 font-mono text-[10px] text-[#a6b6d4]">
            Esc
          </kbd>
        </div>

        <ul
          role="listbox"
          aria-label="Commands"
          className="max-h-[52vh] overflow-y-auto p-2"
        >
          {filtered.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => run(item)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none ${
                  i === active
                    ? 'bg-[#6ca6ff]/15 text-[#8fbeff]'
                    : 'text-[#eef4ff] hover:bg-white/[0.04]'
                }`}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm">{item.label}</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#a6b6d4]">
                    {item.group} · {item.hint}
                  </span>
                </span>
                <FiArrowUpRight className="shrink-0 text-[#6ca6ff]" aria-hidden />
              </button>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="px-3 py-6 text-center font-mono text-xs text-[#a6b6d4]">
              No match. Try &quot;projects&quot;, &quot;resume&quot; or &quot;Cuebolt&quot;.
            </li>
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-[#64789c]/30 px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#a6b6d4]">
          <span>↑↓ to move</span>
          <span className="flex items-center gap-1.5">
            <FiCornerDownLeft aria-hidden /> Enter to open
          </span>
        </div>
      </div>
    </div>
  );
}
