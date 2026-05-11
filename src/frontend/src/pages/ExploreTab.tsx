import { Input } from "@/components/ui/input";
import { Search, Volume2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { NewsArticle } from "../backend";
import {
  useAddSampleArticles,
  useGetAllNewsArticles,
} from "../hooks/useQueries";

const CATEGORIES = ["All", "India", "Global", "Economy", "Stocks"];

const CHART_CONFIGS = [
  { positive: true, id: "chart-a" },
  { positive: false, id: "chart-b" },
  { positive: true, id: "chart-c" },
  { positive: true, id: "chart-d" },
  { positive: false, id: "chart-e" },
];

const SentimentBadge = ({ sentiment }: { sentiment: string }) => {
  const styles =
    sentiment === "Bullish"
      ? "bg-market-green/20 text-market-green"
      : sentiment === "Bearish"
        ? "bg-market-red/20 text-market-red"
        : "bg-muted text-muted-foreground";
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${styles}`}
    >
      {sentiment}
    </span>
  );
};

const CHART_BARS = [30, 50, 40, 70, 55, 80, 65, 90, 75, 85];

const MiniChart = ({
  positive,
  chartId,
}: { positive: boolean; chartId: string }) => (
  <svg
    width="80"
    height="28"
    viewBox="0 0 80 28"
    aria-label={positive ? "Bullish chart" : "Bearish chart"}
  >
    <title>{positive ? "Bullish trend" : "Bearish trend"}</title>
    {CHART_BARS.map((h, i) => (
      <rect
        key={`${chartId}-${h}`}
        x={i * 9}
        y={28 - h * 0.28}
        width="5"
        height={h * 0.28}
        rx="1"
        fill={
          positive
            ? `oklch(0.62 0.17 142 / ${0.4 + i * 0.06})`
            : `oklch(0.55 0.22 25 / ${0.4 + i * 0.06})`
        }
      />
    ))}
  </svg>
);

interface ExploreTabProps {
  onPlayAll: (articles: NewsArticle[]) => void;
  onSaveArticle: (article: NewsArticle) => void;
}

export default function ExploreTab({
  onPlayAll,
  onSaveArticle,
}: ExploreTabProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { data: articles = [], isLoading } = useGetAllNewsArticles();
  const { mutate: addSamples } = useAddSampleArticles();

  useEffect(() => {
    if (!isLoading && articles.length === 0) {
      addSamples();
    }
  }, [isLoading, articles.length, addSamples]);

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const matchesCategory =
        activeCategory === "All" || a.category === activeCategory;
      const matchesSearch =
        search === "" ||
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        a.source.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [articles, activeCategory, search]);

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-12 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <span className="text-foreground font-semibold text-lg tracking-tight">
            arketPulse
          </span>
        </div>
        <div className="w-9 h-9" />
      </header>

      {/* Search */}
      <div className="px-5 pb-3">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            data-ocid="explore.search_input"
            placeholder="Search news..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card border-border text-foreground placeholder:text-muted-foreground rounded-xl"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="px-5 pb-4">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat, i) => (
            <button
              type="button"
              key={cat}
              data-ocid={`explore.tab.${i + 1}`}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-primary text-white"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Mini chart area */}
      <div className="px-5 pb-3 flex gap-2 items-end overflow-x-auto no-scrollbar">
        {CHART_CONFIGS.map((cfg) => (
          <div key={cfg.id} className="bg-card rounded-lg p-2 flex-shrink-0">
            <MiniChart positive={cfg.positive} chartId={cfg.id} />
          </div>
        ))}
      </div>

      {/* News list */}
      <div className="px-5 flex-1">
        {isLoading ? (
          <div data-ocid="explore.loading_state" className="space-y-3">
            {["sk1", "sk2", "sk3", "sk4"].map((id) => (
              <div
                key={id}
                className="bg-card rounded-xl p-4 h-20 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            data-ocid="explore.empty_state"
            className="text-center py-12 text-muted-foreground"
          >
            No articles found
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {filtered.map((article, i) => (
                <motion.div
                  key={String(article.id)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ delay: Math.min(i * 0.04, 0.2) }}
                  data-ocid={`explore.item.${i + 1}`}
                  className="bg-card rounded-xl p-4"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <SentimentBadge sentiment={article.sentiment} />
                    <span className="text-xs text-muted-foreground">
                      {article.source}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-market-green flex-shrink-0 mt-1" />
                    <p className="text-foreground text-sm font-medium leading-snug flex-1">
                      {article.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSaveArticle(article)}
                      className="text-muted-foreground hover:text-primary transition-colors text-xs ml-1"
                    >
                      Save
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>

      {/* Quick Listen */}
      <div className="px-5 py-4">
        <button
          type="button"
          data-ocid="explore.primary_button"
          onClick={() => onPlayAll(filtered)}
          className="flex items-center gap-2 text-primary text-sm font-medium hover:underline"
        >
          <Volume2 size={16} />
          Quick Listen: Play All
        </button>
      </div>
    </div>
  );
}
