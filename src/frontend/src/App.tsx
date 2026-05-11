import { Toaster } from "@/components/ui/sonner";
import { Bookmark, Clock, Compass, Home, Settings } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { NewsArticle } from "./backend";
import { useTTS } from "./hooks/useTTS";
import ExploreTab from "./pages/ExploreTab";
import HomeTab from "./pages/HomeTab";
import NowPlayingOverlay from "./pages/NowPlayingOverlay";
import SavedTab from "./pages/SavedTab";
import SettingsSheet from "./pages/SettingsSheet";
import TimerTab from "./pages/TimerTab";

type Tab = "home" | "explore" | "timer" | "saved";

const TAB_ITEMS = [
  { id: "home" as const, icon: Home, label: "Home" },
  { id: "explore" as const, icon: Compass, label: "Explore" },
  { id: "timer" as const, icon: Clock, label: "Timer" },
  { id: "saved" as const, icon: Bookmark, label: "Saved" },
  { id: "settings" as const, icon: Settings, label: "Settings" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [savedArticles, setSavedArticles] = useState<NewsArticle[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const tts = useTTS();

  const isActive = tts.state.isPlaying || tts.state.isPaused;

  const handleSaveArticle = (article: NewsArticle) => {
    setSavedArticles((prev) => {
      if (prev.find((a) => a.id === article.id)) return prev;
      return [...prev, article];
    });
  };

  const handleDeleteSaved = (id: bigint) => {
    setSavedArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const handleStartBriefing = (articles: NewsArticle[]) => {
    if (articles.length === 0) return;
    tts.play(articles);
    setShowNowPlaying(true);
  };

  return (
    <div className="relative w-screen h-dvh bg-background flex flex-col overflow-hidden">
      {/* Scrollable tab content */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ paddingBottom: isActive ? "6.5rem" : "4.5rem" }}
      >
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <HomeTab
                onStartBriefing={handleStartBriefing}
                onOpenSettings={() => setSettingsOpen(true)}
                onSaveArticle={handleSaveArticle}
              />
            </motion.div>
          )}
          {activeTab === "explore" && (
            <motion.div
              key="explore"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <ExploreTab
                onPlayAll={handleStartBriefing}
                onSaveArticle={handleSaveArticle}
              />
            </motion.div>
          )}
          {activeTab === "timer" && (
            <motion.div
              key="timer"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <TimerTab />
            </motion.div>
          )}
          {activeTab === "saved" && (
            <motion.div
              key="saved"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <SavedTab
                articles={savedArticles}
                onDelete={handleDeleteSaved}
                onRead={(article) => {
                  tts.play([article]);
                  setShowNowPlaying(true);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mini now-playing bar */}
      <AnimatePresence>
        {isActive && !showNowPlaying && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 24, stiffness: 280 }}
            className="absolute bottom-16 left-0 right-0 mx-2 bg-primary rounded-xl px-4 py-3 flex items-center gap-3 cursor-pointer z-30 shadow-glow"
            onClick={() => setShowNowPlaying(true)}
          >
            <div className="w-2 h-2 rounded-full bg-white animate-pulse flex-shrink-0" />
            <p className="text-white text-sm font-medium truncate flex-1">
              {tts.state.queue[tts.state.currentIndex]?.title ?? "Playing..."}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                tts.state.isPlaying ? tts.pause() : tts.resume();
              }}
              className="text-white/80 hover:text-white transition-colors"
            >
              {tts.state.isPlaying ? "⏸" : "▶"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom tab bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border flex z-40">
        {TAB_ITEMS.map(({ id, icon: Icon, label }) => {
          const isTabActive = id !== "settings" && activeTab === id;
          return (
            <button
              type="button"
              key={id}
              data-ocid={`nav.${id}.link`}
              onClick={() => {
                if (id === "settings") {
                  setSettingsOpen(true);
                } else {
                  setActiveTab(id);
                }
              }}
              className={`flex-1 flex flex-col items-center py-3 gap-0.5 transition-colors ${
                isTabActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Now Playing overlay */}
      <AnimatePresence>
        {showNowPlaying && (
          <NowPlayingOverlay
            tts={tts}
            onClose={() => setShowNowPlaying(false)}
          />
        )}
      </AnimatePresence>

      {/* Settings sheet */}
      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      <Toaster
        toastOptions={{
          style: {
            background: "oklch(0.22 0.06 236)",
            color: "oklch(0.97 0.01 236)",
            border: "1px solid oklch(0.28 0.05 236)",
          },
        }}
      />
    </div>
  );
}
