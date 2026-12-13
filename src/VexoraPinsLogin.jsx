import React, { useState, useEffect, useMemo, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search,
  Heart,
  Bookmark,
  LogOut,
  RotateCcw,
  X,
  ExternalLink,
  AlertCircle,
  Loader2,
  Check,
} from "lucide-react";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").trim();
const SUPABASE_ANON_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || "").trim();

let supabase = null;
let supabaseInitError = "";

try {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        flowType: "pkce",
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    });
  }
} catch (err) {
  supabaseInitError = err?.message || "Erro ao inicializar o cliente Supabase.";
  console.error("Supabase init error:", err);
}

const PINS_DATA = [
  { id: 1, title: "Editorial Shadow", category: "Moda", author: "Elena Vance", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80" },
  { id: 2, title: "Urban Streetwear", category: "Moda", author: "Kai Studio", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80" },
  { id: 3, title: "Runway Silhouette", category: "Moda", author: "Noir Atelier", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&auto=format&fit=crop&q=80" },
  { id: 4, title: "Neon Pulse 2099", category: "Cyber", author: "Vex Lab", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&auto=format&fit=crop&q=80" },
  { id: 5, title: "Liquid Obsidian", category: "Arte", author: "Kuro Render", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80" },
  { id: 6, title: "Minimal Villa", category: "Arquitetura", author: "Studio Nord", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80" },
  { id: 7, title: "Midnight GT", category: "Carros", author: "Apex Shots", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80" },
  { id: 8, title: "Analog Waves", category: "Tech", author: "Soundcraft", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80" },
  { id: 9, title: "Crimson Horizon", category: "Arte", author: "Aura Visuals", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80" },
  { id: 10, title: "Misty Valley", category: "Natureza", author: "Liam Frost", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80" },
  { id: 11, title: "Alpine Night", category: "Natureza", author: "Mila Sol", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=600&auto=format&fit=crop&q=80" },
  { id: 12, title: "Chromatic Dust", category: "Arte", author: "Prism Co.", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80" },
  { id: 13, title: "Red Runner Drop", category: "Moda", author: "Kicks Vault", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80" },
  { id: 14, title: "Chrono Minimal", category: "Tech", author: "Horology", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80" },
  { id: 15, title: "Matte Acoustics", category: "Tech", author: "Mono Gear", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80" },
  { id: 16, title: "35mm Classic", category: "Tech", author: "Lens Archive", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80" },
  { id: 17, title: "Ridge Silhouette", category: "Natureza", author: "Owen Peak", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&auto=format&fit=crop&q=80" },
  { id: 18, title: "Velvet Portrait", category: "Moda", author: "Sora Lens", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80" },
  { id: 19, title: "Downtown Lookbook", category: "Moda", author: "Ryu Studio", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80" },
  { id: 20, title: "Scarlet Frame", category: "Moda", author: "Vogue Noir", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop&q=80" },
  { id: 21, title: "Studio Contrast", category: "Moda", author: "Dante Frame", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80" },
  { id: 22, title: "Stage Beams", category: "Cyber", author: "Pulse Live", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80" },
  { id: 23, title: "Afterhours Deck", category: "Cyber", author: "Nightshift", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&auto=format&fit=crop&q=80" },
  { id: 24, title: "Arena Lights", category: "Cyber", author: "Echo Stage", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&auto=format&fit=crop&q=80" },
  { id: 25, title: "Soft Chiaroscuro", category: "Moda", author: "Clara Voss", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80" },
  { id: 26, title: "Nordic Living", category: "Arquitetura", author: "Form Space", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1504198458649-3128b932f49e?w=600&auto=format&fit=crop&q=80" },
  { id: 27, title: "Quiet Geometry", category: "Arquitetura", author: "Arch Line", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&auto=format&fit=crop&q=80" },
  { id: 28, title: "Obsidian Tower", category: "Arquitetura", author: "Skyline Lab", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80" },
  { id: 29, title: "Brutalist Lines", category: "Arquitetura", author: "Concrete Co.", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?w=600&auto=format&fit=crop&q=80" },
  { id: 30, title: "Glass Pavilion", category: "Arquitetura", author: "Kengo Form", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=600&auto=format&fit=crop&q=80" },
  { id: 31, title: "Dark Coupe", category: "Carros", author: "Track Day", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&auto=format&fit=crop&q=80" },
  { id: 32, title: "Street Exotic", category: "Carros", author: "Rev Visual", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80" },
  { id: 33, title: "Rosso Corsa", category: "Carros", author: "Modena Lens", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&auto=format&fit=crop&q=80" },
  { id: 34, title: "Carbon Aero", category: "Carros", author: "Velocity", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&auto=format&fit=crop&q=80" },
  { id: 35, title: "Night Rider", category: "Carros", author: "Moto Noir", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&auto=format&fit=crop&q=80" },
  { id: 36, title: "Retro Synth", category: "Tech", author: "Cyber Desk", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80" },
  { id: 37, title: "Silicon Macro", category: "Tech", author: "Core Dev", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop&q=80" },
  { id: 38, title: "Data Stream", category: "Cyber", author: "Zero One", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80" },
  { id: 39, title: "Dark Setup", category: "Tech", author: "Desk Culture", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&auto=format&fit=crop&q=80" },
  { id: 40, title: "Terminal Glow", category: "Tech", author: "Dev Hz", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80" },
  { id: 41, title: "Baroque Still Life", category: "Arte", author: "Gallery IX", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=600&auto=format&fit=crop&q=80" },
  { id: 42, title: "Crimson Canvas", category: "Arte", author: "Studio Red", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1549490349-8643362247b5?w=600&auto=format&fit=crop&q=80" },
  { id: 43, title: "Abstract Fluid", category: "Arte", author: "Ink Lab", aspect: "aspect-[1/1]", url: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=600&auto=format&fit=crop&q=80" },
  { id: 44, title: "Dawn Horizon", category: "Natureza", author: "Aero Drift", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?w=600&auto=format&fit=crop&q=80" },
  { id: 45, title: "Basalt Coast", category: "Natureza", author: "North Wild", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1519125323398-675f0ddb6308?w=600&auto=format&fit=crop&q=80" },
  { id: 46, title: "Golden Pine", category: "Natureza", author: "Terra Lens", aspect: "aspect-[2/3]", url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&auto=format&fit=crop&q=80" },
  { id: 47, title: "Mirror Lake", category: "Natureza", author: "Nordic Trail", aspect: "aspect-[3/4]", url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=600&auto=format&fit=crop&q=80" },
  { id: 48, title: "Metropolis Dusk", category: "Arquitetura", author: "Urban Eye", aspect: "aspect-[4/5]", url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&auto=format&fit=crop&q=80" },
];

const CATEGORIES = ["Todos", "Moda", "Arquitetura", "Carros", "Cyber", "Tech", "Arte", "Natureza"];

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Erro inesperado ao renderizar a página.",
    };
  }

  componentDidCatch(error) {
    console.error("Vexora Pins runtime error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#111] border border-[#E60023]/40 p-6 space-y-3">
            <h2 className="text-lg font-bold text-[#ff4d67]">Erro no Vexora Pins</h2>
            <p className="text-sm text-neutral-300 break-words">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-[#E60023] text-white text-sm font-semibold cursor-pointer"
            >
              Recarregar
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function VexoraLogo({ size = 40 }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#E60023] to-[#8B0015] shadow-[0_0_28px_rgba(230,0,35,0.45)] ring-1 ring-white/15 shrink-0"
    >
      <svg
        width={size * 0.56}
        height={size * 0.56}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4.5 5.5L12 19.5L19.5 5.5H15.4L12 12.6L8.6 5.5H4.5Z"
          fill="#FFFFFF"
        />
        <circle cx="12" cy="5.5" r="2" fill="#FFFFFF" fillOpacity="0.9" />
      </svg>
    </div>
  );
}

function DiscordIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function MasonryBackground() {
  const columns = useMemo(() => {
    const cols = [[], [], [], [], [], []];
    PINS_DATA.forEach((pin, index) => {
      cols[index % 6].push(pin);
    });
    return cols;
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none select-none bg-[#080808]">
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 px-3 sm:px-4 h-full opacity-55">
        {columns.map((col, colIndex) => {
          const isEven = colIndex % 2 === 0;
          const visibilityClass =
            colIndex === 3
              ? "hidden sm:flex"
              : colIndex >= 4
              ? "hidden lg:flex"
              : "flex";

          return (
            <div key={colIndex} className={`${visibilityClass} flex-col overflow-hidden`}>
              <div
                className={`flex flex-col gap-3 sm:gap-4 ${
                  isEven ? "vexora-scroll-up" : "vexora-scroll-down"
                }`}
                style={{ animationDuration: `${42 + colIndex * 6}s` }}
              >
                {[...col, ...col].map((pin, idx) => (
                  <div
                    key={`${pin.id}-${idx}`}
                    className={`relative w-full ${pin.aspect} rounded-2xl overflow-hidden bg-neutral-900 border border-white/[0.06] shrink-0`}
                  >
                    <img
                      src={pin.url}
                      alt={pin.title}
                      loading="lazy"
                      className="w-full h-full object-cover brightness-90"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-[#080808]/90 via-[#080808]/55 to-[#080808]/95" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(230,0,35,0.14)_0%,rgba(8,8,8,0.88)_65%,#080808_100%)]" />
    </div>
  );
}

function CinematicIntro({ onComplete }) {
  const [stage, setStage] = useState("enter");
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const t1 = setTimeout(() => setStage("hold"), 100);
    const t2 = setTimeout(() => setStage("exit"), 2600);
    const t3 = setTimeout(() => onCompleteRef.current?.(), 3300);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#080808] transition-opacity duration-700 ${
        stage === "exit" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="absolute w-[460px] h-[460px] rounded-full bg-[#E60023]/15 blur-[130px] pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10 px-6">
        <div
          className={`flex items-center gap-4 transition-all duration-1000 ease-out ${
            stage === "enter"
              ? "opacity-0 -translate-x-8"
              : "opacity-100 translate-x-0"
          }`}
        >
          <VexoraLogo size={54} />
          <div className="flex flex-col">
            <span className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Vexora <span className="text-[#E60023]">Pins</span>
            </span>
            <span className="text-[11px] uppercase tracking-[0.28em] text-neutral-400">
              Visual Archive
            </span>
          </div>
        </div>

        <div
          className={`hidden sm:block w-px bg-gradient-to-b from-transparent via-[#E60023]/70 to-transparent transition-all duration-1000 delay-200 ${
            stage === "enter" ? "h-0 opacity-0" : "h-16 opacity-100"
          }`}
        />
        <div
          className={`sm:hidden h-px bg-gradient-to-r from-transparent via-[#E60023]/70 to-transparent transition-all duration-1000 delay-200 ${
            stage === "enter" ? "w-0 opacity-0" : "w-28 opacity-100"
          }`}
        />

        <div
          className={`flex flex-col items-center sm:items-start transition-all duration-1000 delay-300 ease-out ${
            stage === "enter"
              ? "opacity-0 translate-x-8"
              : "opacity-100 translate-x-0"
          }`}
        >
          <span className="text-3xl sm:text-4xl font-light tracking-[0.18em] uppercase text-white/95">
            Welcome
          </span>
          <span className="text-xs tracking-[0.25em] uppercase text-neutral-500 mt-1">
            Curated Inspiration
          </span>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-40 h-[2px] bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-[#8B0015] via-[#E60023] to-[#ff4d67] vexora-intro-bar" />
      </div>
    </div>
  );
}

function AuthenticatedFeed({ session, onSignOut }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [savedIds, setSavedIds] = useState([]);
  const [likedIds, setLikedIds] = useState([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);

  const user = session?.user;
  const meta = user?.user_metadata || {};
  const displayName =
    meta.full_name ||
    meta.name ||
    meta.custom_claims?.global_name ||
    user?.email ||
    "Membro Vexora";
  const avatarUrl = meta.avatar_url || meta.picture || "";

  const filteredPins = useMemo(() => {
    return PINS_DATA.filter((pin) => {
      if (onlySaved && !savedIds.includes(pin.id)) return false;
      if (category !== "Todos" && pin.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          pin.title.toLowerCase().includes(q) ||
          pin.category.toLowerCase().includes(q) ||
          pin.author.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [search, category, onlySaved, savedIds]);

  const toggleSave = (id, e) => {
    e?.stopPropagation();
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleLike = (id, e) => {
    e?.stopPropagation();
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080808]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <VexoraLogo size={34} />
            <span className="font-bold tracking-tight text-lg hidden sm:inline">
              Vexora <span className="text-[#E60023]">Pins</span>
            </span>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar pins, estilos ou criadores..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#E60023]/70 transition"
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => setOnlySaved((v) => !v)}
              className={`h-9 px-3.5 rounded-full text-xs font-medium flex items-center gap-1.5 border transition cursor-pointer ${
                onlySaved
                  ? "bg-[#E60023] border-[#E60023] text-white"
                  : "bg-white/[0.05] border-white/[0.08] text-neutral-300 hover:bg-white/[0.1]"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Salvos</span>
              {savedIds.length > 0 && <span>({savedIds.length})</span>}
            </button>

            <div className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08]">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#E60023] flex items-center justify-center text-xs font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-xs font-medium text-neutral-200 max-w-[100px] truncate hidden md:inline">
                {displayName}
              </span>
            </div>

            <button
              onClick={onSignOut}
              title="Sair"
              className="h-9 w-9 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-neutral-400 hover:text-white hover:border-[#E60023]/60 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                category === cat
                  ? "bg-[#E60023] text-white shadow-[0_0_16px_rgba(230,0,35,0.4)]"
                  : "bg-white/[0.05] text-neutral-400 hover:text-white hover:bg-white/[0.1]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {filteredPins.length === 0 ? (
          <div className="py-24 text-center text-neutral-500">
            <p className="text-sm">Nenhum pin encontrado com esse filtro.</p>
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            {filteredPins.map((pin) => {
              const isSaved = savedIds.includes(pin.id);
              const isLiked = likedIds.includes(pin.id);
              return (
                <div
                  key={pin.id}
                  onClick={() => setSelectedPin(pin)}
                  className="break-inside-avoid group relative rounded-2xl overflow-hidden bg-neutral-900 border border-white/[0.07] cursor-pointer"
                >
                  <img
                    src={pin.url}
                    alt={pin.title}
                    loading="lazy"
                    className="w-full h-auto object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-between p-3">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={(e) => toggleLike(pin.id, e)}
                        className={`h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center transition cursor-pointer ${
                          isLiked
                            ? "bg-[#E60023] text-white"
                            : "bg-black/60 text-white hover:bg-black/80"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
                      </button>
                      <button
                        onClick={(e) => toggleSave(pin.id, e)}
                        className={`h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1 transition cursor-pointer ${
                          isSaved
                            ? "bg-white text-black"
                            : "bg-[#E60023] text-white hover:bg-[#c8001e]"
                        }`}
                      >
                        {isSaved ? <Check className="w-3.5 h-3.5" /> : null}
                        {isSaved ? "Salvo" : "Salvar"}
                      </button>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-white leading-tight">
                        {pin.title}
                      </p>
                      <p className="text-[11px] text-neutral-300 mt-0.5">
                        {pin.author} • {pin.category}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-neutral-600 border-t border-white/[0.05]">
        Vexora Pins • <span className="text-neutral-400 font-medium">Developer Hz</span>
      </footer>

      {selectedPin && (
        <div
          onClick={() => setSelectedPin(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-[#101010] border border-white/10 rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            <button
              onClick={() => setSelectedPin(null)}
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-[#E60023] transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              <img
                src={selectedPin.url.replace("w=600", "w=1200")}
                alt={selectedPin.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-6">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#E60023]/15 text-[#ff4d67] border border-[#E60023]/30">
                  {selectedPin.category}
                </span>
                <h3 className="text-2xl font-bold text-white mt-3">
                  {selectedPin.title}
                </h3>
                <p className="text-sm text-neutral-400 mt-1">
                  Curadoria por <span className="text-neutral-200">{selectedPin.author}</span>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={(e) => toggleSave(selectedPin.id, e)}
                  className={`flex-1 h-11 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                    savedIds.includes(selectedPin.id)
                      ? "bg-white text-black"
                      : "bg-[#E60023] text-white hover:bg-[#c8001e]"
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  {savedIds.includes(selectedPin.id) ? "Salvo na coleção" : "Salvar Pin"}
                </button>
                <a
                  href={selectedPin.url.replace("w=600", "w=1600")}
                  target="_blank"
                  rel="noreferrer"
                  className="h-11 w-11 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-neutral-300 hover:text-white transition"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function VexoraPinsApp() {
  const [showIntro, setShowIntro] = useState(true);
  const [introKey, setIntroKey] = useState(0);
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(supabaseInitError);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oauthError =
      params.get("error_description") ||
      params.get("error") ||
      hashParams.get("error_description") ||
      hashParams.get("error");

    if (oauthError) {
      setErrorMsg(`Falha na autenticação: ${decodeURIComponent(oauthError)}`);
      setShowIntro(false);
    }

    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          setErrorMsg(error.message);
        } else if (data?.session) {
          setSession(data.session);
          setShowIntro(false);
        }
      })
      .catch((err) => {
        setErrorMsg(err?.message || "Erro ao verificar sessão.");
      })
      .finally(() => {
        setCheckingSession(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setShowIntro(false);
        setErrorMsg("");
        if (window.location.search.includes("code=")) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleDiscordLogin = async () => {
    setErrorMsg("");
    if (!supabase) {
      setErrorMsg(
        supabaseInitError ||
          "Variáveis VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não configuradas na Vercel."
      );
      return;
    }

    try {
      setAuthLoading(true);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "discord",
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setErrorMsg(`Falha ao iniciar login: ${error.message}`);
        setAuthLoading(false);
      }
    } catch (err) {
      setErrorMsg(err?.message || "Erro inesperado ao conectar com o Discord.");
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
  };

  const handleReplayIntro = () => {
    setIntroKey((k) => k + 1);
    setShowIntro(true);
  };

  if (session) {
    return <AuthenticatedFeed session={session} onSignOut={handleSignOut} />;
  }

  return (
    <div className="relative min-h-screen w-full bg-[#080808] text-white overflow-hidden flex flex-col justify-between">
      <style>{`
        @keyframes vexoraScrollUp {
          0% { transform: translateY(0%); }
          100% { transform: translateY(-50%); }
        }
        @keyframes vexoraScrollDown {
          0% { transform: translateY(-50%); }
          100% { transform: translateY(0%); }
        }
        @keyframes vexoraIntroBar {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        .vexora-scroll-up {
          animation-name: vexoraScrollUp;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .vexora-scroll-down {
          animation-name: vexoraScrollDown;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .vexora-intro-bar {
          animation: vexoraIntroBar 2.6s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      <MasonryBackground />

      {showIntro && (
        <CinematicIntro key={introKey} onComplete={() => setShowIntro(false)} />
      )}

      <header className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <VexoraLogo size={36} />
          <span className="text-lg font-bold tracking-tight">
            Vexora <span className="text-[#E60023]">Pins</span>
          </span>
        </div>

        <button
          onClick={handleReplayIntro}
          className="h-9 px-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] backdrop-blur-md text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-1.5 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay Intro
        </button>
      </header>

      <main className="relative z-20 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[410px] rounded-[28px] bg-[#0D0D0D]/80 backdrop-blur-2xl border border-white/[0.1] shadow-[0_30px_90px_rgba(0,0,0,0.85)] p-7 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <VexoraLogo size={52} />

            <h1 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Entre no Vexora Pins
            </h1>
            <p className="mt-2 text-sm text-neutral-400 leading-relaxed max-w-[300px]">
              Descubra referências visuais exclusivas, salve coleções e explore o feed em alta definição.
            </p>
          </div>

          {errorMsg && (
            <div className="mt-6 p-3.5 rounded-2xl bg-[#E60023]/12 border border-[#E60023]/35 text-xs text-[#ff8fa0] flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-[#E60023] shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-7 space-y-3">
            <button
              onClick={handleDiscordLogin}
              disabled={authLoading || checkingSession}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#E60023] to-[#8B0015] hover:brightness-110 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2.5 shadow-[0_12px_32px_rgba(230,0,35,0.35)] border border-white/15 transition cursor-pointer"
            >
              {authLoading || checkingSession ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {checkingSession ? "Verificando sessão..." : "Conectando ao Discord..."}
                </>
              ) : (
                <>
                  <DiscordIcon className="w-5 h-5" />
                  Continuar com Discord
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-neutral-500 pt-1">
              Autenticação segura via Discord OAuth2 &amp; Supabase
            </p>
          </div>
        </div>
      </main>

      <footer className="relative z-20 pb-6 px-4 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/50 border border-white/[0.07] backdrop-blur-md text-[11px] tracking-wider uppercase text-neutral-400">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E60023]" />
          Developer Hz
        </span>
      </footer>
    </div>
  );
}

export default function VexoraPinsLogin() {
  return (
    <ErrorBoundary>
      <VexoraPinsApp />
    </ErrorBoundary>
  );
}
