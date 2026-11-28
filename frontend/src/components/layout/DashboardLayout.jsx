import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';
import MobileBottomNav from './MobileBottomNav';
import Drawer from '../ui/Drawer';

const DashboardLayout = ({ title }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const mainRef = useRef(null);

  // Smooth scroll back to top of container when moving to a new route
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased">
      <div className="flex flex-1 h-screen overflow-hidden">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block h-full flex-shrink-0">
          <Sidebar />
        </div>

        {/* Mobile Sidebar in Drawer */}
        <Drawer
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          title="Navigation Menu"
          position="left"
          width="max-w-xs"
        >
          <div className="-m-6 h-[calc(100%+3rem)]">
            <Sidebar isMobile onClose={() => setMobileMenuOpen(false)} />
          </div>
        </Drawer>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <TopNavbar
            title={title}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
          />

          <main
            ref={mainRef}
            className="flex-1 overflow-y-auto scroll-smooth p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8"
          >
            <div className="max-w-7xl mx-auto">
              <div key={location.pathname} className="animate-page-enter">
                <Outlet />
              </div>
            </div>
          </main>

          {/* Mobile Bottom Navigation */}
          <MobileBottomNav />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
