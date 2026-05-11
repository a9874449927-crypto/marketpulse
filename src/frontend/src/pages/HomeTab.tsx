import { Bell, Minus, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { toast } from "sonner";
import type { NewsArticle } from "../backend";
import {
  useGetAllNewsArticles,
  useGetLastUpdatedTime,
  useRefreshNews,
} from "../hooks/useQueries";

interface HomeTabProps {
  onStartBriefing: (articles: NewsArticle[]) => void;
  onOpenSettings: () => void;
  onSaveArticle: (article: NewsArticle) => void;
}

const globalSnapshot = [
  { name: "Dow Jones", value: "+0.5%", trend: "up" },
  { name: "S&P 500", value: "+0.3%", trend: "up" },
  { name: "Oil Prices", value: "+1.2%", trend: "up" },
  { name: "Gold", value: "-0.2%", trend: "down" },
];

const categories = ["Equity", "Economy", "Global", "Crypto"];

const FALLBACK_HEADLINES = [
  {
    title:
      "RBI keeps repo rate unchanged at 6.5% for fifth consecutive meeting",
    sentiment: "Neutral",
  },
  {
    title: "Sensex surges 600 points as FII inflows return to Indian markets",
    sentiment: "Bullish",
  },
  {
    title: "US Fed signals potential rate cut in Q2; Asian markets rally",
    sentiment: "Bullish",
  },
  {
    title: "Oil prices edge higher amid Middle East supply concerns",
    sentiment: "Bearish",
  },
];

function getGreeting(): { greeting: string; date: string } {
  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const date = now.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
  });
  return { greeting, date };
}

function getMarketCountdown(): string {
  const now = new Date();
  const open = new Date(now);
  open.setHours(9, 15, 0, 0);
  if (now >= open) {
    const close = new Date(now);
    close.setHours(15, 30, 0, 0);
    if (now < close) return "Market Open";
    return "Market Closed";
  }
  const diff = open.getTime() - now.getTime();
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  if (hours > 0) return `Market Opens in ${hours}h ${minutes}m`;
  return `Market Opens in ${minutes}m`;
}

const SentimentDot = ({ sentiment }: { sentiment: string }) => {
  const color =
    sentiment === "Bullish"
      ? "bg-market-green"
      : sentiment === "Bearish"
        ? "bg-market-red"
        : "bg-market-yellow";
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${color} flex-shrink-0`}
    />
  );
};

export default function HomeTab({
  onStartBriefing,
  onOpenSettings,
  onSaveArticle,
}: HomeTabProps) {
  const { greeting, date } = useMemo(getGreeting, []);
  const marketStatus = useMemo(getMarketCountdown, []);
  const { data: articles = [] } = useGetAllNewsArticles();
  const { data: lastUpdatedNs = BigInt(0) } = useGetLastUpdatedTime();
  const refreshNews = useRefreshNews();

  const topHeadlines = articles.slice(0, 4);

  const lastUpdatedLabel = useMemo(() => {
    if (!lastUpdatedNs || lastUpdatedNs === BigInt(0)) return null;
    const ms = Number(lastUpdatedNs / BigInt(1_000_000));
    return new Date(ms).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, [lastUpdatedNs]);

  function handleRefresh() {
    refreshNews.mutate(undefined, {
      onSuccess: () => toast.success("News refreshed"),
    });
  }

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
        <button
          type="button"
          data-ocid="home.settings.button"
          onClick={onOpenSettings}
          className="w-9 h-9 rounded-full bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        >
          <Bell size={18} />
        </button>
      </header>

      {/* Greeting section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-5 pb-5"
      >
        <h1 className="text-2xl font-bold text-foreground">
          {greeting}, Arpan,
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {date} &nbsp;·&nbsp; {marketStatus}
        </p>

        <motion.button
          type="button"
          data-ocid="home.primary_button"
          whileTap={{ scale: 0.97 }}
          onClick={() => onStartBriefing(articles.length > 0 ? articles : [])}
          className="mt-5 w-full bg-primary text-white font-semibold py-4 rounded-2xl text-base tracking-wide shadow-glow hover:opacity-90 transition-opacity"
        >
          ▶ &nbsp; Start Briefing
        </motion.button>
      </motion.section>

      {/* Top Headlines */}
      <section className="px-5 pb-4">
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">
            Top Headlines
          </h2>
          <button
            type="button"
            data-ocid="home.secondary_button"
            onClick={handleRefresh}
            disabled={refreshNews.isPending}
            className="text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
            title="Refresh news"
          >
            <RefreshCw
              size={14}
              className={refreshNews.isPending ? "animate-spin" : ""}
            />
          </button>
        </div>
        {lastUpdatedLabel && (
          <p className="text-xs text-muted-foreground mb-3">
            Updated: {lastUpdatedLabel}
          </p>
        )}
        {!lastUpdatedLabel && (
          <p className="text-xs text-muted-foreground mb-3">Updating...</p>
        )}
        <div className="space-y-3">
          {topHeadlines.length > 0
            ? topHeadlines.map((article, i) => (
                <motion.div
                  key={String(article.id)}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07 }}
                  className="flex items-start gap-3 bg-card rounded-xl p-3"
                  data-ocid={`home.item.${i + 1}`}
                >
                  <SentimentDot sentiment={article.sentiment} />
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-sm font-medium leading-snug line-clamp-2">
                      {article.title}
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      {article.source}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSaveArticle(article)}
                    className="text-muted-foreground hover:text-primary transition-colors text-xs"
                  >
                    Save
                  </button>
                </motion.div>
              ))
            : FALLBACK_HEADLINES.map((item, i) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 bg-card rounded-xl p-3"
                  data-ocid={`home.item.${i + 1}`}
                >
                  <SentimentDot sentiment={item.sentiment} />
                  <p className="text-foreground text-sm font-medium leading-snug">
                    {item.title}
                  </p>
                </div>
              ))}
        </div>
      </section>

      {/* Global Snapshot */}
      <section className="px-5 pb-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">
          Global Snapshot
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {globalSnapshot.map((item) => (
            <div
              key={item.name}
              className="bg-card rounded-xl p-3 flex items-center justify-between"
            >
              <div>
                <p className="text-xs text-muted-foreground">{item.name}</p>
                <p
                  className={`text-sm font-bold mt-0.5 ${
                    item.trend === "up"
                      ? "text-market-green"
                      : "text-market-red"
                  }`}
                >
                  {item.value}
                </p>
              </div>
              {item.trend === "up" ? (
                <TrendingUp size={18} className="text-market-green" />
              ) : item.trend === "down" ? (
                <TrendingDown size={18} className="text-market-red" />
              ) : (
                <Minus size={18} className="text-muted-foreground" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Category tabs */}
      <section className="px-5 pb-6">
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat, i) => (
            <button
              type="button"
              key={cat}
              data-ocid={`home.tab.${i + 1}`}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                i === 0
                  ? "bg-primary text-white"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
