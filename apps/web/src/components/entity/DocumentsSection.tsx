import { Files } from 'lucide-react';

import { Badge } from '../ui/Badge';
import type { DocumentLink } from './connections';
import { EntityDocumentLinks } from './EntityDocumentLinks';

export function DocumentsSection({ links }: { links: DocumentLink[] }) {
  return (
    <section className="connection-section">
      <div className="connection-section-header">
        <div className="connection-section-title">
          <span className="connection-section-icon">
            <Files aria-hidden="true" size={16} />
          </span>
          <div>
            <h3>Documentos</h3>
            <p>Drive, briefs, facturas y soportes conectados.</p>
          </div>
        </div>
        <Badge tone="neutral">{links.length}</Badge>
      </div>
      {links.length === 0 ? (
        <div className="connection-empty">Todavía no hay documentos conectados.</div>
      ) : (
        <EntityDocumentLinks links={links} />
      )}
    </section>
  );
}
