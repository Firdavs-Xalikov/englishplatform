import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { GuestLayout } from './components/GuestLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './store/auth';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { WorldMap } from './pages/WorldMap';
import { LessonPlayer } from './pages/LessonPlayer';
import { GrammarAcademy } from './pages/GrammarAcademy';
import { GrammarTopic } from './pages/GrammarTopic';
import { Vocabulary } from './pages/Vocabulary';
import { Games } from './pages/Games';
import { GamePlayer } from './pages/GamePlayer';
import { Tutor } from './pages/Tutor';
import { Conversations } from './pages/Conversations';
import { Discover } from './pages/Discover';
import { Mistakes } from './pages/Mistakes';
import { Dictionary } from './pages/Dictionary';
import { Review } from './pages/Review';
import { Practice } from './pages/Practice';
import { Stats } from './pages/Stats';
import { Achievements } from './pages/Achievements';
import { Shop } from './pages/Shop';
import { Character } from './pages/Character';
import { WorldDecor } from './pages/WorldDecor';
import { Social } from './pages/Social';
import { Exams } from './pages/Exams';
import { PlacementTest } from './pages/PlacementTest';
import { LevelSelect } from './pages/LevelSelect';
import { LessonStart } from './pages/LessonStart';
import { Roadmap } from './pages/Roadmap';
import { KnowledgeMap } from './pages/KnowledgeMap';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { Admin } from './pages/Admin';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

/** Full app shell for signed-in users, minimal shell for guests. */
function AdaptiveShell() {
  const { token } = useAuth();
  return token ? <Layout /> : <GuestLayout />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Guest-accessible learning routes — full shell when signed in, guest shell otherwise */}
          <Route element={<AdaptiveShell />}>
            <Route path="/level-select" element={<LevelSelect />} />
            <Route path="/placement-guest" element={<PlacementTest />} />
            <Route path="/lesson-start" element={<LessonStart />} />
            <Route path="/lesson/:id" element={<LessonPlayer />} />
          </Route>

          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/placement" element={<PlacementTest />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/world" element={<WorldMap />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/knowledge-map" element={<KnowledgeMap />} />
            <Route path="/grammar" element={<GrammarAcademy />} />
            <Route path="/grammar/:slug" element={<GrammarTopic />} />
            <Route path="/vocabulary" element={<Vocabulary />} />
            <Route path="/review" element={<Review />} />
            <Route path="/practice/:type" element={<Practice />} />
            <Route path="/games" element={<Games />} />
            <Route path="/games/:slug" element={<GamePlayer />} />
            <Route path="/tutor" element={<Tutor />} />
            <Route path="/conversations" element={<Conversations />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/mistakes" element={<Mistakes />} />
            <Route path="/dictionary" element={<Dictionary />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/character" element={<Character />} />
            <Route path="/world-decor" element={<WorldDecor />} />
            <Route path="/social" element={<Social />} />
            <Route path="/exams" element={<Exams />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<ProtectedRoute admin><Admin /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
