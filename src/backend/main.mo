import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Timer "mo:core/Timer";

actor {
  type NewsArticle = {
    id : Nat;
    title : Text;
    category : Text;
    summary : Text;
    sentiment : Text;
    timestamp : Int;
    source : Text;
  };

  module NewsArticle {
    public func compare(a1 : NewsArticle, a2 : NewsArticle) : Order.Order {
      Nat.compare(a1.id, a2.id);
    };
  };

  type BriefingSchedule = {
    startHour : Nat;
    startMinute : Nat;
    duration : Nat;
    autoStop : Bool;
  };

  type UserPreferences = {
    userId : Principal;
    name : Text;
    voiceType : Text;
    playbackSpeed : Float;
    preferredLanguage : Text;
    briefingSchedule : BriefingSchedule;
  };

  // --- State ---
  let newsArticles = Map.empty<Nat, NewsArticle>();
  let userPreferences = Map.empty<Principal, UserPreferences>();
  var nextNewsId = 1;
  var lastUpdated : Int = 0;
  var currentBatch : Nat = 0;

  // 24 hours in nanoseconds
  let ONE_DAY_NS : Int = 86_400_000_000_000;

  // --- News batches (3 daily sets) ---
  let batch0 : [NewsArticle] = [
    { id = 0; title = "Sensex Surges 500 Points as Banking Stocks Rally"; category = "Stocks"; summary = "Indian stock market sees bullish trend with Sensex rising significantly."; sentiment = "Bullish"; timestamp = 0; source = "Economic Times" },
    { id = 0; title = "RBI Maintains Repo Rate Despite Inflationary Pressures"; category = "Economy"; summary = "Central bank keeps interest rates unchanged to support economic growth."; sentiment = "Neutral"; timestamp = 0; source = "Mint" },
    { id = 0; title = "Tech Stocks Lead Gains on Nasdaq"; category = "Stocks"; summary = "Technology sector drives upward momentum in US markets."; sentiment = "Bullish"; timestamp = 0; source = "Reuters" },
    { id = 0; title = "Gold Prices Rise as Investors Seek Safe Haven"; category = "Economy"; summary = "Gold prices climb amid market volatility and economic uncertainty."; sentiment = "Bullish"; timestamp = 0; source = "Business Standard" },
    { id = 0; title = "European Markets React to ECB Policy Changes"; category = "Global"; summary = "European stocks fluctuate following central bank announcements."; sentiment = "Neutral"; timestamp = 0; source = "CNBC" },
    { id = 0; title = "Oil Prices Surge on OPEC+ Supply Cut Decision"; category = "Economy"; summary = "Crude oil markets jump after OPEC+ announces deeper production cuts."; sentiment = "Bullish"; timestamp = 0; source = "Bloomberg" },
  ];

  let batch1 : [NewsArticle] = [
    { id = 0; title = "Nifty 50 Hits New All-Time High on Strong FII Inflows"; category = "Stocks"; summary = "Foreign institutional investors drive Indian markets to record levels."; sentiment = "Bullish"; timestamp = 0; source = "Economic Times" },
    { id = 0; title = "US Fed Signals Rate Cut in Next Meeting"; category = "Global"; summary = "Federal Reserve hints at easing monetary policy amid cooling inflation."; sentiment = "Bullish"; timestamp = 0; source = "Reuters" },
    { id = 0; title = "IT Sector Faces Headwinds as Deal Wins Slow"; category = "Stocks"; summary = "Indian IT companies report slower growth in new contract signings."; sentiment = "Bearish"; timestamp = 0; source = "Mint" },
    { id = 0; title = "Rupee Strengthens Against Dollar on Positive Trade Data"; category = "Economy"; summary = "Indian currency gains on improved export figures and FII activity."; sentiment = "Bullish"; timestamp = 0; source = "Business Standard" },
    { id = 0; title = "China Markets Rebound After Government Stimulus Package"; category = "Global"; summary = "Beijing announces fresh economic support measures boosting Asian stocks."; sentiment = "Bullish"; timestamp = 0; source = "Bloomberg" },
    { id = 0; title = "Auto Sector Rally Continues on EV Policy Tailwinds"; category = "Stocks"; summary = "Electric vehicle subsidies boost sentiment across automotive stocks."; sentiment = "Bullish"; timestamp = 0; source = "CNBC" },
  ];

  let batch2 : [NewsArticle] = [
    { id = 0; title = "Markets Fall as US Recession Fears Return"; category = "Global"; summary = "Weak US jobs data reignites concerns of an economic slowdown."; sentiment = "Bearish"; timestamp = 0; source = "Reuters" },
    { id = 0; title = "Inflation Data Surprises on Upside, Rate Cut Hopes Dim"; category = "Economy"; summary = "Higher-than-expected CPI print reduces chances of near-term rate relief."; sentiment = "Bearish"; timestamp = 0; source = "Bloomberg" },
    { id = 0; title = "Pharma Stocks Gain as FDA Approvals Accelerate"; category = "Stocks"; summary = "Indian pharmaceutical companies benefit from faster US drug approvals."; sentiment = "Bullish"; timestamp = 0; source = "Economic Times" },
    { id = 0; title = "Crude Oil Drops 3% on Rising US Inventory Levels"; category = "Economy"; summary = "Oil prices fall after US stockpile data shows unexpected build."; sentiment = "Bearish"; timestamp = 0; source = "CNBC" },
    { id = 0; title = "Crypto Markets Volatile Amid Regulatory Uncertainty"; category = "Global"; summary = "Bitcoin and Ethereum swing sharply on mixed policy signals from regulators."; sentiment = "Neutral"; timestamp = 0; source = "Mint" },
    { id = 0; title = "Infrastructure Spending Bill Boosts Cement and Steel Stocks"; category = "Stocks"; summary = "Government capex push lifts construction-related equities sharply."; sentiment = "Bullish"; timestamp = 0; source = "Business Standard" },
  ];

  let allBatches : [[NewsArticle]] = [batch0, batch1, batch2];

  // --- Remove articles older than 24 hours ---
  func cleanupOldArticles() {
    let now = Time.now();
    let keys = newsArticles.keys().toArray();
    for (k in keys.vals()) {
      switch (newsArticles.get(k)) {
        case (?article) {
          if (now - article.timestamp > ONE_DAY_NS) {
            ignore newsArticles.remove(k);
          };
        };
        case null {};
      };
    };
  };

  // --- Internal refresh ---
  func loadBatch(batchIdx : Nat) {
    // Clear existing articles
    let keys = newsArticles.keys().toArray();
    for (k in keys.vals()) {
      ignore newsArticles.remove(k);
    };
    nextNewsId := 1;
    let now = Time.now();
    let batch = allBatches[batchIdx % 3];
    for (template in batch.vals()) {
      let article : NewsArticle = {
        template with
        id = nextNewsId;
        timestamp = now;
      };
      newsArticles.add(nextNewsId, article);
      nextNewsId += 1;
    };
    lastUpdated := now;
  };

  // --- Timer: replace batch every 24 hours ---
  let _dailyTimer = Timer.recurringTimer<system>(#seconds(86_400), func() : async () {
    currentBatch := (currentBatch + 1) % 3;
    loadBatch(currentBatch);
  });

  // --- Timer: purge articles older than 24 hours every hour ---
  let _cleanupTimer = Timer.recurringTimer<system>(#seconds(3_600), func() : async () {
    cleanupOldArticles();
  });

  // Load initial batch on deploy
  do {
    loadBatch(0);
  };

  // --- Public API ---
  public func addSampleArticles() : async () {
    loadBatch(currentBatch);
  };

  public func refreshNews() : async () {
    currentBatch := (currentBatch + 1) % 3;
    loadBatch(currentBatch);
  };

  public query func getLastUpdatedTime() : async Int {
    lastUpdated;
  };

  public shared ({ caller }) func addNewsArticle(article : NewsArticle) : async Nat {
    let newArticle : NewsArticle = {
      article with
      id = nextNewsId;
      timestamp = Time.now();
    };
    newsArticles.add(nextNewsId, newArticle);
    nextNewsId += 1;
    newArticle.id;
  };

  public query func getAllNewsArticles() : async [NewsArticle] {
    newsArticles.values().toArray().sort();
  };

  public shared ({ caller }) func updateUserPreferences(prefs : UserPreferences) : async () {
    let newPrefs : UserPreferences = { prefs with userId = caller };
    userPreferences.add(caller, newPrefs);
  };

  public query ({ caller }) func getUserPreferences() : async ?UserPreferences {
    userPreferences.get(caller);
  };
};
