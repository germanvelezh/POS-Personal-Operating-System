import { ExternalLink } from 'lucide-react';

import type { DocumentLink } from './connections';

export function EntityDocumentLinks({ links }: { links: DocumentLink[] }) {
  if (links.length === 0) {
    return null;
  }

  return (
    <div className="entity-document-links">
      {links.map((link) => (
        <a
          className="entity-link-card"
          href={link.url}
          key={`${link.source}-${link.label}-${link.url}`}
          rel="noreferrer"
          target="_blank"
        >
          <span>
            <strong>{link.label}</strong>
            <small>{link.source}</small>
          </span>
          <ExternalLink aria-hidden="true" size={14} />
        </a>
      ))}
    </div>
  );
}
