import React, { Suspense, lazy, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { getRouteByTab } from './config/routes';

const Navbar = lazy(() =>
  import('./components/Navbar').then((m) => ({ default: m.Navbar }))
);
const Sidebar = lazy(() =>
  import('./components/Sidebar').then((m) => ({ default: m.Sidebar }))
);
const LandingPage = lazy(() =>
  import('./components/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const SettingsModal = lazy(() =>
  import('./components/settings/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const FocusModeOverlay = lazy(() =>
  import('./components/tools/FocusModeOverlay').then((m) => ({ default: m.FocusModeOverlay }))
);

// Code-split heavy views into separate route chunks for faster initial load
const DashboardOverview = lazy(() =>
  import('./components/dashboard/DashboardOverview').then((m) => ({ default: m.DashboardOverview }))
);
const VoiceInteractionView = lazy(() =>
  import('./components/voice/VoiceInteractionView').then((m) => ({ default: m.VoiceInteractionView }))
);
const LiveClassroom = lazy(() =>
  import('./components/classroom/LiveClassroom').then((m) => ({ default: m.LiveClassroom }))
);
const WeeklyScheduleView = lazy(() =>
  import('./components/schedule/WeeklyScheduleView').then((m) => ({ default: m.WeeklyScheduleView }))
);
const VideoLibrary = lazy(() =>
  import('./components/videos/VideoLibrary').then((m) => ({ default: m.VideoLibrary }))
);
const CodingLab = lazy(() =>
  import('./components/coding/CodingLab').then((m) => ({ default: m.CodingLab }))
);
const QuizCenter = lazy(() =>
  import('./components/quiz/QuizCenter').then((m) => ({ default: m.QuizCenter }))
);
const BadgeSystem = lazy(() =>
  import('./components/progress/BadgeSystem').then((m) => ({ default: m.BadgeSystem }))
);
const StudyTools = lazy(() =>
  import('./components/tools/StudyTools').then((m) => ({ default: m.StudyTools }))
);
const EducationalGames = lazy(() =>
  import('./components/games/EducationalGames').then((m) => ({ default: m.EducationalGames }))
);
const DrawingBoard = lazy(() =>
  import('./components/whiteboard/DrawingBoard').then((m) => ({ default: m.DrawingBoard }))
);
const UnitExplorer = lazy(() =>
  import('./components/units/UnitExplorer').then((m) => ({ default: m.UnitExplorer }))
);
const ArticleLibrary = lazy(() =>
  import('./components/articles/ArticleLibrary').then((m) => ({ default: m.ArticleLibrary }))
);
const MebExamPrepCenter = lazy(() =>
  import('./components/meb/MebExamPrepCenter').then((m) => ({ default: m.MebExamPrepCenter }))
);
const AboutUsView = lazy(() =>
  import('./components/about/AboutUsView').then((m) => ({ default: m.AboutUsView }))
);
const FileVaultView = lazy(() =>
  import('./components/files/FileVaultView').then((m) => ({ default: m.FileVaultView }))
);
const GoogleClassroomView = lazy(() =>
  import('./components/classroom/GoogleClassroomView').then((m) => ({ default: m.GoogleClassroomView }))
);
const LegalDocsView = lazy(() =>
  import('./components/legal/LegalDocsView').then((m) => ({ default: m.LegalDocsView }))
);
const MistakeNotebookView = lazy(() =>
  import('./components/mistakes/MistakeNotebookView').then((m) => ({ default: m.MistakeNotebookView }))
);
const InteractiveLabsView = lazy(() =>
  import('./components/simulations/InteractiveLabsView').then((m) => ({ default: m.InteractiveLabsView }))
);
const ClassroomsHubView = lazy(() =>
  import('./components/classroom/ClassroomsHubView').then((m) => ({ default: m.ClassroomsHubView }))
);
const SpeechListeningStudio = lazy(() =>
  import('./components/voice/SpeechListeningStudio').then((m) => ({ default: m.SpeechListeningStudio }))
);
const MindMapStudioView = lazy(() =>
  import('./components/mindmap/MindMapStudioView').then((m) => ({ default: m.MindMapStudioView }))
);
const ParentTeacherPanelView = lazy(() =>
  import('./components/analytics/ParentTeacherPanelView').then((m) => ({ default: m.ParentTeacherPanelView }))
);
const DataSqlChartLab = lazy(() =>
  import('./components/coding/DataSqlChartLab').then((m) => ({ default: m.DataSqlChartLab }))
);
const EnglishPortalView = lazy(() =>
  import('./components/english/EnglishPortalView').then((m) => ({ default: m.EnglishPortalView }))
);
const BurslulukMockExamView = lazy(() =>
  import('./components/meb/BurslulukMockExamView').then((m) => ({ default: m.BurslulukMockExamView }))
);
const LiveQuizArenaView = lazy(() =>
  import('./components/games/LiveQuizArenaView').then((m) => ({ default: m.LiveQuizArenaView }))
);
const TurkeyMapAndSpellingView = lazy(() =>
  import('./components/simulations/TurkeyMapAndSpellingView').then((m) => ({
    default: m.TurkeyMapAndSpellingView,
  }))
);
const StudyGoalsCertificateView = lazy(() =>
  import('./components/progress/StudyGoalsCertificateView').then((m) => ({
    default: m.StudyGoalsCertificateView,
  }))
);
const TurkishDictionaryView = lazy(() =>
  import('./components/dictionary/TurkishDictionaryView').then((m) => ({
    default: m.TurkishDictionaryView,
  }))
);
const EduWikiBlogView = lazy(() =>
  import('./components/blog/EduWikiBlogView').then((m) => ({
    default: m.EduWikiBlogView,
  }))
);
const SupportCenterView = lazy(() =>
  import('./components/support/SupportCenterView').then((m) => ({
    default: m.SupportCenterView,
  }))
);

const RouteLoadingFallback: React.FC = () => (
  <div className="min-h-[45vh] flex items-center justify-center">
    <div className="text-center space-y-2">
      <div className="h-7 w-7 rounded-full border-3 border-rose-600 border-t-transparent animate-spin mx-auto" />
      <div className="text-xs font-bold text-slate-500 dark:text-slate-400">Sayfa hazırlanıyor...</div>
    </div>
  </div>
);

const PUBLIC_NAV_LINKS = [
  { tab: 'dashboard', label: 'Anasayfa', href: '/anasayfa' },
  { tab: 'blog', label: 'Blog', href: '/blog' },
  { tab: 'dictionary', label: 'Sözlük (TDK)', href: '/sozluk' },
  { tab: 'files', label: 'Dosyalar', href: '/dosyalar' },
  { tab: 'unit-explorer', label: 'Dersler', href: '/dersler' },
  { tab: 'english-portal', label: 'İngilizce Portalı', href: '/ingilizce' },
  { tab: 'meb-exams', label: 'Yazılılar', href: '/yazililar' },
  { tab: 'bursluluk', label: 'Bursluluk', href: '/bursluluk' },
  { tab: 'simulations', label: '3D Lab', href: '/laboratuvar' },
  { tab: 'turkey-spelling', label: 'Harita & Yazım', href: '/harita-yazim' },
  { tab: 'live-arena', label: 'Canlı Arena', href: '/canli-arena' },
  { tab: 'articles', label: 'Makaleler', href: '/makaleler' },
  { tab: 'support', label: 'Destek', href: '/destek' },
  { tab: 'about-us', label: 'Hakkımızda', href: '/hakkimizda' },
];

const MainLayout: React.FC = () => {
  const {
    isAuthenticated,
    isAuthLoading,
    activeTab,
    setActiveTab,
    authModalOpen,
    isSettingsOpen,
    focusMode,
  } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const renderSharedModals = () => (
    <>
      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal />
        </Suspense>
      )}
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal />
        </Suspense>
      )}
      {focusMode && (
        <Suspense fallback={null}>
          <FocusModeOverlay />
        </Suspense>
      )}
    </>
  );

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex items-center justify-center font-sans">
        <div className="text-center space-y-2">
          <div className="h-8 w-8 rounded-full border-3 border-rose-600 border-t-transparent animate-spin mx-auto" />
          <div className="text-xs font-bold text-slate-500">Hesabınız ve çalışma verileriniz yükleniyor...</div>
        </div>
      </div>
    );
  }

  if (activeTab === 'english-portal') {
    return (
      <>
        <Suspense fallback={<RouteLoadingFallback />}>
          <EnglishPortalView />
        </Suspense>
        {renderSharedModals()}
      </>
    );
  }

  if (activeTab === 'dictionary') {
    return (
      <>
        <Suspense fallback={<RouteLoadingFallback />}>
          <TurkishDictionaryView />
        </Suspense>
        {renderSharedModals()}
        <OfflineIndicator />
      </>
    );
  }

  if (activeTab === 'blog') {
    return (
      <>
        <Suspense fallback={<RouteLoadingFallback />}>
          <EduWikiBlogView />
        </Suspense>
        {renderSharedModals()}
        <OfflineIndicator />
      </>
    );
  }

  // Render active screen by tab
  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview />;
      case 'about-us':
        return <AboutUsView />;
      case 'unit-explorer':
        return <UnitExplorer />;
      case 'meb-exams':
        return <MebExamPrepCenter />;
      case 'mistakes':
        return <MistakeNotebookView />;
      case 'simulations':
        return <InteractiveLabsView />;
      case 'dictionary':
        return <TurkishDictionaryView />;
      case 'files':
        return <FileVaultView />;
      case 'google-classroom':
        return <GoogleClassroomView />;
      case 'classrooms':
        return <ClassroomsHubView />;
      case 'articles':
        return <ArticleLibrary />;
      case 'voice-mode':
        return <VoiceInteractionView />;
      case 'live-classroom':
        return <LiveClassroom />;
      case 'schedule':
        return <WeeklyScheduleView />;
      case 'videos':
        return <VideoLibrary />;
      case 'coding':
        return <CodingLab />;
      case 'quiz':
        return <QuizCenter />;
      case 'games':
        return <EducationalGames />;
      case 'badges':
        return <BadgeSystem />;
      case 'study-tools':
        return <StudyTools />;
      case 'whiteboard':
        return <DrawingBoard />;
      case 'speech-studio':
        return <SpeechListeningStudio />;
      case 'mind-map':
        return <MindMapStudioView />;
      case 'parent-teacher':
        return <ParentTeacherPanelView />;
      case 'data-lab':
        return <DataSqlChartLab />;
      case 'english-portal':
        return <EnglishPortalView />;
      case 'bursluluk':
        return <BurslulukMockExamView />;
      case 'live-arena':
        return <LiveQuizArenaView />;
      case 'turkey-spelling':
        return <TurkeyMapAndSpellingView />;
      case 'goals-cert':
        return <StudyGoalsCertificateView />;
      case 'blog':
        return <EduWikiBlogView />;
      case 'support':
        return <SupportCenterView />;
      case 'legal':
        return <LegalDocsView />;
      default:
        return <DashboardOverview />;
    }
  };

  // Unauthenticated public route handling (/anasayfa, /dersler, /bursluluk, /yazililar, /laboratuvar, etc.)
  if (!isAuthenticated) {
    const routeInfo = getRouteByTab(activeTab);
    if (activeTab !== 'dashboard' && routeInfo.publicAccess) {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
          <Suspense fallback={<div className="h-16 border-b border-slate-200 dark:border-slate-800" />}>
            <Navbar onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
          </Suspense>

          {/* Clean Public Route Bar (SEO crawlable links + real browser navigation) */}
          <nav
            aria-label="Hızlı Sayfa Gezintisi"
            className="border-b border-slate-200/80 bg-white/80 dark:border-slate-800 dark:bg-slate-900/80"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto text-xs font-bold">
              {PUBLIC_NAV_LINKS.map((link) => {
                const isActive = activeTab === link.tab;
                return (
                  <a
                    key={link.tab}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTab(link.tab);
                    }}
                    className={`rounded-xl px-3 py-1.5 whitespace-nowrap transition ${
                      isActive
                        ? 'bg-rose-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </nav>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            <Suspense fallback={<RouteLoadingFallback />}>{renderActiveScreen()}</Suspense>
          </main>
          {renderSharedModals()}
          <OfflineIndicator />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
        <Suspense fallback={<RouteLoadingFallback />}>
          <LandingPage />
        </Suspense>
        {renderSharedModals()}
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Suspense fallback={<div className="h-16 border-b border-slate-200 dark:border-slate-800" />}>
        <Navbar onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
      </Suspense>

      <div className="flex flex-1 overflow-hidden h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <Suspense fallback={null}>
          <Sidebar
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
        </Suspense>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto h-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Suspense fallback={<RouteLoadingFallback />}>{renderActiveScreen()}</Suspense>
        </main>
      </div>

      {renderSharedModals()}
      <OfflineIndicator />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
