import { DEFAULT_DOC_PAGE_ID, DOCS_PAGES, DOCS_PAGES_BY_ID } from '../data/docs';
import type { DocBlock, DocPage, InlineSpan } from '../data/docsTypes';

export interface DocsTarget {
  pageId: string;
  sectionId?: string;
}

export interface DocSearchResult {
  pageId: string;
  pageTitle: string;
  groupTitle?: string;
  sectionId?: string;
  sectionTitle?: string;
  snippet: string;
  score: number;
}

export function parseDocsTargetFromHash(hash: string): DocsTarget {
  const raw = hash.replace(/^#/, '').trim();
  const [pathPart, queryPart] = raw.split('?');
  const cleaned = pathPart.replace(/\/+$/, '').replace(/^\/+/, '');
  const parts = cleaned.split('/').filter(Boolean);

  if (parts.length === 0 || parts[0].toLowerCase() !== 'docs') {
    return { pageId: DEFAULT_DOC_PAGE_ID };
  }

  const candidatePage = parts[1];
  const pageId =
    candidatePage && Object.prototype.hasOwnProperty.call(DOCS_PAGES_BY_ID, candidatePage)
      ? candidatePage
      : DEFAULT_DOC_PAGE_ID;

  let sectionId: string | undefined = parts[2];
  if (!sectionId && queryPart) {
    const params = new URLSearchParams(queryPart);
    const qSection = params.get('section')?.trim();
    if (qSection) sectionId = qSection;
  }

  return sectionId ? { pageId, sectionId } : { pageId };
}

export function docsTargetToHash(pageId: string, sectionId?: string): string {
  const validPage = Object.prototype.hasOwnProperty.call(DOCS_PAGES_BY_ID, pageId)
    ? pageId
    : DEFAULT_DOC_PAGE_ID;
  if (validPage === DEFAULT_DOC_PAGE_ID && !sectionId) {
    return '#/docs';
  }
  if (sectionId) {
    return `#/docs/${encodeURIComponent(validPage)}/${encodeURIComponent(sectionId)}`;
  }
  return `#/docs/${encodeURIComponent(validPage)}`;
}

export function spansToText(spans: InlineSpan[]): string {
  return spans
    .map((span) => {
      if (typeof span === 'string') return span;
      if ('code' in span) return span.code;
      if ('strong' in span) return span.strong;
      return span.link.label;
    })
    .join('');
}

export function blockToText(block: DocBlock): string {
  switch (block.type) {
    case 'p':
    case 'callout':
      return `${block.type === 'callout' && block.title ? `${block.title} ` : ''}${spansToText(block.content)}`;
    case 'ul':
    case 'ol':
      return block.items.map(spansToText).join(' ');
    case 'table':
      return [
        block.headers.join(' '),
        ...block.rows.map((row) => row.map(spansToText).join(' ')),
      ].join(' ');
    case 'code':
      return `${block.title ? `${block.title} ` : ''}${block.code}`;
    case 'diagram':
      return block.caption;
    case 'screenshot':
      return `${block.label ? `${block.label} ` : ''}${block.caption}`;
  }
}

interface SearchChunk {
  pageId: string;
  pageTitle: string;
  groupTitle?: string;
  sectionId?: string;
  sectionTitle?: string;
  text: string;
  codeText: string;
}

function buildSearchChunks(pages: DocPage[]): SearchChunk[] {
  const chunks: SearchChunk[] = [];
  for (const page of pages) {
    const introParts = [page.summary];
    const introCode: string[] = [];
    for (const block of page.intro ?? []) {
      introParts.push(blockToText(block));
      if (block.type === 'code') introCode.push(block.code);
    }
    chunks.push({
      pageId: page.id,
      pageTitle: page.title,
      groupTitle: page.groupTitle,
      text: introParts.join(' '),
      codeText: introCode.join(' '),
    });

    for (const section of page.sections) {
      const textParts: string[] = [];
      const codeParts: string[] = [];
      for (const block of section.blocks) {
        textParts.push(blockToText(block));
        if (block.type === 'code') codeParts.push(block.code);
      }
      chunks.push({
        pageId: page.id,
        pageTitle: page.title,
        groupTitle: page.groupTitle,
        sectionId: section.id,
        sectionTitle: section.title,
        text: textParts.join(' ').replace(/\s+/g, ' ').trim(),
        codeText: codeParts.join(' '),
      });
    }
  }
  return chunks;
}

const DEFAULT_CHUNKS = buildSearchChunks(DOCS_PAGES);

function makeSnippet(text: string, tokens: string[], maxLen = 132): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return '';
  if (normalized.length <= maxLen) return normalized;

  const lower = normalized.toLowerCase();
  let firstIdx = -1;
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx;
    }
  }

  if (firstIdx === -1) {
    return `${normalized.slice(0, maxLen).trim()}…`;
  }

  const half = Math.floor(maxLen / 2);
  const start = Math.max(0, firstIdx - Math.floor(half * 0.6));
  const end = Math.min(normalized.length, start + maxLen);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < normalized.length ? '…' : '';
  return `${prefix}${normalized.slice(start, end).trim()}${suffix}`;
}

export function searchDocs(
  query: string,
  pages?: DocPage[],
  limit = 8,
): DocSearchResult[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const chunks = pages ? buildSearchChunks(pages) : DEFAULT_CHUNKS;
  const results: DocSearchResult[] = [];

  for (const chunk of chunks) {
    const pageTitleLower = chunk.pageTitle.toLowerCase();
    const sectionTitleLower = (chunk.sectionTitle ?? '').toLowerCase();
    const textLower = chunk.text.toLowerCase();
    const codeLower = chunk.codeText.toLowerCase();
    const groupLower = (chunk.groupTitle ?? '').toLowerCase();
    const haystack = `${pageTitleLower} ${sectionTitleLower} ${groupLower} ${textLower} ${codeLower}`;

    let matchedAll = true;
    let score = 0;

    for (const token of tokens) {
      if (!haystack.includes(token)) {
        matchedAll = false;
        break;
      }

      if (pageTitleLower === token) score += 20;
      else if (pageTitleLower.includes(token)) score += 10;

      if (sectionTitleLower === token) score += 16;
      else if (sectionTitleLower.includes(token)) score += 8;

      if (codeLower.includes(token)) score += 5;
      if (textLower.includes(token)) score += 2;
      if (groupLower.includes(token)) score += 1;
    }

    if (!matchedAll) continue;

    // Slight bonus for exact phrase match in heading or text
    if (tokens.length > 1) {
      if (pageTitleLower.includes(trimmed)) score += 12;
      if (sectionTitleLower.includes(trimmed)) score += 10;
      if (textLower.includes(trimmed)) score += 4;
    }

    // Prefer page-level match only when intro matches better, avoid boosting overview endlessly
    if (!chunk.sectionId && pageTitleLower.includes(trimmed)) score += 3;

    results.push({
      pageId: chunk.pageId,
      pageTitle: chunk.pageTitle,
      groupTitle: chunk.groupTitle,
      sectionId: chunk.sectionId,
      sectionTitle: chunk.sectionTitle,
      snippet: makeSnippet(chunk.text, tokens),
      score,
    });
  }

  results.sort((a, b) => b.score - a.score || a.pageTitle.localeCompare(b.pageTitle, 'ru'));

  // Deduplicate exact same (pageId, sectionId) and cap per page to keep results diverse
  const seen = new Set<string>();
  const perPageCount = new Map<string, number>();
  const out: DocSearchResult[] = [];

  for (const item of results) {
    const key = `${item.pageId}#${item.sectionId ?? ''}`;
    if (seen.has(key)) continue;
    const pageCount = perPageCount.get(item.pageId) ?? 0;
    if (pageCount >= 2 && results.length > limit) continue;
    seen.add(key);
    perPageCount.set(item.pageId, pageCount + 1);
    out.push(item);
    if (out.length >= limit) break;
  }

  return out;
}
