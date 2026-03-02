import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabaseClient';
import { Login } from './components/Login';
import { MapMain } from './components/MapMain';
import { BottomNavbar } from './components/BottomNavbar';
import type { TabId } from './components/BottomNavbar';
import { RouteBuilder } from './components/RouteBuilder';
import { SavedItems } from './components/SavedItems';
import { Profile } from './components/Profile';
import { Community } from './components/Community';
import { Tent } from 'lucide-react';

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('explorar');

  /* State for guest access */
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    }).catch((err) => {
      console.error('Auth check failed:', err);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (isGuest) {
      setIsGuest(false);
    } else {
      await supabase.auth.signOut();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Tent className="text-emerald-500 w-12 h-12 animate-bounce" />
          <p className="text-emerald-200 animate-pulse">Cargando...</p>
        </div>
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'explorar':
        return <MapMain onLogout={handleLogout} />;
      case 'arma-tu-ruta':
        return <RouteBuilder />;
      case 'guardados':
        return <SavedItems />;
      case 'perfil':
        return <Profile />;
      case 'comunidad':
        return <Community />;
      default:
        return <MapMain onLogout={handleLogout} />;
    }
  };

  const isAuthenticated = session || isGuest;

  return (
    <>
      {!isAuthenticated ? (
        <Login onGuestAccess={() => setIsGuest(true)} />
      ) : (
        <div className="flex flex-col h-screen w-full bg-slate-50 overflow-hidden pb-16">
          {/* Main content area */}
          <div className="flex-1 w-full relative">
            {renderActiveTab()}
          </div>

          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 z-[100]">
            <BottomNavbar activeTab={activeTab} onChangeTab={setActiveTab} />
          </div>
        </div>
      )}
    </>
  );
}

export default App;
