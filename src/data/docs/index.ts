import type { DocBreadcrumb, DocNavItem, DocNeighbors, DocPage } from '../docsTypes';
import { CLI_REFERENCE_DOCS } from './cliReferenceDocs';
import { OVERVIEW_DOCS } from './overviewDocs';
import { SETUP_DOCS } from './setupDocs';

export const DEFAULT_DOC_PAGE_ID = 'overview';

export const DOCS_PAGES: DocPage[] = [
  ...OVERVIEW_DOCS,
  ...SETUP_DOCS,
  ...CLI_REFERENCE_DOCS,
];

export const DOCS_PAGES_BY_ID: Record<string, DocPage> = Object.fromEntries(
  DOCS_PAGES.map((page) => [page.id, page]),
);

export const DOCS_NAV_TREE: DocNavItem[] = [
  { kind: 'page', pageId: 'overview', label: 'Обзор' },
  {
    kind: 'group',
    id: 'product-overview',
    title: 'Обзор продукта',
    defaultOpen: true,
    children: [
      { kind: 'page', pageId: 'components' },
      { kind: 'page', pageId: 'architecture' },
      { kind: 'page', pageId: 'trakt' },
    ],
  },
  {
    kind: 'group',
    id: 'setup-group',
    title: 'Установка и настройка',
    defaultOpen: true,
    children: [
      { kind: 'page', pageId: 'install-hub' },
      { kind: 'page', pageId: 'install-edge' },
      { kind: 'page', pageId: 'auth-iam' },
      { kind: 'page', pageId: 'stands-access' },
      { kind: 'page', pageId: 'audit-sessions' },
      { kind: 'page', pageId: 'operations-dr' },
    ],
  },
  {
    kind: 'group',
    id: 'user-guide',
    title: 'Руководство пользователя',
    defaultOpen: false,
    children: [{ kind: 'page', pageId: 'desktop-client' }],
  },
  {
    kind: 'group',
    id: 'cli-reference',
    title: 'Справочник CLI',
    defaultOpen: false,
    children: [
      { kind: 'page', pageId: 'cli-conventions' },
      { kind: 'page', pageId: 'cli-hub' },
      { kind: 'page', pageId: 'cli-edge' },
    ],
  },
  { kind: 'page', pageId: 'troubleshooting' },
];

function flattenNavPageIds(items: DocNavItem[]): string[] {
  const out: string[] = [];
  for (const item of items) {
    if (item.kind === 'page') {
      out.push(item.pageId);
    } else {
      out.push(...flattenNavPageIds(item.children));
    }
  }
  return out;
}

export const DOCS_PAGE_ORDER: string[] = flattenNavPageIds(DOCS_NAV_TREE);

export function getDocPage(pageId: string): DocPage {
  return DOCS_PAGES_BY_ID[pageId] ?? DOCS_PAGES_BY_ID[DEFAULT_DOC_PAGE_ID];
}

export function getDocNeighbors(pageId: string): DocNeighbors {
  const idx = DOCS_PAGE_ORDER.indexOf(pageId);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? DOCS_PAGES_BY_ID[DOCS_PAGE_ORDER[idx - 1]] : undefined,
    next: idx < DOCS_PAGE_ORDER.length - 1 ? DOCS_PAGES_BY_ID[DOCS_PAGE_ORDER[idx + 1]] : undefined,
  };
}

export function getDocBreadcrumbs(pageId: string): DocBreadcrumb[] {
  const page = getDocPage(pageId);
  const crumbs: DocBreadcrumb[] = [{ label: 'Документация', pageId: DEFAULT_DOC_PAGE_ID }];
  if (page.id === DEFAULT_DOC_PAGE_ID) {
    crumbs.push({ label: page.title });
    return crumbs;
  }
  if (page.groupTitle) {
    crumbs.push({ label: page.groupTitle });
  }
  crumbs.push({ label: page.title });
  return crumbs;
}

export function getAncestorGroupIds(pageId: string, items: DocNavItem[] = DOCS_NAV_TREE): string[] {
  for (const item of items) {
    if (item.kind === 'group') {
      if (item.children.some((c) => c.kind === 'page' && c.pageId === pageId)) {
        return [item.id];
      }
      const nested = getAncestorGroupIds(pageId, item.children);
      if (nested.length > 0) {
        return [item.id, ...nested];
      }
    }
  }
  return [];
}
