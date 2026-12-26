import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import AppErrorBoundary from './components/AppErrorBoundary';

const StudioApp = lazy(() => import('./App'));
const ElementsApp = lazy(() => import('./components/elements/ElementsApp'));

const currentPath = () => `${window.location.pathname.replace(/\/{2,}/g, '/')}${window.location.hash}`;

const Root: React.FC = () => {
  const [path, setPath] = useState(currentPath);
  const isElements = path === '/elements' || path.startsWith('/elements/');

  useEffect(() => {
    const onPopState = () => setPath(currentPath());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('elements-reading', isElements);
    if (isElements) document.title = 'Euclides Elements — Book I';
    return () => document.body.classList.remove('elements-reading');
  }, [isElements]);

  const navigate = useCallback((nextPath: string) => {
    if (currentPath() !== nextPath) window.history.pushState({}, '', nextPath);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <>
      <AppErrorBoundary>
        <Suspense fallback={
          <div className="flex h-[100dvh] items-center justify-center bg-slate-50 text-sm font-medium text-slate-500" role="status">
            Opening Euclides…
          </div>
        }>
          {isElements ? <ElementsApp path={path} navigate={navigate} /> : <StudioApp onOpenElements={() => navigate('/elements/book-i')} />}
        </Suspense>
      </AppErrorBoundary>
      <Analytics />
    </>
  );
};

export default Root;
