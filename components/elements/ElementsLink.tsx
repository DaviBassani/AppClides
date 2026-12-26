import React from 'react';

interface ElementsLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  navigate: (path: string) => void;
}

const ElementsLink: React.FC<ElementsLinkProps> = ({ to, navigate, onClick, children, ...props }) => (
  <a
    href={to}
    onClick={event => {
      onClick?.(event);
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(to);
    }}
    {...props}
  >
    {children}
  </a>
);

export default ElementsLink;
