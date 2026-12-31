import { DOC_DIAGRAM_SVGS } from '../../data/docs/diagramSvgs';
import type { DocDiagramId } from '../../data/docsTypes';

interface DocsDiagramsProps {
  id: DocDiagramId;
  caption: string;
}

export function DocsDiagrams({ id, caption }: DocsDiagramsProps) {
  const asset = DOC_DIAGRAM_SVGS[id];
  return (
    <figure className="my-6">
      <div
        className="overflow-x-auto rounded-lg border p-3 sm:p-4"
        style={{
          backgroundColor: 'var(--panel)',
          borderColor: 'var(--line)',
        }}
      >
        <div
          aria-label={asset.ariaLabel}
          style={asset.minWidth ? { minWidth: `${asset.minWidth}px` } : undefined}
          dangerouslySetInnerHTML={{ __html: asset.svg }}
        />
      </div>
      <figcaption className="mt-2.5 text-xs leading-relaxed text-center" style={{ color: 'var(--ink-3)' }}>
        {caption}
      </figcaption>
    </figure>
  );
}
