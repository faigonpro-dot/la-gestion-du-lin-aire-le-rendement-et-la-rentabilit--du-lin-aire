import { useEffect, useState } from 'react';
import { Award, BookOpen, Calculator, FileText, SlidersHorizontal } from 'lucide-react';
import { CourseTab } from './components/CourseTab';
import { SimulatorTab } from './components/SimulatorTab';
import { ExercisesTab } from './components/ExercisesTab';
import { CaseStudyTab } from './components/CaseStudyTab';
import { QuizResultSummary, QuizTab } from './components/QuizTab';

type TabId = 'cours' | 'simulateur' | 'exercices' | 'cas' | 'evaluation';

interface SavedProgress {
  completedSeries: string[];
  caseValidated: boolean;
  quizHistory: QuizResultSummary[];
}

const STORAGE_KEY = 'gestion_lineaire_mcv_progress_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  completedSeries: [],
  caseValidated: false,
  quizHistory: [],
};

function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      completedSeries: Array.isArray(parsed.completedSeries) ? parsed.completedSeries : [],
      caseValidated: Boolean(parsed.caseValidated),
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

const TABS: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'cours', label: 'Présentation et cours', icon: BookOpen },
  { id: 'simulateur', label: 'Simulateur interactif', icon: SlidersHorizontal },
  { id: 'exercices', label: 'Exercices d’entraînement', icon: Calculator },
  { id: 'cas', label: 'Étude de cas guidée', icon: FileText },
  { id: 'evaluation', label: 'Évaluation des compétences', icon: Award },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('cours');
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [progress]);

  const bestScore20 =
    progress.quizHistory.length > 0
      ? Math.max(...progress.quizHistory.map((h) => h.score20))
      : null;

  const handleSeriesCompleted = (seriesId: string) => {
    setProgress((prev) =>
      prev.completedSeries.includes(seriesId)
        ? prev
        : { ...prev, completedSeries: [...prev.completedSeries, seriesId] }
    );
  };

  const handleCaseValidated = () => {
    setProgress((prev) => (prev.caseValidated ? prev : { ...prev, caseValidated: true }));
  };

  const handleFinishQuiz = (result: QuizResultSummary) => {
    setProgress((prev) => ({
      ...prev,
      quizHistory: [result, ...prev.quizHistory].slice(0, 15),
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Hero Banner matching teacher's Bac Pro MCV suite */}
      <header className="hero-banner-bg text-white no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-11 text-center">
          <div className="inline-block px-4 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold tracking-wider text-indigo-50 mb-4">
            WORKSPACE PÉDAGOGIQUE - BAC PRO MCV - OPTION A
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
            La gestion du linéaire : Rendement et rentabilité
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-indigo-100 max-w-2xl mx-auto leading-relaxed">
            Maîtrisez les calculs de rendement et de rentabilité d’un rayon et entraînez-vous avec des simulations interactives.
          </p>
        </div>
      </header>

      {/* Primary Navigation Tab Bar */}
      <nav
        className="bg-white border-b border-slate-200 sticky top-0 z-20 no-print"
        aria-label="Modules de l’application"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 overflow-x-auto py-2.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        {activeTab === 'cours' && <CourseTab />}

        {activeTab === 'simulateur' && <SimulatorTab />}

        {activeTab === 'exercices' && (
          <ExercisesTab
            completedSeries={progress.completedSeries}
            onSeriesCompleted={handleSeriesCompleted}
          />
        )}

        {activeTab === 'cas' && <CaseStudyTab onCaseValidated={handleCaseValidated} />}

        {activeTab === 'evaluation' && (
          <QuizTab
            bestScore20={bestScore20}
            history={progress.quizHistory}
            onFinishQuiz={handleFinishQuiz}
          />
        )}
      </main>

      {/* Global Footer */}
      <footer className="border-t border-slate-200 bg-white no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center space-y-1.5">
          <p className="text-xs sm:text-sm font-bold text-slate-900">
            Réalisé par F. AIGON – Enseignant Éco-Gestion pour les sections de Commerce &amp; de Vente en formation professionnelle
          </p>
          <p className="text-xs text-slate-600">
            Cette application permet aux élèves de s&apos;entraîner à déterminer la rentabilité et le rendement du linéaire et en comprendre l&apos;intérêt.
          </p>
        </div>
      </footer>
    </div>
  );
}
