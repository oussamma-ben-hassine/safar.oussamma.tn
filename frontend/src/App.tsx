import { useEffect, useState } from 'react';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';
import type { PublicSiteData } from './types';

export function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [siteData, setSiteData] = useState<PublicSiteData | null>(null);
  const [error, setError] = useState('');

  const fetchSite = async () => {
    try {
      const res = await fetch('/api/public/site');
      if (!res.ok) throw new Error('Erreur de chargement');
      const data = await res.json();
      setSiteData(data);
    } catch {
      setError('Impossible de charger les informations du site.');
    }
  };

  useEffect(() => {
    fetchSite();
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (to: string) => {
    window.history.pushState({}, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  };

  if (path.startsWith('/admin')) {
    return <AdminPage onGoHome={() => navigate('/')} onSiteUpdated={fetchSite} />;
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <p>{error}</p>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div className="container" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--ink-muted)' }}>Chargement de Safar Community…</p>
      </div>
    );
  }

  return <HomePage data={siteData} onGoAdmin={() => navigate('/admin')} />;
}

export default App;
