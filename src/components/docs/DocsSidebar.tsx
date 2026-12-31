import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, FileDown } from 'lucide-react';
import {
  DOCS_NAV_TREE,
  DOCS_PAGES_BY_ID,
  getAncestorGroupIds,
} from '../../data/docs';
import type { DocNavItem } from '../../data/docsTypes';

interface DocsSidebarProps {
  activePageId: string;
  onSelectPage: (pageId: string) => void;
}

function collectDefaultOpenGroups(items: DocNavItem[], out: Set<string>) {
  for (const item of items) {
    if (item.kind === 'group') {
      if (item.defaultOpen) out.add(item.id);
      collectDefaultOpenGroups(item.children, out);
    }
  }
}

export function DocsSidebar({
  activePageId,
  onSelectPage,
}: DocsSidebarProps) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    collectDefaultOpenGroups(DOCS_NAV_TREE, initial);
    for (const gid of getAncestorGroupIds(activePageId)) {
      initial.add(gid);
    }
    return initial;
  });

  // Automatically expand ancestor groups when user navigates via search, links, or Prev/Next
  useEffect(() => {
    const ancestors = getAncestorGroupIds(activePageId);
    if (ancestors.length === 0) return;
    setOpenGroups((prev) => {
      if (ancestors.every((id) => prev.has(id))) return prev;
      const next = new Set(prev);
      for (const id of ancestors) next.add(id);
      return next;
    });
  }, [activePageId]);

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  const renderItems = (items: DocNavItem[], depth = 0) => (
    <ul className={depth === 0 ? 'space-y-1' : 'mt-1 space-y-0.5 pl-4'}>
      {items.map((item) => {
        if (item.kind === 'page') {
          const page = DOCS_PAGES_BY_ID[item.pageId];
          if (!page) return null;
          const isActive = item.pageId === activePageId;
          const label = item.label ?? page.title;
          return (
            <li key={item.pageId}>
              <button
                type="button"
                onClick={() => onSelectPage(item.pageId)}
                aria-current={isActive ? 'page' : undefined}
                className="w-full text-left rounded-md px-2.5 py-1.5 text-[0.84375rem] leading-snug transition-colors cursor-pointer"
                style={{
                  backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                  color: isActive ? 'var(--accent)' : depth === 0 ? 'var(--ink)' : 'var(--ink-2)',
                  fontWeight: isActive ? 600 : depth === 0 ? 500 : 400,
                }}
              >
                {label}
              </button>
            </li>
          );
        }

        const isOpen = openGroups.has(item.id);
        const containsActive = getAncestorGroupIds(activePageId).includes(item.id);
        return (
          <li key={item.id} className="pt-1">
            <button
              type="button"
              onClick={() => toggleGroup(item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-left text-[0.84375rem] font-medium leading-snug transition-colors cursor-pointer hover:bg-[var(--panel-3)]/50"
              style={{
                color: containsActive || isOpen ? 'var(--accent)' : 'var(--ink)',
              }}
            >
              {isOpen ? (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{item.title}</span>
            </button>
            {isOpen && renderItems(item.children, depth + 1)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="py-6 pr-4">
      <nav aria-label="Навигация по документации">
        {renderItems(DOCS_NAV_TREE)}
      </nav>
      <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--line)' }}>
        <a
          href="./docs/RemoteLab-Documentation.pdf"
          download="RemoteLab-Documentation.pdf"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border px-3 py-2 text-[0.8125rem] font-medium transition-colors hover:bg-[var(--accent-soft)]"
          style={{
            borderColor: 'var(--line-2)',
            color: 'var(--accent)',
          }}
        >
          <FileDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Скачать PDF</span>
        </a>
      </div>
    </div>
  );
}
