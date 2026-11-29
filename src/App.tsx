import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { DashboardOverview } from './components/dashboard/DashboardOverview';
import { VoiceInteractionView } from './components/voice/VoiceInteractionView';
import { LiveClassroom } from './components/classroom/LiveClassroom';
import { WeeklyScheduleView } from './components/schedule/WeeklyScheduleView';
import { VideoLibrary } from './components/videos/VideoLibrary';
import { CodingLab } from './components/coding/CodingLab';
import { QuizCenter } from './components/quiz/QuizCenter';
import { BadgeSystem } from './components/progress/BadgeSystem';
import { StudyTools } from './components/tools/StudyTools';
import { EducationalGames } from './components/games/EducationalGames';
import { DrawingBoard } from './components/whiteboard/DrawingBoard';
import { SettingsModal } from './components/settings/SettingsModal';
import { UnitExplorer } from './components/units/UnitExplorer';
import { ArticleLibrary } from './components/articles/ArticleLibrary';
import { MebExamPrepCenter } from './components/meb/MebExamPrepCenter';
import { FocusModeOverlay } from './components/tools/FocusModeOverlay';
import { AboutUsView } from './components/about/AboutUsView';
import { FileVaultView } from './components/files/FileVaultView';
import { GoogleClassroomView } from './components/classroom/GoogleClassroomView';
import { LegalDocsView } from './components/legal/LegalDocsView';
import { MistakeNotebookView } from './components/mistakes/MistakeNotebookView';
import { InteractiveLabsView } from './components/simulations/InteractiveLabsView';
import { ClassroomsHubView } from './components/classroom/ClassroomsHubView';
import { OfflineIndicator } from './components/pwa/OfflineIndicator';
import { SpeechListeningStudio } from './components/voice/SpeechListeningStudio';
import { MindMapStudioView } from './components/mindmap/MindMapStudioView';
import { ParentTeacherPanelView } from './components/analytics/ParentTeacherPanelView';
import { DataSqlChartLab } from './components/coding/DataSqlChartLab';
import { EnglishPortalView } from './components/english/EnglishPortalView';
import { BurslulukMockExamView } from './components/meb/BurslulukMockExamView';
import { LiveQuizArenaView } from './components/games/LiveQuizArenaView';
import { TurkeyMapAndSpellingView } from './components/simulations/TurkeyMapAndSpellingView';
import { StudyGoalsCertificateView } from './components/progress/StudyGoalsCertificateView';

const MainLayout: React.FC = () => {
  const { isAuthenticated, isAuthLoading, activeTab } = useApp();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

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

  // If user visits /hakkimizda or clicks Hakkımızda even without logging in, render the full AboutUsView with Navbar!
  if (!isAuthenticated && activeTab === 'about-us') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
        <Navbar onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <AboutUsView />
        </main>
        <AuthModal />
        <SettingsModal />
      </div>
    );
  }

  if (!isAuthenticated && activeTab === 'legal') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
        <Navbar onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <LegalDocsView />
        </main>
        <AuthModal />
        <SettingsModal />
      </div>
    );
  }

  if (activeTab === 'english-portal') {
    return (
      <>
        <EnglishPortalView />
        <AuthModal />
        <SettingsModal />
      </>
    );
  }

  // If user is not authenticated, show landing page with authentication guard
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
        <LandingPage />
        <AuthModal />
        <SettingsModal />
        <OfflineIndicator />
      </div>
    );
  }

  // Render active classroom screen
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
      case 'legal':
        return <LegalDocsView />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Navbar onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

      <div className="flex flex-1 overflow-hidden h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto h-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {renderActiveScreen()}
        </main>
      </div>

      <AuthModal />
      <SettingsModal />
      <FocusModeOverlay />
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
