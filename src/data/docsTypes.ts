export type InlineSpan =
  | string
  | { code: string }
  | { strong: string }
  | { link: { label: string; pageId: string; sectionId?: string } };

export type DocDiagramId = 'architecture-c4' | 'trakt-handshake' | 'split-dmz' | 'connection-flow';

export type DocCodeLanguage = 'bash' | 'json' | 'yaml' | 'text';

export type DocBlock =
  | { type: 'p'; content: InlineSpan[] }
  | { type: 'ul'; items: InlineSpan[][] }
  | { type: 'ol'; items: InlineSpan[][] }
  | { type: 'table'; headers: string[]; rows: InlineSpan[][][] }
  | { type: 'code'; language: DocCodeLanguage; title?: string; code: string }
  | { type: 'callout'; tone: 'info' | 'warn' | 'tip'; title?: string; content: InlineSpan[] }
  | { type: 'diagram'; id: DocDiagramId; caption: string }
  | { type: 'screenshot'; src: string; alt: string; caption: string; label?: string };

export interface DocSection {
  id: string;
  title: string;
  level?: 2 | 3;
  blocks: DocBlock[];
}

export interface DocPage {
  id: string;
  title: string;
  groupTitle?: string;
  summary: string;
  intro?: DocBlock[];
  sections: DocSection[];
}

export type DocNavItem =
  | { kind: 'page'; pageId: string; label?: string }
  | { kind: 'group'; id: string; title: string; defaultOpen?: boolean; children: DocNavItem[] };

export interface DocBreadcrumb {
  label: string;
  pageId?: string;
}

export interface DocNeighbors {
  prev?: DocPage;
  next?: DocPage;
}
