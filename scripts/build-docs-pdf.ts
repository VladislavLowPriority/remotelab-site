import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import {
  DOCS_NAV_TREE,
  DOCS_PAGE_ORDER,
  DOCS_PAGES_BY_ID,
} from '../src/data/docs/index.ts';
import { DOC_DIAGRAM_SVGS } from '../src/data/docs/diagramSvgs.ts';
import type {
  DocBlock,
  DocCodeLanguage,
  DocNavItem,
  DocPage,
  InlineSpan,
} from '../src/data/docsTypes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(SITE_ROOT, 'public');
const OUT_DIR = path.join(PUBLIC_DIR, 'docs');
const OUT_PDF = path.join(OUT_DIR, 'RemoteLab-Documentation.pdf');
const DOC_VERSION = 'v2.0';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeCssContent(value: string): string {
  return value.replaceAll('\\', '\\\\').replaceAll('"', '\\"');
}

function formatDateRu(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = String(date.getFullYear());
  return `${dd}.${mm}.${yyyy}`;
}

function mimeFromExt(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

const imageCache = new Map<string, string | null>();
function loadPublicImageDataUri(relativeWebPath: string): string | null {
  const normalized = relativeWebPath.replace(/^\.\//, '').replace(/^\//, '');
  if (imageCache.has(normalized)) return imageCache.get(normalized)!;
  const fullPath = path.join(PUBLIC_DIR, normalized);
  if (!fs.existsSync(fullPath)) {
    imageCache.set(normalized, null);
    return null;
  }
  const bytes = fs.readFileSync(fullPath);
  const uri = `data:${mimeFromExt(fullPath)};base64,${bytes.toString('base64')}`;
  imageCache.set(normalized, uri);
  return uri;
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
  'nginx',
  'openssl',
  'sqlite3',
  'tar',
  'gzip',
  'journalctl',
  'chronyc',
  'timedatectl',
]);

function highlightBashPlain(chunk: string): string {
  return chunk
    .split(/(\s+)/)
    .map((word) => {
      if (BASH_BINARIES.has(word)) {
        return `<span class="tok-bin">${escapeHtml(word)}</span>`;
      }
      return escapeHtml(word);
    })
    .join('');
}

function highlightBashLine(line: string): string {
  if (line.trimStart().startsWith('#')) {
    return `<span class="tok-com">${escapeHtml(line)}</span>`;
  }
  const re =
    /("(?:\\.|[^"\\])*"|'[^']*'|#.*$|\$[A-Za-z_][A-Za-z0-9_]*|\$\{[^}]+\}|--?[A-Za-z0-9-]+|[\\|<>]+)/g;
  let out = '';
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(line)) !== null) {
    if (match.index > last) out += highlightBashPlain(line.slice(last, match.index));
    const tok = match[0];
    if (tok.startsWith('#')) out += `<span class="tok-com">${escapeHtml(tok)}</span>`;
    else if (tok.startsWith('"') || tok.startsWith("'")) out += `<span class="tok-str">${escapeHtml(tok)}</span>`;
    else if (tok.startsWith('$')) out += `<span class="tok-var">${escapeHtml(tok)}</span>`;
    else if (tok.startsWith('-')) out += `<span class="tok-flag">${escapeHtml(tok)}</span>`;
    else out += `<span class="tok-op">${escapeHtml(tok)}</span>`;
    last = match.index + tok.length;
  }
  if (last < line.length) out += highlightBashPlain(line.slice(last));
  return out;
}

function highlightJsonLine(line: string): string {
  if (line.trimStart().startsWith('//')) {
    return `<span class="tok-com">${escapeHtml(line)}</span>`;
  }
  const re = /("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b)|(-?\d+(?:\.\d+)?)/g;
  let out = '';
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(line)) !== null) {
    if (match.index > last) out += escapeHtml(line.slice(last, match.index));
    if (match[1]) {
      const colonIdx = match[1].lastIndexOf(':');
      out += `<span class="tok-flag">${escapeHtml(match[1].slice(0, colonIdx))}</span>`;
      out += `<span class="tok-op">${escapeHtml(match[1].slice(colonIdx))}</span>`;
    } else if (match[2]) {
      out += `<span class="tok-str">${escapeHtml(match[2])}</span>`;
    } else {
      out += `<span class="tok-var">${escapeHtml(match[0])}</span>`;
    }
    last = match.index + match[0].length;
  }
  if (last < line.length) out += escapeHtml(line.slice(last));
  return out;
}

function highlightYamlLine(line: string): string {
  if (line.trimStart().startsWith('#')) {
    return `<span class="tok-com">${escapeHtml(line)}</span>`;
  }
  const match = /^(\s*)([A-Za-z0-9_.-]+)(\s*:)(.*)$/.exec(line);
  if (!match) return escapeHtml(line);
  return `${escapeHtml(match[1])}<span class="tok-flag">${escapeHtml(match[2])}</span><span class="tok-op">${escapeHtml(match[3])}</span><span class="tok-str">${escapeHtml(match[4])}</span>`;
}

function highlightCode(code: string, language: DocCodeLanguage): string {
  const lines = code.replace(/\n$/, '').split('\n');
  return lines
    .map((line, i) => {
      let html = ' ';
      if (line.length > 0) {
        if (language === 'bash') html = highlightBashLine(line);
        else if (language === 'json') html = highlightJsonLine(line);
        else if (language === 'yaml') html = highlightYamlLine(line);
        else html = escapeHtml(line);
      }
      return `<tr><td class="ln">${i + 1}</td><td class="lc">${html}</td></tr>`;
    })
    .join('');
}

function sectionAnchor(pageId: string, sectionId?: string): string {
  return sectionId ? `doc-${pageId}__${sectionId}` : `doc-${pageId}`;
}

function renderInline(spans: InlineSpan[]): string {
  return spans
    .map((span) => {
      if (typeof span === 'string') return escapeHtml(span);
      if ('strong' in span) return `<strong>${escapeHtml(span.strong)}</strong>`;
      if ('code' in span) return `<code class="inline-code">${escapeHtml(span.code)}</code>`;
      const href = `#${sectionAnchor(span.link.pageId, span.link.sectionId)}`;
      return `<a class="doc-link" href="${escapeHtml(href)}">${escapeHtml(span.link.label)}</a>`;
    })
    .join('');
}

function renderCalloutIcon(tone: 'info' | 'warn' | 'tip'): string {
  if (tone === 'warn') {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`;
  }
  if (tone === 'tip') {
    return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`;
}

function renderBlock(block: DocBlock, missingAssets: Set<string>): string {
  switch (block.type) {
    case 'p':
      return `<p class="doc-p">${renderInline(block.content)}</p>`;
    case 'ul':
      return `<ul class="doc-ul">${block.items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`;
    case 'ol':
      return `<ol class="doc-ol">${block.items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`;
    case 'table': {
      const head = block.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('');
      const body = block.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
        .join('');
      return `<div class="doc-table-wrap"><table class="doc-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    }
    case 'code': {
      const header = block.title
        ? `<div class="code-title">${escapeHtml(block.title)}</div>`
        : '';
      return `<div class="code-block">${header}<pre class="code-pre"><table><tbody>${highlightCode(block.code, block.language)}</tbody></table></pre></div>`;
    }
    case 'callout': {
      const titleHtml = block.title
        ? `<div class="callout-title">${escapeHtml(block.title)}</div>`
        : '';
      return `<div class="callout callout-${block.tone}"><div class="callout-icon">${renderCalloutIcon(block.tone)}</div><div class="callout-body">${titleHtml}<p>${renderInline(block.content)}</p></div></div>`;
    }
    case 'diagram': {
      const asset = DOC_DIAGRAM_SVGS[block.id];
      if (!asset) return '';
      return `<figure class="doc-figure diagram-figure"><div class="diagram-frame">${asset.svg}</div><figcaption>${escapeHtml(block.caption)}</figcaption></figure>`;
    }
    case 'screenshot': {
      const dataUri = loadPublicImageDataUri(block.src);
      if (!dataUri) {
        missingAssets.add(block.src);
        return '';
      }
      const labelHtml = block.label
        ? `<div class="shot-chrome">${escapeHtml(block.label)}</div>`
        : '';
      return `<figure class="doc-figure shot-figure"><div class="shot-frame">${labelHtml}<img src="${dataUri}" alt="${escapeHtml(block.alt)}" /></div><figcaption>${escapeHtml(block.caption)}</figcaption></figure>`;
    }
  }
}

interface TocEntry {
  depth: number;
  isGroup: boolean;
  label: string;
  pageId?: string;
  sectionNumber: string;
}

function buildTocEntries(items: DocNavItem[], prefix = '', depth = 0): TocEntry[] {
  const out: TocEntry[] = [];
  items.forEach((item, idx) => {
    const num = prefix ? `${prefix}.${idx + 1}` : `${idx + 1}`;
    if (item.kind === 'page') {
      const page = DOCS_PAGES_BY_ID[item.pageId];
      if (!page) return;
      out.push({
        depth,
        isGroup: false,
        label: item.label ?? page.title,
        pageId: item.pageId,
        sectionNumber: num,
      });
    } else {
      out.push({
        depth,
        isGroup: true,
        label: item.title,
        sectionNumber: num,
      });
      out.push(...buildTocEntries(item.children, num, depth + 1));
    }
  });
  return out;
}

function renderDocumentHtml(
  pageNumbers: Record<string, number>,
  includeMarkers: boolean,
  genDate: string,
  missingAssets: Set<string>,
): string {
  const logoUri = loadPublicImageDataUri('assets/rl-logo.webp');
  const tocEntries = buildTocEntries(DOCS_NAV_TREE);
  const pageNumberById = new Map<string, string>();
  for (const entry of tocEntries) {
    if (entry.pageId) pageNumberById.set(entry.pageId, entry.sectionNumber);
  }

  const namedPageRules = DOCS_PAGE_ORDER.map((pageId, i) => {
    const page = DOCS_PAGES_BY_ID[pageId];
    const headerTitle = escapeCssContent(
      page.groupTitle ? `${page.groupTitle} · ${page.title}` : page.title,
    );
    return `
      @page ch_${i} {
        margin: 20mm 15mm 18mm 15mm;
        @top-left {
          content: "Документация RemoteLab";
          font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
          font-size: 7.5pt;
          font-weight: 600;
          color: #4f5d73;
          border-bottom: 0.5pt solid #d8e0eb;
          padding-bottom: 3mm;
          margin-bottom: 4mm;
          vertical-align: bottom;
        }
        @top-right {
          content: "${headerTitle}";
          font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
          font-size: 7.5pt;
          color: #768499;
          border-bottom: 0.5pt solid #d8e0eb;
          padding-bottom: 3mm;
          margin-bottom: 4mm;
          vertical-align: bottom;
        }
        @bottom-left {
          content: "RemoteLab ${DOC_VERSION} · ${genDate}";
          font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
          font-size: 7.5pt;
          color: #768499;
          border-top: 0.5pt solid #d8e0eb;
          padding-top: 2.5mm;
          vertical-align: top;
        }
        @bottom-right {
          content: counter(page);
          font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
          font-size: 8pt;
          font-weight: 600;
          color: #2b3748;
          border-top: 0.5pt solid #d8e0eb;
          padding-top: 2.5mm;
          vertical-align: top;
        }
      }
      .chapter-${i} {
        page: ch_${i};
        break-before: page;
      }
    `;
  }).join('\n');

  const tocRowsHtml = tocEntries
    .map((entry) => {
      if (entry.isGroup) {
        return `<tr class="toc-group-row"><td class="toc-num toc-group-num">${escapeHtml(entry.sectionNumber)}</td><td class="toc-group-label" colspan="3">${escapeHtml(entry.label)}</td></tr>`;
      }
      const pNum = entry.pageId && pageNumbers[entry.pageId] ? String(pageNumbers[entry.pageId]) : '—';
      const href = entry.pageId ? `#${sectionAnchor(entry.pageId)}` : '#';
      return `<tr class="toc-item-row toc-depth-${entry.depth}"><td class="toc-num"><a href="${escapeHtml(href)}">${escapeHtml(entry.sectionNumber)}</a></td><td class="toc-label"><a href="${escapeHtml(href)}">${escapeHtml(entry.label)}</a></td><td class="toc-leader"><div class="toc-dots"></div></td><td class="toc-pnum"><a href="${escapeHtml(href)}">${pNum}</a></td></tr>`;
    })
    .join('\n');

  const chaptersHtml = DOCS_PAGE_ORDER.map((pageId, i) => {
    const page: DocPage = DOCS_PAGES_BY_ID[pageId];
    const secNum = pageNumberById.get(pageId) ?? '';
    const breadcrumb = page.groupTitle
      ? `Документация / ${page.groupTitle} / ${page.title}`
      : `Документация / ${page.title}`;
    const markerHtml = includeMarkers
      ? `<span class="rl-pg-marker">RLMARK_${i}_END</span>`
      : '';

    const introHtml = (page.intro ?? [])
      .map((block) => renderBlock(block, missingAssets))
      .join('\n');

    let h2Counter = 0;
    const sectionsHtml = page.sections
      .map((sec) => {
        const isSub = sec.level === 3;
        if (!isSub) h2Counter += 1;
        const headingTag = isSub ? 'h3' : 'h2';
        const subPrefix = !isSub && secNum ? `<span class="sec-num">${escapeHtml(secNum)}.${h2Counter}</span> ` : '';
        const blocksHtml = sec.blocks.map((block) => renderBlock(block, missingAssets)).join('\n');
        return `<section id="${escapeHtml(sectionAnchor(page.id, sec.id))}" class="doc-section ${isSub ? 'doc-subsection' : ''}"><${headingTag} class="${isSub ? 'doc-h3' : 'doc-h2'}">${subPrefix}${escapeHtml(sec.title)}</${headingTag}>${blocksHtml}</section>`;
      })
      .join('\n');

    return `
      <article id="${escapeHtml(sectionAnchor(page.id))}" class="chapter chapter-${i}">
        <div class="doc-breadcrumb">${escapeHtml(breadcrumb)}</div>
        <h1 class="doc-h1">${secNum ? `<span class="ch-num">${escapeHtml(secNum)}</span> ` : ''}${escapeHtml(page.title)}${markerHtml}</h1>
        <p class="doc-summary">${escapeHtml(page.summary)}</p>
        ${introHtml ? `<div class="doc-intro">${introHtml}</div>` : ''}
        ${sectionsHtml}
      </article>
    `;
  }).join('\n');

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <title>Документация RemoteLab ${DOC_VERSION}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap"
    rel="stylesheet"
  />
  <style>
    @page {
      size: A4;
      margin: 20mm 15mm 18mm 15mm;
    }

    @page cover {
      margin: 0;
    }

    @page toc {
      margin: 20mm 15mm 18mm 15mm;
      @top-left {
        content: "Документация RemoteLab";
        font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
        font-size: 7.5pt;
        font-weight: 600;
        color: #4f5d73;
        border-bottom: 0.5pt solid #d8e0eb;
        padding-bottom: 3mm;
        margin-bottom: 4mm;
        vertical-align: bottom;
      }
      @top-right {
        content: "Содержание";
        font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
        font-size: 7.5pt;
        color: #768499;
        border-bottom: 0.5pt solid #d8e0eb;
        padding-bottom: 3mm;
        margin-bottom: 4mm;
        vertical-align: bottom;
      }
      @bottom-left {
        content: "RemoteLab ${DOC_VERSION} · ${genDate}";
        font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
        font-size: 7.5pt;
        color: #768499;
        border-top: 0.5pt solid #d8e0eb;
        padding-top: 2.5mm;
        vertical-align: top;
      }
      @bottom-right {
        content: counter(page);
        font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif;
        font-size: 8pt;
        font-weight: 600;
        color: #2b3748;
        border-top: 0.5pt solid #d8e0eb;
        padding-top: 2.5mm;
        vertical-align: top;
      }
    }

    ${namedPageRules}

    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0b1320;
      font-family: 'IBM Plex Sans', 'Segoe UI', system-ui, -apple-system, sans-serif;
      font-size: 9.2pt;
      line-height: 1.54;
    }

    /* Обложка в духе enterprise-документации */
    .cover {
      page: cover;
      width: 210mm;
      height: 296.5mm;
      padding: 28mm 22mm 22mm 22mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      background: #ffffff;
      border-top: 5mm solid #1a4ad1;
      break-after: page;
    }

    .cover-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 0.75pt solid #dce3ee;
      padding-bottom: 6mm;
    }

    .cover-brand {
      display: flex;
      align-items: center;
      gap: 3.5mm;
    }

    .cover-logo {
      width: 11mm;
      height: 11mm;
      border-radius: 2.2mm;
      object-fit: cover;
      display: block;
    }

    .cover-brand-name {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 15pt;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: #0b1320;
    }

    .cover-badge {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 8.5pt;
      font-weight: 600;
      color: #1a4ad1;
      background: #eef3fc;
      border: 0.6pt solid #bfd0f5;
      border-radius: 1.5mm;
      padding: 1.4mm 3mm;
    }

    .cover-center {
      margin: auto 0;
      padding: 16mm 0 18mm 0;
    }

    .cover-kicker {
      font-size: 8.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.11em;
      color: #1a4ad1;
      margin-bottom: 4mm;
    }

    .cover-title {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 30pt;
      font-weight: 800;
      line-height: 1.12;
      letter-spacing: -0.028em;
      color: #0b1320;
      margin: 0;
    }

    .cover-subtitle {
      margin: 6mm 0 0 0;
      max-width: 145mm;
      font-size: 12.2pt;
      line-height: 1.5;
      color: #2b3748;
    }

    .cover-accent-rule {
      width: 34mm;
      height: 1.2mm;
      background: #1a4ad1;
      margin: 10mm 0 8mm 0;
      border-radius: 0.6mm;
    }

    .cover-scope {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4mm 8mm;
      max-width: 152mm;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .cover-scope li {
      font-size: 9pt;
      color: #4f5d73;
      padding-left: 3.5mm;
      border-left: 1.5pt solid #b8c9ee;
      line-height: 1.4;
    }

    .cover-scope strong {
      display: block;
      color: #0b1320;
      font-weight: 600;
      margin-bottom: 0.5mm;
    }

    .cover-bottom {
      border-top: 0.75pt solid #dce3ee;
      padding-top: 5mm;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 8mm;
      font-size: 8.5pt;
      color: #4f5d73;
    }

    .cover-meta {
      display: flex;
      gap: 10mm;
    }

    .cover-meta-item span {
      display: block;
      font-size: 7.2pt;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #768499;
      margin-bottom: 0.8mm;
    }

    .cover-meta-item strong {
      font-weight: 600;
      color: #0b1320;
      font-size: 9pt;
    }

    /* Содержание */
    .toc-page {
      page: toc;
      break-after: page;
    }

    .toc-title {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 20pt;
      font-weight: 800;
      letter-spacing: -0.025em;
      margin: 0 0 6mm 0;
      color: #0b1320;
      padding-bottom: 3mm;
      border-bottom: 1.2pt solid #1a4ad1;
    }

    .toc-table {
      width: 100%;
      border-collapse: collapse;
      margin: 0;
    }

    .toc-table td {
      padding: 0;
      vertical-align: baseline;
    }

    .toc-group-row td {
      padding-top: 4.4mm;
      padding-bottom: 1.4mm;
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 10pt;
      font-weight: 700;
      color: #0b1320;
      border-bottom: 0.45pt solid #e4eaf2;
    }

    .toc-group-num {
      color: #1a4ad1;
      width: 10.5mm;
    }

    .toc-item-row td {
      padding-top: 1.75mm;
      padding-bottom: 1.35mm;
      font-size: 9.3pt;
      line-height: 1.35;
    }

    .toc-item-row a {
      text-decoration: none;
      color: #2b3748;
      display: block;
    }

    .toc-depth-0 td {
      padding-top: 3.4mm;
      padding-bottom: 1.6mm;
      font-weight: 600;
    }

    .toc-depth-0 a {
      color: #0b1320;
    }

    .toc-table .toc-depth-1 td.toc-num {
      padding-left: 4mm;
    }

    .toc-table td.toc-num {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 8.2pt;
      color: #4f5d73;
      width: 1%;
      white-space: nowrap;
      padding-right: 4mm;
    }

    .toc-table td.toc-label {
      white-space: nowrap;
      padding-right: 2.5mm;
    }

    .toc-table td.toc-leader {
      width: 100%;
      padding-left: 2mm;
      padding-right: 2mm;
    }

    .toc-dots {
      border-bottom: 0.75pt dotted #b7c3d4;
      height: 1em;
    }

    .toc-table td.toc-pnum {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 8.6pt;
      font-weight: 600;
      color: #1a4ad1;
      width: 9mm;
      text-align: right;
      white-space: nowrap;
      padding-left: 2.5mm;
    }

    .toc-pnum a {
      color: #1a4ad1;
      font-weight: 600;
    }

    /* Контент глав */
    .doc-breadcrumb {
      font-size: 7.8pt;
      color: #768499;
      margin-bottom: 2.5mm;
    }

    .doc-h1 {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 19pt;
      font-weight: 800;
      letter-spacing: -0.024em;
      line-height: 1.18;
      color: #0b1320;
      margin: 0 0 3.5mm 0;
      padding-bottom: 2.8mm;
      border-bottom: 1.2pt solid #1a4ad1;
      break-after: avoid;
    }

    .ch-num {
      color: #1a4ad1;
      margin-right: 1mm;
    }

    .rl-pg-marker {
      font-family: 'Courier New', monospace;
      font-size: 1pt;
      color: #ffffff;
      user-select: none;
    }

    .doc-summary {
      font-size: 9.8pt;
      line-height: 1.56;
      color: #2b3748;
      margin: 0 0 4.5mm 0;
      padding: 2.8mm 3.6mm;
      background: #f5f7fb;
      border-left: 2pt solid #1a4ad1;
      border-radius: 0 1.2mm 1.2mm 0;
    }

    .doc-section {
      margin-top: 6mm;
    }

    .doc-subsection {
      margin-top: 4.5mm;
    }

    .doc-h2 {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 12.6pt;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: #0b1320;
      margin: 0 0 2.5mm 0;
      padding-top: 1mm;
      break-after: avoid;
    }

    .sec-num {
      color: #1a4ad1;
      font-size: 10.8pt;
    }

    .doc-h3 {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 10.4pt;
      font-weight: 700;
      color: #1e293b;
      margin: 0 0 2mm 0;
      break-after: avoid;
    }

    .doc-p {
      margin: 2.2mm 0;
      color: #2b3748;
      text-align: left;
      orphans: 3;
      widows: 3;
    }

    .doc-ul,
    .doc-ol {
      margin: 2.2mm 0 2.6mm 0;
      padding-left: 5.5mm;
      color: #2b3748;
    }

    .doc-ul li,
    .doc-ol li {
      margin: 1.2mm 0;
      line-height: 1.5;
    }

    .doc-ul li::marker {
      color: #1a4ad1;
    }

    .doc-ol li::marker {
      font-weight: 700;
      color: #0b1320;
    }

    .inline-code {
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 7.9pt;
      background: #f1f4f9;
      border: 0.45pt solid #d4dce8;
      border-radius: 0.9mm;
      padding: 0.25mm 1.1mm;
      color: #0b1320;
      overflow-wrap: anywhere;
    }

    .doc-link {
      color: #1a4ad1;
      text-decoration: underline;
      text-decoration-color: rgba(26, 74, 209, 0.42);
      text-underline-offset: 1.4pt;
      font-weight: 500;
    }

    /* Таблицы */
    .doc-table-wrap {
      margin: 3.2mm 0 4mm 0;
      border: 0.5pt solid #cdd6e3;
      border-radius: 1.5mm;
      overflow: hidden;
    }

    .doc-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.1pt;
      line-height: 1.42;
      table-layout: auto;
    }

    .doc-table thead {
      display: table-header-group;
    }

    .doc-table th {
      background: #f2f5fa;
      color: #0b1320;
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-size: 7.9pt;
      font-weight: 700;
      text-align: left;
      padding: 2.1mm 2.6mm;
      border-bottom: 0.75pt solid #c4cfde;
    }

    .doc-table td {
      padding: 1.9mm 2.6mm;
      color: #2b3748;
      border-top: 0.45pt solid #e2e7ef;
      vertical-align: top;
      overflow-wrap: anywhere;
    }

    .doc-table tr {
      break-inside: avoid;
    }

    /* Код */
    .code-block {
      margin: 3mm 0 3.8mm 0;
      border: 0.5pt solid #cbd4e2;
      border-radius: 1.5mm;
      background: #f7f9fc;
      overflow: hidden;
      break-inside: avoid;
    }

    .code-title {
      background: #edf1f7;
      border-bottom: 0.45pt solid #d4dce8;
      padding: 1.4mm 3mm;
      font-size: 7.5pt;
      font-weight: 600;
      color: #2b3748;
    }

    .code-pre {
      margin: 0;
      padding: 2mm 0;
      font-family: 'JetBrains Mono', Consolas, monospace;
      font-size: 7.2pt;
      line-height: 1.46;
      color: #1e293b;
    }

    .code-pre table {
      width: 100%;
      border-collapse: collapse;
    }

    .code-pre .ln {
      width: 7mm;
      text-align: right;
      padding: 0 1.8mm 0 2mm;
      color: #8b98ac;
      border-right: 0.45pt solid #dce3ed;
      user-select: none;
      vertical-align: top;
    }

    .code-pre .lc {
      padding: 0 2.6mm;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      vertical-align: top;
    }

    .tok-bin { color: #0b1320; font-weight: 600; }
    .tok-com { color: #768499; font-style: italic; }
    .tok-str { color: #0d703e; }
    .tok-var { color: #945200; }
    .tok-flag { color: #1a4ad1; }
    .tok-op { color: #4f5d73; font-weight: 600; }

    /* Выноски */
    .callout {
      margin: 3.2mm 0 3.8mm 0;
      padding: 2.6mm 3.4mm;
      border: 0.6pt solid #bfd0f5;
      border-left: 2.2pt solid #1a4ad1;
      border-radius: 1.2mm;
      background: #f5f8ff;
      display: flex;
      gap: 2.5mm;
      align-items: flex-start;
      break-inside: avoid;
    }

    .callout-warn {
      border-color: #ebc996;
      border-left-color: #945200;
      background: #fffaf2;
    }

    .callout-tip {
      border-color: #b4dfc8;
      border-left-color: #0d703e;
      background: #f4fbf7;
    }

    .callout-icon {
      margin-top: 0.4mm;
      color: #1a4ad1;
      flex-shrink: 0;
    }

    .callout-warn .callout-icon { color: #945200; }
    .callout-tip .callout-icon { color: #0d703e; }

    .callout-body {
      font-size: 8.4pt;
      line-height: 1.48;
      color: #2b3748;
      min-width: 0;
    }

    .callout-body p {
      margin: 0;
    }

    .callout-title {
      font-family: 'Manrope', 'Segoe UI', system-ui, sans-serif;
      font-weight: 700;
      font-size: 8.6pt;
      color: #0b1320;
      margin-bottom: 0.8mm;
    }

    /* Диаграммы и скриншоты */
    .doc-figure {
      margin: 3.8mm 0 4.5mm 0;
      break-inside: avoid;
    }

    .diagram-frame {
      border: 0.5pt solid #d1d9e6;
      border-radius: 1.8mm;
      padding: 2.5mm;
      background: #f8fafd;
    }

    .diagram-frame svg {
      width: 100%;
      height: auto;
      display: block;
    }

    .shot-frame {
      border: 0.6pt solid #cbd4e2;
      border-radius: 1.8mm;
      overflow: hidden;
      background: #ffffff;
    }

    .shot-chrome {
      background: #eef2f7;
      border-bottom: 0.5pt solid #d4dce8;
      padding: 1.4mm 3mm;
      font-size: 7.4pt;
      font-weight: 600;
      color: #4f5d73;
    }

    .shot-frame img {
      width: 100%;
      height: auto;
      display: block;
    }

    .doc-figure figcaption {
      margin-top: 1.5mm;
      font-size: 7.7pt;
      color: #5b6980;
      text-align: center;
      line-height: 1.38;
    }
  </style>
</head>
<body>
  <section class="cover">
    <div class="cover-top">
      <div class="cover-brand">
        ${logoUri ? `<img class="cover-logo" src="${logoUri}" alt="RemoteLab" />` : ''}
        <span class="cover-brand-name">RemoteLab</span>
      </div>
      <span class="cover-badge">${DOC_VERSION}</span>
    </div>

    <div class="cover-center">
      <div class="cover-kicker">Техническая документация</div>
      <h1 class="cover-title">Документация RemoteLab</h1>
      <p class="cover-subtitle">
        Платформа защищённого удалённого доступа к промышленному оборудованию,
        стендам, веб-панелям и видеокамерам без VPN и белых IP на площадках.
      </p>
      <div class="cover-accent-rule"></div>
      <ul class="cover-scope">
        <li><strong>Архитектура и Trakt WSS</strong>Обратные туннели, PoP P-256, билеты Ed25519 и Split DMZ.</li>
        <li><strong>Установка и эксплуатация</strong>Развёртывание HUB, площадок RL EDGE, резервирование и DR.</li>
        <li><strong>Доступ, IAM и аудит</strong>Локальные и OIDC-учётные записи, 2FA, роли, сессии и экспорт CSV.</li>
        <li><strong>Справочник CLI и диагностика</strong>Команды <code>rl-ctl</code>, <code>site-agent</code> и разбор типовых сбоев.</li>
      </ul>
    </div>

    <div class="cover-bottom">
      <div class="cover-meta">
        <div class="cover-meta-item">
          <span>Версия</span>
          <strong>${DOC_VERSION}</strong>
        </div>
        <div class="cover-meta-item">
          <span>Дата генерации</span>
          <strong>${genDate}</strong>
        </div>
        <div class="cover-meta-item">
          <span>Разделов</span>
          <strong>${DOCS_PAGE_ORDER.length}</strong>
        </div>
      </div>
      <div>Единый источник с веб-документацией RemoteLab</div>
    </div>
  </section>

  <section class="toc-page">
    <h1 class="toc-title">Содержание</h1>
    <table class="toc-table">
      <tbody>
        ${tocRowsHtml}
      </tbody>
    </table>
  </section>

  <main>
    ${chaptersHtml}
  </main>
</body>
</html>`;
}

function findBrowserExecutable(): string {
  const candidates = [
    process.env.RL_CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter((p): p is string => Boolean(p));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error(
    'Chrome/Edge executable not found. Set RL_CHROME_PATH to a Chromium-based browser binary.',
  );
}

interface CdpMessage {
  id?: number;
  result?: Record<string, unknown>;
  error?: { message?: string };
  method?: string;
}

class CdpClient {
  private ws: WebSocket;
  private nextId = 1;
  private pending = new Map<number, { resolve: (v: Record<string, unknown>) => void; reject: (e: Error) => void }>();

  constructor(ws: WebSocket) {
    this.ws = ws;
    this.ws.addEventListener('message', (event) => {
      const raw = typeof event.data === 'string' ? event.data : String(event.data);
      const msg = JSON.parse(raw) as CdpMessage;
      if (msg.id && this.pending.has(msg.id)) {
        const entry = this.pending.get(msg.id)!;
        this.pending.delete(msg.id);
        if (msg.error) entry.reject(new Error(msg.error.message ?? 'CDP error'));
        else entry.resolve(msg.result ?? {});
      }
    });
  }

  static async connect(url: string): Promise<CdpClient> {
    const ws = new WebSocket(url);
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener('open', () => resolve(), { once: true });
      ws.addEventListener('error', (err) => reject(new Error(`CDP WebSocket error: ${String(err)}`)), { once: true });
    });
    return new CdpClient(ws);
  }

  send(method: string, params: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close(): void {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function launchBrowser(executable: string, userDataDir: string): Promise<{ proc: ChildProcess; wsUrl: string }> {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--allow-file-access-from-files',
    `--user-data-dir=${userDataDir}`,
    '--remote-debugging-port=0',
    'about:blank',
  ];

  const proc = spawn(executable, args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise<string>((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => {
      reject(new Error(`Timed out waiting for Chrome DevTools endpoint. stderr:\n${stderr}`));
    }, 15000);
    proc.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
      const m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderr);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited prematurely with code ${String(code)}. stderr:\n${stderr}`));
    });
  });

  return { proc, wsUrl };
}

async function printHtmlToPdf(cdp: CdpClient, htmlPath: string): Promise<Buffer> {
  await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href });
  // Wait until DOM and fonts (or timeout) are ready
  await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    expression: `new Promise((resolve) => {
      const finish = () => setTimeout(() => resolve(true), 250);
      const waitFonts = () => {
        if (document.fonts && document.fonts.ready) {
          Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 4500))]).then(finish);
        } else {
          finish();
        }
      };
      if (document.readyState === 'complete') waitFonts();
      else window.addEventListener('load', waitFonts, { once: true });
    })`,
  });

  const pdfResult = await cdp.send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: false,
    generateTaggedPDF: false,
    generateDocumentOutline: true,
  });

  const base64 = String(pdfResult.data ?? '');
  if (!base64) throw new Error('CDP Page.printToPDF returned empty data');
  return Buffer.from(base64, 'base64');
}

function parsePdfObjects(pdf: Buffer): Map<number, { dict: string; stream?: Buffer }> {
  const latin1 = pdf.toString('latin1');
  const objects = new Map<number, { dict: string; stream?: Buffer }>();
  const objHeaderRe = /(\d+)\s+0\s+obj\b/g;
  let match: RegExpExecArray | null;

  while ((match = objHeaderRe.exec(latin1)) !== null) {
    const objNum = Number(match[1]);
    const bodyStart = match.index + match[0].length;
    const endIdx = latin1.indexOf('endobj', bodyStart);
    if (endIdx === -1) continue;
    const streamIdx = latin1.indexOf('stream', bodyStart);
    if (streamIdx !== -1 && streamIdx < endIdx) {
      const dict = latin1.slice(bodyStart, streamIdx);
      let dataStart = streamIdx + 'stream'.length;
      if (latin1[dataStart] === '\r' && latin1[dataStart + 1] === '\n') dataStart += 2;
      else if (latin1[dataStart] === '\n' || latin1[dataStart] === '\r') dataStart += 1;
      const endStreamIdx = latin1.lastIndexOf('endstream', endIdx);
      if (endStreamIdx > dataStart) {
        let dataEnd = endStreamIdx;
        if (latin1[dataEnd - 2] === '\r' && latin1[dataEnd - 1] === '\n') dataEnd -= 2;
        else if (latin1[dataEnd - 1] === '\n' || latin1[dataEnd - 1] === '\r') dataEnd -= 1;
        objects.set(objNum, { dict, stream: pdf.subarray(dataStart, dataEnd) });
        continue;
      }
    }
    objects.set(objNum, { dict: latin1.slice(bodyStart, endIdx) });
  }

  return objects;
}

function collectOrderedPageObjNums(objects: Map<number, { dict: string }>): number[] {
  let rootPagesId: number | null = null;
  for (const [, obj] of objects) {
    const m = /\/Pages\s+(\d+)\s+0\s+R/.exec(obj.dict);
    if (m && obj.dict.includes('/Type /Catalog')) {
      rootPagesId = Number(m[1]);
      break;
    }
  }
  if (rootPagesId === null) {
    for (const [id, obj] of objects) {
      if (/\/Type\s*\/Pages\b/.test(obj.dict) && !/\/Parent\b/.test(obj.dict)) {
        rootPagesId = id;
        break;
      }
    }
  }
  if (rootPagesId === null) return [];

  const pages: number[] = [];
  const visit = (nodeId: number) => {
    const obj = objects.get(nodeId);
    if (!obj) return;
    if (/\/Type\s*\/Page\b(?!s)/.test(obj.dict)) {
      pages.push(nodeId);
      return;
    }
    const kidsMatch = /\/Kids\s*\[([^\]]*)\]/.exec(obj.dict);
    if (!kidsMatch) return;
    const refRe = /(\d+)\s+0\s+R/g;
    let rm: RegExpExecArray | null;
    while ((rm = refRe.exec(kidsMatch[1])) !== null) {
      visit(Number(rm[1]));
    }
  };
  visit(rootPagesId);
  return pages;
}

function extractPageNumbersFromPdf(pdf: Buffer): { map: Record<string, number>; totalPages: number } {
  const objects = parsePdfObjects(pdf);
  const pageObjNums = collectOrderedPageObjNums(objects);
  const pageIndexByObj = new Map<number, number>();
  pageObjNums.forEach((objNum, idx) => pageIndexByObj.set(objNum, idx + 1));

  const map: Record<string, number> = {};

  // Method 1: Resolve PDF /Catalog -> /Dests dictionary (Chromium emits /doc-<pageId> [pageObjNum 0 R /XYZ ...])
  const resolveDestPage = (destExpr: string): number | null => {
    const m = /\[(\d+)\s+0\s+R\b/.exec(destExpr);
    if (m) return pageIndexByObj.get(Number(m[1])) ?? null;
    return null;
  };

  for (const [, obj] of objects) {
    if (!/\/Type\s*\/Catalog\b/.test(obj.dict)) continue;
    const destsRef = /\/Dests\s+(\d+)\s+0\s+R/.exec(obj.dict);
    if (!destsRef) continue;
    const destsObj = objects.get(Number(destsRef[1]));
    if (!destsObj) continue;
    const entryRe = /\/(doc-[A-Za-z0-9_-]+)\s*(\[[^\]]*\])/g;
    let em: RegExpExecArray | null;
    while ((em = entryRe.exec(destsObj.dict)) !== null) {
      const name = em[1];
      if (name.includes('__')) continue;
      const pageId = name.slice('doc-'.length);
      if (!DOCS_PAGES_BY_ID[pageId]) continue;
      const pageNum = resolveDestPage(em[2]);
      if (pageNum !== null) map[pageId] = pageNum;
    }
  }

  // Method 2: Also support /Names -> /Dests tree if present
  if (Object.keys(map).length < DOCS_PAGE_ORDER.length) {
    for (const [, obj] of objects) {
      if (!obj.dict.includes('/Names [')) continue;
      const namesBlock = /\/Names\s*\[([\s\S]*?)\]/.exec(obj.dict);
      if (!namesBlock) continue;
      const pairRe = /\((doc-[A-Za-z0-9_-]+)\)\s*(\d+\s+0\s+R|\[[^\]]*\])/g;
      let pm: RegExpExecArray | null;
      while ((pm = pairRe.exec(namesBlock[1])) !== null) {
        const name = pm[1];
        if (!name.startsWith('doc-') || name.includes('__')) continue;
        const pageId = name.slice('doc-'.length);
        if (!DOCS_PAGES_BY_ID[pageId]) continue;
        const target = pm[2];
        let pageNum: number | null = null;
        if (target.startsWith('[')) {
          pageNum = resolveDestPage(target);
        } else {
          const refM = /^(\d+)\s+0\s+R/.exec(target);
          if (refM) {
            const destObj = objects.get(Number(refM[1]));
            if (destObj) pageNum = resolveDestPage(destObj.dict);
          }
        }
        if (pageNum !== null) map[pageId] = pageNum;
      }
    }
  }

  // Method 2: Fallback scan of inflated page content streams for RLMARK_<i>_END
  if (Object.keys(map).length < DOCS_PAGE_ORDER.length) {
    pageObjNums.forEach((pageObjNum, idx) => {
      const pageObj = objects.get(pageObjNum);
      if (!pageObj) return;
      const contentRefs: number[] = [];
      const single = /\/Contents\s+(\d+)\s+0\s+R/.exec(pageObj.dict);
      if (single) contentRefs.push(Number(single[1]));
      const arr = /\/Contents\s*\[([^\]]*)\]/.exec(pageObj.dict);
      if (arr) {
        const rRe = /(\d+)\s+0\s+R/g;
        let rm: RegExpExecArray | null;
        while ((rm = rRe.exec(arr[1])) !== null) contentRefs.push(Number(rm[1]));
      }
      for (const refId of contentRefs) {
        const streamObj = objects.get(refId);
        if (!streamObj?.stream) continue;
        let text = '';
        try {
          if (streamObj.dict.includes('/FlateDecode')) {
            text = zlib.inflateSync(streamObj.stream).toString('latin1');
          } else {
            text = streamObj.stream.toString('latin1');
          }
        } catch {
          continue;
        }
        const mm = /RLMARK_(\d+)_END/g;
        let m: RegExpExecArray | null;
        while ((m = mm.exec(text)) !== null) {
          const chIdx = Number(m[1]);
          const pageId = DOCS_PAGE_ORDER[chIdx];
          if (pageId && !map[pageId]) map[pageId] = idx + 1;
        }
      }
    });
  }

  return { map, totalPages: pageObjNums.length };
}

async function main() {
  const genDate = formatDateRu(new Date());
  const browserExe = findBrowserExecutable();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rl-docs-pdf-'));
  const userDataDir = path.join(tmpDir, 'chrome-profile');
  fs.mkdirSync(userDataDir, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const missingAssets = new Set<string>();
  const { proc, wsUrl } = await launchBrowser(browserExe, userDataDir);
  let cdp: CdpClient | null = null;

  try {
    const browserCdp = await CdpClient.connect(wsUrl);
    const created = await browserCdp.send('Target.createTarget', { url: 'about:blank' });
    const targetId = String(created.targetId ?? '');
    const debugPort = new URL(wsUrl).port;
    const targetsResp = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    const targets = (await targetsResp.json()) as Array<{ id: string; webSocketDebuggerUrl: string }>;
    const pageTarget = targets.find((t) => t.id === targetId);
    if (!pageTarget) throw new Error('Failed to locate created CDP page target');

    cdp = await CdpClient.connect(pageTarget.webSocketDebuggerUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    // Pass 1: render with markers to measure exact physical page numbers
    const pass1Html = renderDocumentHtml({}, true, genDate, missingAssets);
    const pass1Path = path.join(tmpDir, 'pass1.html');
    fs.writeFileSync(pass1Path, pass1Html, 'utf8');
    const pass1Pdf = await printHtmlToPdf(cdp, pass1Path);
    const { map: pageNumbers, totalPages } = extractPageNumbersFromPdf(pass1Pdf);

    // Pass 2: render clean final PDF with exact TOC page numbers
    const missingPass2 = new Set<string>();
    const pass2Html = renderDocumentHtml(pageNumbers, false, genDate, missingPass2);
    const pass2Path = path.join(tmpDir, 'pass2.html');
    fs.writeFileSync(pass2Path, pass2Html, 'utf8');
    const finalPdf = await printHtmlToPdf(cdp, pass2Path);
    fs.writeFileSync(OUT_PDF, finalPdf);

    browserCdp.close();

    console.log(`Generated: ${OUT_PDF}`);
    console.log(`Size: ${(finalPdf.length / 1024).toFixed(1)} KB | Total pages: ${totalPages}`);
    console.log(`Mapped chapters: ${Object.keys(pageNumbers).length}/${DOCS_PAGE_ORDER.length}`);
    for (const pageId of DOCS_PAGE_ORDER) {
      const p = pageNumbers[pageId];
      console.log(`  - ${pageId}: ${p ?? 'UNMAPPED'}`);
    }
    if (missingPass2.size > 0) {
      console.warn('WARNING: Missing screenshot assets:', [...missingPass2].join(', '));
    }
  } finally {
    cdp?.close();
    proc.kill();
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup errors on Windows
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
