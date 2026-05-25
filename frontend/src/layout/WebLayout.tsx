import { Outlet } from 'react-router-dom';
import { WebHeader } from './WebHeader';
import { WebSideBar } from './WebSideBar';

export function WebLayout({ variant }: { variant: 'public' | 'dashboard' }) {
  return (
    <div className="web-app">
      <WebHeader />
      {variant === 'dashboard' ? (
        <div className="web-body">
          <WebSideBar />
          <main className="web-main">
            <Outlet />
          </main>
        </div>
      ) : (
        <main className="web-main">
          <Outlet />
        </main>
      )}
    </div>
  );
}

