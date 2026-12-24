import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { MotionProvider } from '@/motion/MotionProvider';
import HomePage from '@/pages/HomePage';
import { innerRouteLoaders, notFoundLoader } from '@/routing/routeLoaders';

// Inner routes stay lazily loaded; HomePage renders immediately with zero loading curtain.
const AboutPage = lazy(innerRouteLoaders['/about']!);
const EventsPage = lazy(innerRouteLoaders['/events']!);
const ProjectsPage = lazy(innerRouteLoaders['/projects']!);
const TeamPage = lazy(innerRouteLoaders['/team']!);
const AchievementsPage = lazy(innerRouteLoaders['/achievements']!);
const GalleryPage = lazy(innerRouteLoaders['/gallery']!);
const JoinPage = lazy(innerRouteLoaders['/join']!);
const NotFoundPage = lazy(notFoundLoader);

export default function App() {
  return (
    <MotionProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/join" element={<JoinPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionProvider>
  );
}
