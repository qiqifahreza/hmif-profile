import { PageMeta } from './components/PageMeta';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

import { ScrollToTop } from './components/ScrollToTop';
import { BackToTop } from './components/BackToTop';


// Halaman-halaman Publik
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProkerPage } from './pages/ProkerPage';
import { ProkerDetailPage } from './pages/ProkerDetailPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { AnnouncementPage } from './pages/AnnouncementPage';
import { CompetitionPage } from './pages/CompetitionPage';
import { BlogPage } from './pages/BlogPage';
import { DivisionPage } from './pages/DivisionPage';

// Halaman Admin
import { AdminLogin } from './pages/admin/AdminLogin';
const AdminDashboard = React.lazy(async () => ({ default: (await import('./pages/admin/AdminDashboard')).AdminDashboard }));


import { useData } from './context/DataContext';

// Komponen Pembungkus Halaman Publik dengan Animasi Fade-Down Otomatis
const PublicLayout: React.FC = () => {
  const location = useLocation();

  return (
    <>
    <ScrollToTop />
    <PageMeta />
    <BackToTop />

      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-white focus:text-black focus:p-3">Langsung ke konten</a>
      <Navbar />
      

      {/* key={location.pathname} memicu animasi fade-down setiap kali rute berpindah */}
      <main id="konten" tabIndex={-1} key={location.pathname} className="grow pt-16 animate-fade-down">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tentang" element={<AboutPage />} />
          <Route path="/divisi/:slug" element={<DivisionPage />} />
          <Route path="/proker" element={<ProkerPage />} />
          <Route path="/proker/:divSlug/:prokerIdx" element={<ProkerDetailPage />} />
          <Route path="/dokumentasi" element={<DocumentationPage />} />
          <Route path="/pengumuman" element={<AnnouncementPage />} />
          <Route path="/kompetisi" element={<CompetitionPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </>
  );
};
export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </BrowserRouter>
  );
};

// Komponen pembungkus agar bisa membaca settings & isDarkMode dari context
const AppContent: React.FC = () => {
  const { settings, isDarkMode } = useData();
  const isAdminPage = useLocation().pathname.startsWith('/admin');

  return (
    <div className="min-h-screen flex flex-col justify-between transition-colors duration-400 relative overflow-x-hidden">
      
      {!isAdminPage && <>
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden"
        style={{ background: 'radial-gradient(ellipse at 32% 0%, color-mix(in srgb, var(--color-primary) 14%, transparent), transparent 65%)' }}>
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="w-full h-full"
          fill="none" stroke={settings.topography_color || (isDarkMode ? '#bebeca' : '#3c3c44')}
          style={{ opacity: settings.topography_opacity ?? 0.45, maskImage: 'linear-gradient(transparent 20%, black)' }}>
          {Array.from({ length: 36 }, (_, i) => (
            <path key={i} strokeOpacity=".45" vectorEffect="non-scaling-stroke"
              transform={`translate(0 ${i * 24})`}
              d={`M-10 320 C350 ${40 + i * 5} 530 ${620 - i * 8} 880 300 S1260 ${180 + i * 6} 1450 70`} />
          ))}
        </svg>
      </div>

      </>}
      <div className="relative z-10 flex flex-col min-h-screen justify-between">
        <Routes>
          {/* Rute Admin */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<React.Suspense fallback="Memuat…"><AdminDashboard /></React.Suspense>} />

          {/* Rute Publik */}
          <Route path="*" element={<PublicLayout />} />
        </Routes>
      </div>

    </div>
  );
};
export default App;