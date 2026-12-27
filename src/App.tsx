import { useCallback, useEffect, useState } from 'react';
import { ArchitectureSection } from './components/ArchitectureSection';
import { CapabilitiesAndScenarios } from './components/CapabilitiesAndScenarios';
import { ComparisonSection } from './components/ComparisonSection';
import { DemoModal } from './components/DemoModal';
import { DocsPage } from './components/DocsPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import type { PageRoute } from './data/siteData';
import { docsTargetToHash, parseDocsTargetFromHash, type DocsTarget } from './utils/docsSearch';
import { parseRouteFromHash, routeToHash } from './utils/flows';

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? parseRouteFromHash(window.location.hash) : 'product',
  );
  const [docTarget, setDocTarget] = useState<DocsTarget>(() =>
    typeof window !== 'undefined' ? parseDocsTargetFromHash(window.location.hash) : { pageId: 'overview' },
  );
  const [demoOpen, setDemoOpen] = useState(false);

  useEffect(() => {
    const syncFromHash = () => {
      const nextRoute = parseRouteFromHash(window.location.hash);
      setRoute(nextRoute);
      if (nextRoute === 'docs') {
        setDocTarget(parseDocsTargetFromHash(window.location.hash));
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  const navigate = useCallback((target: PageRoute) => {
    setRoute(target);
    if (target === 'docs') {
      const nextDoc = { pageId: 'overview' };
      setDocTarget(nextDoc);
      const nextHash = routeToHash('docs');
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    } else {
      const nextHash = routeToHash(target);
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateDoc = useCallback((pageId: string, sectionId?: string) => {
    setRoute('docs');
    setDocTarget(sectionId ? { pageId, sectionId } : { pageId });
    const nextHash = docsTargetToHash(pageId, sectionId);
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
  }, []);

  const handleJumpToArchitecture = useCallback(() => {
    if (route !== 'product') {
      navigate('product');
      setTimeout(() => {
        document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' });
  }, [navigate, route]);

  return (
    <div
      data-theme="light"
      className="min-h-screen flex flex-col overflow-x-clip"
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--ink)',
      }}
    >
      <Header activeRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        {route === 'product' ? (
          <>
            <HeroSection onRequestDemo={() => setDemoOpen(true)} />
            <CapabilitiesAndScenarios onJumpToArchitecture={handleJumpToArchitecture} />
            <ArchitectureSection />
            <ComparisonSection
              onRequestDemo={() => setDemoOpen(true)}
              onOpenDocs={() => navigate('docs')}
            />
          </>
        ) : (
          <DocsPage
            pageId={docTarget.pageId}
            sectionId={docTarget.sectionId}
            onNavigateDoc={navigateDoc}
          />
        )}
      </main>

      <Footer activeRoute={route} onNavigate={navigate} />

      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
    </div>
  );
}
