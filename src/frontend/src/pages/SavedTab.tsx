import { BookOpen, Trash2, Volume2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { NewsArticle } from "../backend";

interface SavedTabProps {
  articles: NewsArticle[];
  onDelete: (id: bigint) => void;
  onRead: (article: NewsArticle) => void;
}

export default function SavedTab({
  articles,
  onDelete,
  onRead,
}: SavedTabProps) {
  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-12 pb-6">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <span className="text-foreground font-semibold text-lg tracking-tight">
            arketPulse
          </span>
        </div>
        <Volume2 size={20} className="text-muted-foreground" />
      </header>

      <div className="px-5">
        <h1 className="text-xl font-bold text-foreground mb-4">Saved News</h1>

        {articles.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="saved.empty_state"
            className="flex flex-col items-center justify-center py-16 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-card flex items-center justify-center mb-4">
              <BookOpen size={28} className="text-muted-foreground" />
            </div>
            <p className="text-foreground font-medium">No saved articles yet</p>
            <p className="text-muted-foreground text-sm mt-1">
              Save articles from Home or Explore to read later
            </p>
          </motion.div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {articles.map((article, i) => (
                <motion.div
                  key={String(article.id)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12, height: 0 }}
                  transition={{ delay: i * 0.05 }}
                  data-ocid={`saved.item.${i + 1}`}
                  className="bg-card rounded-xl p-4"
                >
                  <div className="flex items-start gap-2 mb-3">
                    <span className="w-2 h-2 rounded-full bg-market-green flex-shrink-0 mt-1.5" />
                    <p className="text-foreground text-sm font-medium leading-snug flex-1">
                      {article.title}
                    </p>
                  </div>
                  <p className="text-muted-foreground text-xs mb-3">
                    {article.source}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      data-ocid={`saved.secondary_button.${i + 1}`}
                      onClick={() => onRead(article)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-surface rounded-lg text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <Volume2 size={12} />
                      Read
                    </button>
                    <button
                      type="button"
                      data-ocid={`saved.delete_button.${i + 1}`}
                      onClick={() => onDelete(article.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-destructive/20 rounded-lg text-xs font-medium text-market-red hover:bg-destructive/30 transition-colors"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
