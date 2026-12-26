import React, { useId, useState } from 'react';
import type { ResolvedReference } from '../../services/elements/references';
import { splitTextReferences } from '../../services/elements/references';
import ElementsLink from './ElementsLink';

interface ReferenceLinkProps {
  reference: ResolvedReference;
  label: string;
  navigate: (path: string) => void;
}

export const EuclidReferenceLink: React.FC<ReferenceLinkProps> = ({ reference, label, navigate }) => {
  const previewId = useId();
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

  return (
    <span
      className="relative inline"
      onMouseEnter={() => setIsPreviewVisible(true)}
      onMouseLeave={() => setIsPreviewVisible(false)}
      onFocus={() => setIsPreviewVisible(true)}
      onBlur={() => setIsPreviewVisible(false)}
    >
      <ElementsLink
        to={reference.path}
        navigate={navigate}
        aria-describedby={previewId}
        data-reference-link={reference.id}
        className="rounded-sm font-medium text-blue-700 underline decoration-blue-300 decoration-from-font underline-offset-2 transition hover:text-blue-900 hover:decoration-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {label}
      </ElementsLink>
      <span
        id={previewId}
        role="tooltip"
        data-reference-preview={reference.id}
        className={`pointer-events-none absolute bottom-[calc(100%+0.55rem)] left-0 z-50 block w-72 max-w-[80vw] rounded-xl border border-slate-200 bg-white p-3 font-sans text-xs font-normal leading-5 text-slate-600 shadow-xl transition duration-150 ${
          isPreviewVisible ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-1 opacity-0'
        }`}
      >
        <strong className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-blue-700">
          {reference.title}
        </strong>
        <span className="line-clamp-4">{reference.preview}</span>
        <span className="mt-2 block text-[10px] font-medium text-slate-400">Open reference →</span>
      </span>
    </span>
  );
};

interface LinkedTextProps {
  text: string;
  navigate: (path: string) => void;
}

const LinkedEuclidText: React.FC<LinkedTextProps> = ({ text, navigate }) => (
  <>
    {splitTextReferences(text).map((part, index) => part.reference ? (
      <EuclidReferenceLink key={`${part.reference.id}-${index}`} reference={part.reference} label={part.text} navigate={navigate} />
    ) : (
      <React.Fragment key={index}>{part.text}</React.Fragment>
    ))}
  </>
);

export default LinkedEuclidText;
