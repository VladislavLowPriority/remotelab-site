import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DOC_PAGE_ID,
  DOCS_NAV_TREE,
  DOCS_PAGE_ORDER,
  DOCS_PAGES,
  DOCS_PAGES_BY_ID,
  getDocNeighbors,
} from '../data/docs';
import type { DocBlock, DocNavItem, InlineSpan } from '../data/docsTypes';
import { docsTargetToHash, parseDocsTargetFromHash, searchDocs } from './docsSearch';
import { parseRouteFromHash } from './flows';

function collectLinksFromSpans(spans: InlineSpan[], out: { pageId: string; sectionId?: string }[]) {
  for (const span of spans) {
    if (typeof span === 'object' && 'link' in span) {
      out.push({ pageId: span.link.pageId, sectionId: span.link.sectionId });
    }
  }
}

function collectLinksFromBlock(block: DocBlock, out: { pageId: string; sectionId?: string }[]) {
  if (block.type === 'p' || block.type === 'callout') {
    collectLinksFromSpans(block.content, out);
  } else if (block.type === 'ul' || block.type === 'ol') {
    for (const item of block.items) collectLinksFromSpans(item, out);
  } else if (block.type === 'table') {
    for (const row of block.rows) {
      for (const cell of row) collectLinksFromSpans(cell, out);
    }
  }
}

function collectNavIds(items: DocNavItem[], out: string[]) {
  for (const item of items) {
    if (item.kind === 'page') out.push(item.pageId);
    else collectNavIds(item.children, out);
  }
}

test('parseDocsTargetFromHash and docsTargetToHash preserve compatibility with parseRouteFromHash', () => {
  assert.equal(parseRouteFromHash('#/docs'), 'docs');
  assert.equal(parseRouteFromHash('#/docs/install-edge'), 'docs');
  assert.equal(parseRouteFromHash('#/docs/cli-hub/edge-cmds'), 'docs');

  assert.deepEqual(parseDocsTargetFromHash('#/docs'), { pageId: DEFAULT_DOC_PAGE_ID });
  assert.deepEqual(parseDocsTargetFromHash('#docs'), { pageId: DEFAULT_DOC_PAGE_ID });
  assert.deepEqual(parseDocsTargetFromHash('#/docs/install-edge'), { pageId: 'install-edge' });
  assert.deepEqual(parseDocsTargetFromHash('#/docs/cli-hub/edge-cmds'), {
    pageId: 'cli-hub',
    sectionId: 'edge-cmds',
  });
  assert.deepEqual(parseDocsTargetFromHash('#/docs/cli-hub?section=host-cmds'), {
    pageId: 'cli-hub',
    sectionId: 'host-cmds',
  });
  assert.deepEqual(parseDocsTargetFromHash('#/docs/nonexistent-page'), {
    pageId: DEFAULT_DOC_PAGE_ID,
  });

  assert.equal(docsTargetToHash('overview'), '#/docs');
  assert.equal(docsTargetToHash('install-edge'), '#/docs/install-edge');
  assert.equal(docsTargetToHash('cli-hub', 'edge-cmds'), '#/docs/cli-hub/edge-cmds');
});

test('documentation navigation tree, pages, section IDs and cross-links are internally consistent', () => {
  const navIds: string[] = [];
  collectNavIds(DOCS_NAV_TREE, navIds);

  assert.equal(navIds.length, DOCS_PAGES.length);
  assert.equal(new Set(navIds).size, navIds.length, 'Duplicate page IDs in DOCS_NAV_TREE');
  assert.deepEqual(navIds, DOCS_PAGE_ORDER);

  for (const page of DOCS_PAGES) {
    assert.ok(DOCS_PAGES_BY_ID[page.id], `Missing page ${page.id} in DOCS_PAGES_BY_ID`);

    const sectionIds = page.sections.map((s) => s.id);
    assert.equal(new Set(sectionIds).size, sectionIds.length, `Duplicate section ID in ${page.id}`);

    const links: { pageId: string; sectionId?: string }[] = [];
    for (const block of page.intro ?? []) collectLinksFromBlock(block, links);
    for (const section of page.sections) {
      for (const block of section.blocks) collectLinksFromBlock(block, links);
    }

    for (const link of links) {
      const target = DOCS_PAGES_BY_ID[link.pageId];
      assert.ok(target, `Broken link from ${page.id} to unknown page "${link.pageId}"`);
      if (link.sectionId) {
        assert.ok(
          target.sections.some((s) => s.id === link.sectionId),
          `Broken anchor link from ${page.id} to "${link.pageId}#${link.sectionId}"`,
        );
      }
    }
  }

  assert.equal(getDocNeighbors('overview').prev, undefined);
  assert.equal(getDocNeighbors('overview').next?.id, 'components');
  assert.equal(getDocNeighbors('troubleshooting').next, undefined);
});

test('searchDocs finds Russian prose, CLI commands, and multi-token queries', () => {
  assert.deepEqual(searchDocs(''), []);
  assert.deepEqual(searchDocs('   '), []);
  assert.deepEqual(searchDocs('zzzxxyyqq-no-match'), []);

  const tunnelResults = searchDocs('обратный туннель');
  assert.ok(tunnelResults.length > 0);
  assert.ok(tunnelResults.some((r) => r.pageId === 'architecture'));

  const backupResults = searchDocs('бэкап');
  assert.ok(backupResults.length > 0 || searchDocs('backup').length > 0);

  const enrollResults = searchDocs('enroll-create');
  assert.ok(enrollResults.length > 0);
  assert.ok(enrollResults.some((r) => r.pageId === 'install-edge' || r.pageId === 'cli-hub'));

  const policyResults = searchDocs('policy disable');
  assert.ok(policyResults.length > 0);
  assert.ok(policyResults.some((r) => r.pageId === 'cli-edge' || r.pageId === 'operations-dr'));

  const auditResults = searchDocs('audit list');
  assert.ok(auditResults.length > 0);
  assert.ok(auditResults.some((r) => r.pageId === 'cli-edge'));

  const traktResults = searchDocs('trakt');
  assert.ok(traktResults.length > 0);
  assert.ok(traktResults.some((r) => r.pageId === 'trakt'));

  const hubAdminResults = searchDocs('tgt_hub_admin');
  assert.ok(hubAdminResults.length > 0);
  assert.ok(hubAdminResults.some((r) => r.pageId === 'trakt' || r.pageId === 'auth-iam'));

  const clockDriftResults = searchDocs('clock_drift');
  assert.ok(clockDriftResults.length > 0);
  assert.ok(clockDriftResults.some((r) => r.pageId === 'troubleshooting'));

  const pkceResults = searchDocs('Brokered PKCE');
  assert.ok(pkceResults.length > 0);
  assert.ok(pkceResults.some((r) => r.pageId === 'auth-iam'));

  const auditExportResults = searchDocs('audit export');
  assert.ok(auditExportResults.length > 0);
  assert.ok(auditExportResults.some((r) => r.pageId === 'audit-sessions' || r.pageId === 'cli-hub'));

  const splitDmzResults = searchDocs('split-gate');
  assert.ok(splitDmzResults.length > 0);
  assert.ok(splitDmzResults.some((r) => r.pageId === 'architecture' || r.pageId === 'install-hub'));
});

test('documentation content is fully anonymized with no cstlab or lab-316 references', () => {
  const forbidden = [/cstlab/i, /\b316\b/, /аудитор/i, /кафедр/i, /студент/i, /lab\.example\.org/i];
  const fullText = JSON.stringify(DOCS_PAGES);
  for (const pattern of forbidden) {
    assert.equal(
      pattern.test(fullText),
      false,
      `Found forbidden non-anonymized token matching ${pattern} in DOCS_PAGES`,
    );
  }
});
