/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage, ContactPage } from './pages/AboutContactPages.tsx';
import { EmployerRegisterPage, LoginPage, StudentRegisterPage } from './pages/AuthPages.tsx';
import {
  ApplyOpportunityPage,
  InternshipSearchPage,
  JobSearchPage,
  OpportunityDetailsPage,
} from './pages/OpportunitiesPages.tsx';
import {
  ApplicationTrackingPage,
  MyApplicationsPage,
  NotificationsPage,
  StudentDashboardPage,
  StudentProfilePage,
} from './pages/StudentPortalPages.tsx';
import {
  CompanyProfilePage,
  EmployerDashboardPage,
  ManagePostingsPage,
} from './pages/EmployerPortalPages.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { CareerTracksPage } from './pages/CareerTracksPage.tsx';
import { OnlineDegreesPage } from './pages/OnlineDegreesPage.tsx';
import { UniversalAIPage } from './pages/UniversalAIPage.tsx';
import { ResumeMakerPage } from './pages/ResumeMakerPage.tsx';
import { CompetitionsPage } from './pages/CompetitionsPage.tsx';
import { CareerHubPage } from './pages/CareerHubPage.tsx';
import { ProjectGuidePage } from './pages/ProjectGuidePage.tsx';
import { apiRequest, setAuthToken } from './lib/api.ts';
import type { PageRoute, PublicUser } from './types.ts';

export default function App() {
  const [page, setPage] = useState<PageRoute>('home');
  const [selectedId, setSelectedId] = useState<string>('');
  const [user, setUser] = useState<PublicUser | null>(null);
  const [searchSeed, setSearchSeed] = useState<{
    q: string;
    location: string;
    categoryId: string;
    workMode: string;
    nonce: number;
  }>({
    q: '',
    location: '',
    categoryId: '',
    workMode: '',
    nonce: 0,
  });

  const navigate = (nextPage: PageRoute, id?: string) => {
    setPage(nextPage);
    if (id !== undefined) {
      setSelectedId(id);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSearch = (
    type: 'jobs' | 'internships',
    q: string,
    location: string,
    categoryId = '',
    workMode = ''
  ) => {
    setSearchSeed((prev) => ({ q, location, categoryId, workMode, nonce: prev.nonce + 1 }));
    navigate(type);
  };

  const handleAuthSuccess = (token: string, nextUser: PublicUser) => {
    setAuthToken(token);
    setUser(nextUser);
    if (nextUser.role === 'admin') {
      navigate('admin-dashboard');
    } else if (nextUser.role === 'employer') {
      navigate('employer-dashboard');
    } else {
      navigate('student-dashboard');
    }
  };

  const handleLogout = () => {
    apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
    navigate('home');
  };

  const renderPage = () => {
    switch (page) {
      case 'home':
        return <HomePage onNavigate={navigate} onQuickSearch={handleQuickSearch} />;
      case 'about':
        return <AboutPage onNavigate={navigate} />;
      case 'contact':
        return <ContactPage />;
      case 'login':
        return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
      case 'register-student':
        return <StudentRegisterPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
      case 'register-employer':
        return <EmployerRegisterPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
      case 'jobs':
        return (
          <JobSearchPage
            initialQuery={searchSeed.q}
            initialLocation={searchSeed.location}
            initialCategoryId={searchSeed.categoryId}
            initialWorkMode={searchSeed.workMode}
            searchNonce={searchSeed.nonce}
            onNavigate={navigate}
          />
        );
      case 'internships':
        return (
          <InternshipSearchPage
            initialQuery={searchSeed.q}
            initialLocation={searchSeed.location}
            initialCategoryId={searchSeed.categoryId}
            initialWorkMode={searchSeed.workMode}
            searchNonce={searchSeed.nonce}
            onNavigate={navigate}
          />
        );
      case 'job-details':
        return (
          <OpportunityDetailsPage type="job" id={selectedId} user={user} onNavigate={navigate} />
        );
      case 'internship-details':
        return (
          <OpportunityDetailsPage type="internship" id={selectedId} user={user} onNavigate={navigate} />
        );
      case 'apply-job':
        return <ApplyOpportunityPage type="job" id={selectedId} user={user} onNavigate={navigate} />;
      case 'apply-internship':
        return <ApplyOpportunityPage type="internship" id={selectedId} user={user} onNavigate={navigate} />;
      case 'student-dashboard':
        if (!user || user.role !== 'student') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return (
          <StudentDashboardPage
            user={user}
            onNavigate={navigate}
            onQuickSearch={handleQuickSearch}
            onLogout={handleLogout}
          />
        );
      case 'student-profile':
        if (!user || user.role !== 'student') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <StudentProfilePage onNavigate={navigate} onLogout={handleLogout} />;
      case 'my-applications':
        if (!user || user.role !== 'student') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <MyApplicationsPage onNavigate={navigate} onLogout={handleLogout} />;
      case 'application-tracking':
        if (!user || user.role !== 'student') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <ApplicationTrackingPage id={selectedId} onNavigate={navigate} />;
      case 'employer-dashboard':
        if (!user || user.role !== 'employer') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <EmployerDashboardPage user={user} onNavigate={navigate} onLogout={handleLogout} />;
      case 'company-profile':
        if (!user || user.role !== 'employer') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <CompanyProfilePage onNavigate={navigate} onLogout={handleLogout} />;
      case 'manage-postings':
        if (!user || user.role !== 'employer') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <ManagePostingsPage onNavigate={navigate} onLogout={handleLogout} />;
      case 'admin-dashboard':
        if (!user || user.role !== 'admin') {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <AdminDashboardPage onLogout={handleLogout} />;
      case 'notifications':
        if (!user) {
          return <LoginPage onAuthSuccess={handleAuthSuccess} onNavigate={navigate} />;
        }
        return <NotificationsPage user={user} onNavigate={navigate} onLogout={handleLogout} />;
      case 'trainings':
        return <CareerTracksPage onNavigate={navigate} onQuickSearch={handleQuickSearch} />;
      case 'online-degrees':
        return (
          <OnlineDegreesPage
            initialDegree={selectedId}
            onNavigate={navigate}
            onQuickSearch={handleQuickSearch}
          />
        );
      case 'universal-ai':
        return <UniversalAIPage onNavigate={navigate} onQuickSearch={handleQuickSearch} />;
      case 'resume-maker':
        return <ResumeMakerPage user={user} onNavigate={navigate} />;
      case 'competitions':
        return <CompetitionsPage onNavigate={navigate} />;
      case 'career-hub':
        return <CareerHubPage onNavigate={navigate} onQuickSearch={handleQuickSearch} />;
      case 'project-guide':
        return <ProjectGuidePage />;
      default:
        return <HomePage onNavigate={navigate} onQuickSearch={handleQuickSearch} />;
    }
  };

  return (
    <Layout
      currentPage={page}
      onNavigate={navigate}
      onQuickSearch={handleQuickSearch}
      user={user}
      onLogout={handleLogout}
    >
      {renderPage()}
    </Layout>
  );
}
