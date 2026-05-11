import {
  ChevronDown,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  StopCircle,
} from "lucide-react";
import { motion } from "motion/react";
import type { TTSHook } from "../hooks/useTTS";

interface NowPlayingOverlayProps {
  tts: TTSHook;
  onClose: () => void;
}

export default function NowPlayingOverlay({
  tts,
  onClose,
}: NowPlayingOverlayProps) {
  const { state, pause, resume, stop, next, prev, setSpeed } = tts;
  const currentArticle = state.queue[state.currentIndex];
  const upNext = state.queue.slice(
    state.currentIndex + 1,
    state.currentIndex + 4,
  );

  const handleStop = () => {
    stop();
    onClose();
  };

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className="absolute inset-0 bg-background z-50 flex flex-col"
    >
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-12 pb-4">
        <button
          type="button"
          data-ocid="nowplaying.close_button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-card flex items-center justify-center text-muted-foreground"
        >
          <ChevronDown size={20} />
        </button>
        <span className="text-foreground text-sm font-semibold">
          Now Playing: Morning Briefing
        </span>
        <div className="w-9 h-9" />
      </header>

      <div className="flex-1 flex flex-col px-5 overflow-y-auto">
        {/* Currently playing */}
        <motion.div
          key={state.currentIndex}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl p-5 mb-6"
          data-ocid="nowplaying.card"
        >
          <div className="flex items-start gap-2 mb-3">
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 animate-pulse-glow ${
                state.isPlaying ? "bg-market-green" : "bg-muted-foreground"
              }`}
            />
            <p className="text-foreground font-semibold leading-snug">
              {currentArticle?.title ?? "Loading..."}
            </p>
          </div>
          {currentArticle && (
            <p className="text-muted-foreground text-sm leading-relaxed">
              {currentArticle.summary}
            </p>
          )}
        </motion.div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="relative h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-primary rounded-full"
              style={{ width: `${state.progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-muted-foreground">
              {state.currentIndex + 1} / {state.queue.length}
            </span>
            <span className="text-xs text-muted-foreground">
              {Math.round(state.progress)}%
            </span>
          </div>
        </div>

        {/* Playback controls */}
        <div className="flex items-center justify-center gap-5 mb-6">
          <button
            type="button"
            data-ocid="nowplaying.secondary_button"
            onClick={prev}
            className="w-14 h-14 rounded-2xl bg-card flex items-center justify-center text-foreground hover:bg-accent transition-colors"
          >
            <SkipBack size={22} />
          </button>

          <button
            type="button"
            data-ocid="nowplaying.primary_button"
            onClick={state.isPlaying ? pause : resume}
            className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-glow hover:opacity-90 transition-opacity"
          >
            {state.isPlaying ? <Pause size={26} /> : <Play size={26} />}
          </button>

          <button
            type="button"
            data-ocid="nowplaying.secondary_button"
            onClick={next}
            className="w-14 h-14 rounded-2xl bg-card flex items-center justify-center text-foreground hover:bg-accent transition-colors"
          >
            <SkipForward size={22} />
          </button>
        </div>

        {/* Speed controls */}
        <div className="flex gap-3 justify-center mb-6">
          {[1.0, 1.5, 2.0].map((s) => (
            <button
              type="button"
              key={s}
              data-ocid="nowplaying.toggle"
              onClick={() => setSpeed(s)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                state.speed === s
                  ? "bg-primary text-white"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Up Next */}
        {upNext.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
              Up Next
            </h3>
            <div className="space-y-2">
              {upNext.map((article, i) => (
                <div
                  key={String(article.id)}
                  data-ocid={`nowplaying.item.${i + 1}`}
                  className="flex items-start gap-3 bg-card rounded-xl p-3"
                >
                  <span className="text-muted-foreground text-xs font-bold w-4">
                    {i + 1}.
                  </span>
                  <p className="text-muted-foreground text-sm leading-snug">
                    {article.title}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stop briefing */}
        <button
          type="button"
          data-ocid="nowplaying.delete_button"
          onClick={handleStop}
          className="w-full flex items-center justify-center gap-2 bg-market-red/20 text-market-red py-4 rounded-2xl font-semibold mb-6 hover:bg-market-red/30 transition-colors"
        >
          <StopCircle size={18} />
          Stop Briefing
        </button>
      </div>
    </motion.div>
  );
}
