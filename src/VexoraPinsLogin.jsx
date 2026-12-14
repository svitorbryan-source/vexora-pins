import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Search,
  Plus,
  Heart,
  Bookmark,
  X,
  Compass,
  FolderHeart,
  User,
  Sparkles,
  MessageCircle,
  Send,
  Trash2,
  ExternalLink,
  Check,
  TrendingUp,
  Clock,
  Shuffle,
  SlidersHorizontal,
  Bell,
  Settings,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Upload,
  LogOut,
  Keyboard,
  LayoutGrid,
  Eye,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

// ==========================================
// SUPABASE CLIENT (ENV + FALLBACK SEGURO)
// ==========================================
const envUrl = import.meta.env?.VITE_SUPABASE_URL;
const envAnon = import.meta.env?.VITE_SUPABASE_ANON_KEY;
const PIXABAY_API_KEY = (import.meta.env?.VITE_PIXABAY_API_KEY || "").trim();

const supabaseUrl =
  envUrl && envUrl.startsWith("http")
    ? envUrl
    : "https://wcfvafhbbvxykthpxfup.supabase.co";
const supabaseAnonKey =
  envAnon && envAnon.length > 20
    ? envAnon
    : "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndjZnZhZmhiYnZ4eWt0aHB4ZnVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwNTMxODQsImV4cCI6MjA4MjYyOTE4NH0.zB-6W-q49l6xW8lJ93f1S41uN7B0g3K8A7S1F7Z3K4Q";

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

const STORAGE_KEY_STATE = "vexora_pins_state_v3_prod";
const STORAGE_KEY_INTRO_SEEN = "vexora_intro_seen_v3";
const SUPABASE_BUCKET = "pins";

const CATEGORIES = [
  "Tudo",
  "Arquitetura",
  "Minimalismo",
  "Cyberpunk",
  "Natureza",
  "Moda",
  "Interiores",
  "Arte",
  "Fotografia",
  "Comunidade",
];

const COLOR_FILTERS = [
  { id: "all", label: "Todas", hex: null },
  { id: "crimson", label: "Carmesim", hex: "#E60023" },
  { id: "obsidian", label: "Obsidiana", hex: "#141416" },
  { id: "ivory", label: "Marfim", hex: "#F4F1EA" },
  { id: "cobalt", label: "Cobalto", hex: "#2563EB" },
  { id: "emerald", label: "Esmeralda", hex: "#10B981" },
  { id: "amber", label: "Âmbar", hex: "#F59E0B" },
];

const CATEGORY_QUERIES = {
  Tudo: "aesthetic photography architecture minimalist neon nature",
  Arquitetura: "modern architecture brutalist building",
  Minimalismo: "minimalist aesthetic clean design",
  Cyberpunk: "cyberpunk neon night city",
  Natureza: "misty forest mountain landscape",
  Moda: "fashion editorial street style",
  Interiores: "modern interior design aesthetic",
  Arte: "abstract art digital painting",
  Fotografia: "cinematic photography portrait light",
};

const ASPECT_CLASSES = [
  "aspect-[3/4]",
  "aspect-[2/3]",
  "aspect-[4/5]",
  "aspect-square",
];

const CURATED_BASE_PINS = [
  {
    id: "curated-1",
    title: "Silêncio em Concreto & Luz",
    category: "Arquitetura",
    aspect: "aspect-[3/4]",
    color: "#F4F1EA",
    colorTag: "ivory",
    likes: 412,
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80",
    author: "Studio Vex",
    authorHandle: "@studiovex",
    description: "Estudo de geometria brutalista com incidência solar lateral no fim da tarde.",
    tags: ["arquitetura", "concreto", "luz", "minimal"],
    trendingScore: 98,
    createdAt: 1734000100000,
    source: "curated",
  },
  {
    id: "curated-2",
    title: "Neon Shinjuku Midnight",
    category: "Cyberpunk",
    aspect: "aspect-[2/3]",
    color: "#E60023",
    colorTag: "crimson",
    likes: 890,
    image:
      "https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=900&q=80",
    author: "Kenji Sato",
    authorHandle: "@kenjisato",
    description: "Reflexos úmidos e tipografia luminosa sob chuva fina em Tóquio.",
    tags: ["cyberpunk", "tokyo", "neon", "noite"],
    trendingScore: 99,
    createdAt: 1734000200000,
    source: "curated",
  },
  {
    id: "curated-3",
    title: "Névoa na Serra Escura",
    category: "Natureza",
    aspect: "aspect-[3/4]",
    color: "#141416",
    colorTag: "obsidian",
    likes: 534,
    image:
      "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=900&q=80",
    author: "Clara Mendes",
    authorHandle: "@claramendes",
    description: "Pinheiros densos envoltos em névoa fria ao amanhecer.",
    tags: ["natureza", "floresta", "nevoa", "atmosfera"],
    trendingScore: 92,
    createdAt: 1734000300000,
    source: "curated",
  },
  {
    id: "curated-4",
    title: "Sala Esculpida em Sombra",
    category: "Interiores",
    aspect: "aspect-[4/5]",
    color: "#141416",
    colorTag: "obsidian",
    likes: 621,
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
    author: "Nadia Alencar",
    authorHandle: "@nadiaalencar",
    description: "Ambiente residencial com linhas limpas, madeira escura e iluminação indireta.",
    tags: ["interiores", "design", "casa", "sombra"],
    trendingScore: 95,
    createdAt: 1734000400000,
    source: "curated",
  },
  {
    id: "curated-5",
    title: "Editorial Carmesim & Movimento",
    category: "Moda",
    aspect: "aspect-[2/3]",
    color: "#E60023",
    colorTag: "crimson",
    likes: 745,
    image:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80",
    author: "Lucca Ferraz",
    authorHandle: "@luccaferraz",
    description: "Alfaiataria contemporânea com contraste forte e pose editorial.",
    tags: ["moda", "editorial", "estilo", "vermelho"],
    trendingScore: 96,
    createdAt: 1734000500000,
    source: "curated",
  },
  {
    id: "curated-6",
    title: "Vazio Branco & Escultura",
    category: "Minimalismo",
    aspect: "aspect-square",
    color: "#F4F1EA",
    colorTag: "ivory",
    likes: 318,
    image:
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=900&q=80",
    author: "Helena Costa",
    authorHandle: "@helenacosta",
    description: "Composição limpa focada em espaço negativo e textura suave.",
    tags: ["minimalismo", "branco", "clean", "arte"],
    trendingScore: 87,
    createdAt: 1734000600000,
    source: "curated",
  },
];

function classifyColorTag(hex) {
  if (!hex) return "obsidian";
  const clean = hex.replace("#", "").toLowerCase();
  if (clean.length !== 6) return "obsidian";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 75) return "obsidian";
  if (min > 205 && max - min < 35) return "ivory";
  if (r > 180 && g < 95 && b < 110) return "crimson";
  if (b > r + 35 && b > g + 20) return "cobalt";
  if (g > r + 25 && g > b + 15) return "emerald";
  if (r > 180 && g > 120 && b < 90) return "amber";
  return "obsidian";
}

function mapPixabayPhoto(hit, index, categoryLabel = "Fotografia") {
  const aspect = ASPECT_CLASSES[index % ASPECT_CLASSES.length];
  const rawTags = typeof hit.tags === "string" ? hit.tags : "";
  const tagList = rawTags
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 4);

  const authorName = hit.user || "Pixabay Creator";
  const cleanHandle =
    "@" +
    authorName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 14) || "@creator";

  const titleBase =
    tagList.length > 0
      ? tagList
          .slice(0, 2)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" • ")
      : `${categoryLabel} #${hit.id}`;

  return {
    id: `px-${hit.id}`,
    title: titleBase,
    category: categoryLabel,
    aspect,
    color: null,
    colorTag: "all",
    likes: Number(hit.likes || 0),
    image: hit.largeImageURL || hit.webformatURL,
    previewImage: hit.largeImageURL || hit.webformatURL,
    imageWidth: Number(hit.imageWidth || 0),
    imageHeight: Number(hit.imageHeight || 0),
    aspectRatio: hit.imageWidth && hit.imageHeight
      ? Number((hit.imageWidth / hit.imageHeight).toFixed(4))
      : 0.75,
    author: authorName,
    authorHandle: cleanHandle,
    authorAvatar: hit.userImageURL || "",
    description:
      tagList.length > 0
        ? `Curadoria ao vivo via Pixabay • Tags: ${tagList.join(", ")}.`
        : "Fotografia real carregada ao vivo pela integração Pixabay.",
    tags: tagList.length > 0 ? tagList : [categoryLabel.toLowerCase(), "pixabay", "hd"],
    trendingScore: 75 + ((Number(hit.views || 1000) % 25)),
    createdAt: Number(hit.created_at || 0),
    source: "pixabay",
    externalUrl: hit.pageURL || "",
  };
}

function mapOpenverseImage(hit, index) {
  const tags = Array.isArray(hit.tags)
    ? hit.tags.map((tag) => typeof tag === "string" ? tag : tag.name).filter(Boolean).slice(0, 5)
    : [];
  const creator = hit.creator || "Criador Openverse";
  const width = Number(hit.width || 0);
  const height = Number(hit.height || 0);
  const imageUrl = hit.url || hit.thumbnail;
  return {
    id: `ov-${hit.id}`,
    title: hit.title || tags.slice(0, 2).join(" • ") || "Fotografia",
    category: "Fotografia",
    aspect: ASPECT_CLASSES[index % ASPECT_CLASSES.length],
    color: null,
    colorTag: "all",
    likes: 0,
    image: imageUrl,
    previewImage: hit.thumbnail || imageUrl,
    imageWidth: width,
    imageHeight: height,
    aspectRatio: width && height ? Number((width / height).toFixed(4)) : 0.75,
    author: creator,
    authorHandle: `@${String(creator).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14)}`,
    authorAvatar: "",
    description: `Imagem do Openverse • Licença: ${hit.license || "consulte a fonte"} • Verifique os termos antes de reutilizar.`,
    tags,
    trendingScore: 65,
    createdAt: hit.indexed_on ? new Date(hit.indexed_on).getTime() : 0,
    source: "openverse",
    externalUrl: hit.foreign_landing_url || hit.detail_url || "",
    license: hit.license || "",
    licenseUrl: hit.license_url || "",
    creatorUrl: hit.creator_url || "",
  };
}

function mapUnsplashPhoto(photo, index) {
  const ratio = photo.width && photo.height ? Number((photo.width / photo.height).toFixed(4)) : 0.75;
  return {
    id: photo.id,
    title: photo.title || "Fotografia",
    category: "Fotografia",
    aspect: ASPECT_CLASSES[index % ASPECT_CLASSES.length],
    color: photo.color || null,
    colorTag: "all",
    likes: 0,
    image: photo.image,
    previewImage: photo.previewImage || photo.image,
    imageWidth: photo.width,
    imageHeight: photo.height,
    aspectRatio: ratio,
    author: photo.author,
    authorHandle: photo.authorHandle,
    authorAvatar: photo.authorAvatar,
    description: photo.description,
    tags: [],
    trendingScore: 70,
    createdAt: photo.createdAt || 0,
    source: "unsplash",
    externalUrl: photo.externalUrl,
    creatorUrl: photo.creatorUrl,
    license: photo.license,
  };
}

function mapSupabasePin(row) {
  return {
    id: String(row.id),
    userId: row.user_id,
    title: row.title || "Pin da Comunidade",
    category: row.category || "Comunidade",
    aspect: row.aspect_ratio || "aspect-[3/4]",
    color: row.dominant_color || "#E60023",
    colorTag: classifyColorTag(row.dominant_color || "#E60023"),
    likes: 1,
    image: row.image_url,
    author: row.author_name || "Criador Vexora",
    authorHandle:
      "@" +
      String(row.author_name || "criador")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 14),
    authorAvatar: row.author_avatar || "",
    description: row.description || "Publicado na comunidade Vexora Pins.",
    tags: Array.isArray(row.tags) && row.tags.length > 0 ? row.tags : ["comunidade", "vexora"],
    trendingScore: 97,
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
    source: "supabase",
  };
}

function VexoraBrandMark({ size = 44, className = "" }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF1E38] via-[#E60023] to-[#7A0012] shadow-[0_10px_30px_rgba(230,0,35,0.45)] border border-white/15 shrink-0 select-none ${className}`}
    >
      <svg
        viewBox="0 0 36 36"
        className="w-[58%] h-[58%] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        fill="none"
      >
        <path
          d="M8.2 9.2L18 27.6L27.8 9.2"
          stroke="currentColor"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="10.2" r="2.5" fill="currentColor" />
      </svg>
    </div>
  );
}

function DiscordGlyph({ className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function VexoraPins() {
  const savedLocal = useMemo(() => loadLocalState(), []);

  // 1. Intro + Tela inicial (preservados)
  const [introDone, setIntroDone] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY_INTRO_SEEN) === "1";
    } catch {
      return false;
    }
  });
  const [introExiting, setIntroExiting] = useState(false);

  // 2. Autenticação & Usuário
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  // 3. Dados ao vivo (Supabase + Pixabay + Curadoria base)
  const [communityPins, setCommunityPins] = useState([]);
  const [pixabayPins, setPixabayPins] = useState([]);
  const [creatorResults, setCreatorResults] = useState([]);
  const [pixabayPage, setPixabayPage] = useState(1);
  const [pixabayLoading, setPixabayLoading] = useState(false);
  const [pixabayError, setPixabayError] = useState("");
  const [pixabayHasMore, setPixabayHasMore] = useState(true);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const [savedIds, setSavedIds] = useState(() => savedLocal?.savedIds || ["curated-2"]);
  const [savedPinSnapshots, setSavedPinSnapshots] = useState(
    () => savedLocal?.savedPinSnapshots || {}
  );
  const [likedIds, setLikedIds] = useState(() => savedLocal?.likedIds || ["curated-1"]);
  const [boards, setBoards] = useState(
    () =>
      savedLocal?.boards || [
        { id: "board-inspo", name: "Inspirações Visuais", pins: ["curated-2"] },
        { id: "board-setup", name: "Estética & Luz", pins: [] },
      ]
  );
  const [commentsByPin, setCommentsByPin] = useState(
    () =>
      savedLocal?.commentsByPin || {
        "curated-2": [
          {
            id: "c-1",
            author: "Clara Mendes",
            text: "A iluminação e o contraste desse enquadramento estão impecáveis.",
            time: "há 12 min",
          },
        ],
      }
  );
  const [notifications, setNotifications] = useState(
    () =>
      savedLocal?.notifications || [
        {
          id: "n-1",
          text: "Bem-vindo à comunidade Vexora Pins.",
          time: "agora",
          unread: true,
        },
      ]
  );

  // 4. Navegação, filtros & UI
  const [activeTab, setActiveTab] = useState("home");
  const [selectedCategory, setSelectedCategory] = useState("Tudo");
  const [selectedColor, setSelectedColor] = useState("all");
  const [sortMode, setSortMode] = useState("for_you");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [searchHistory, setSearchHistory] = useState(
    () => savedLocal?.searchHistory || []
  );
  const [searchFocused, setSearchFocused] = useState(false);
  const [gridDensity, setGridDensity] = useState(() => savedLocal?.gridDensity || "comfortable");
  const [showCaptions, setShowCaptions] = useState(() => savedLocal?.showCaptions ?? true);
  const [reducedMotionPref, setReducedMotionPref] = useState(
    () => savedLocal?.reducedMotionPref ?? false
  );

  // 5. Modais & interações
  const [activePin, setActivePin] = useState(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [heartBurstPinId, setHeartBurstPinId] = useState(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [newBoardName, setNewBoardName] = useState("");
  const [selectedBoardId, setSelectedBoardId] = useState("board-inspo");

  // 6. Formulário de criação (upload real para Supabase Storage)
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Comunidade");
  const [newAspect, setNewAspect] = useState("aspect-[3/4]");
  const [newColor, setNewColor] = useState("#E60023");
  const [newDescription, setNewDescription] = useState("");
  const [newTags, setNewTags] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadPreview, setUploadPreview] = useState("");
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [creatingPin, setCreatingPin] = useState(false);

  // 7. Perfil editável
  const [profileName, setProfileName] = useState(
    () => savedLocal?.profileName || "Criador Vexora"
  );
  const [profileBio, setProfileBio] = useState(
    () =>
      savedLocal?.profileBio ||
      "Curadoria visual, estética sombria com contraste carmesim e direção de arte."
  );

  const searchInputRef = useRef(null);
  const fileInputRef = useRef(null);
  const loadMoreRef = useRef(null);
  const pixabayRequestRef = useRef(0);

  const showToast = useCallback((message, type = "default") => {
    setToast({ id: Date.now() + Math.random(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Intro cinematográfica
  const finishIntro = useCallback(() => {
    setIntroExiting(true);
    try {
      sessionStorage.setItem(STORAGE_KEY_INTRO_SEEN, "1");
    } catch {
      // ignora erro de storage
    }
    setTimeout(() => {
      setIntroDone(true);
      setIntroExiting(false);
    }, 520);
  }, []);

  useEffect(() => {
    if (introDone) return;
    const timer = setTimeout(() => {
      finishIntro();
    }, 2600);
    return () => clearTimeout(timer);
  }, [introDone, finishIntro]);

  // Debounce da busca
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 340);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Carregar dados do Supabase (pins da comunidade + dados do usuário)
  const fetchSupabasePins = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from("pins")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(40);
      if (!error && Array.isArray(data)) {
        setCommunityPins(data.map(mapSupabasePin));
      }
    } catch {
      // mantém estado local se offline
    }
  }, []);

  const syncUserSupabaseData = useCallback(async (userId) => {
    if (!userId) return;
    setSyncingCloud(true);
    try {
      const [savedRes, likesRes, boardsRes, profileRes] = await Promise.all([
        supabase.from("saved_pins").select("*").eq("user_id", userId),
        supabase.from("pin_likes").select("*").eq("user_id", userId),
        supabase.from("boards").select("*").eq("user_id", userId).order("created_at", { ascending: true }),
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      ]);

      if (!savedRes.error && Array.isArray(savedRes.data) && savedRes.data.length > 0) {
        const ids = savedRes.data.map((r) => String(r.pin_id));
        const snaps = {};
        savedRes.data.forEach((r) => {
          if (r.pin_data) snaps[String(r.pin_id)] = r.pin_data;
        });
        setSavedIds(ids);
        setSavedPinSnapshots((prev) => ({ ...prev, ...snaps }));
      }

      if (!likesRes.error && Array.isArray(likesRes.data) && likesRes.data.length > 0) {
        setLikedIds(likesRes.data.map((r) => String(r.pin_id)));
      }

      if (!boardsRes.error && Array.isArray(boardsRes.data) && boardsRes.data.length > 0) {
        setBoards(
          boardsRes.data.map((b) => ({
            id: b.id,
            name: b.name,
            pins: [],
          }))
        );
      }

      if (!profileRes.error && profileRes.data) {
        if (profileRes.data.full_name) setProfileName(profileRes.data.full_name);
        if (profileRes.data.bio) setProfileBio(profileRes.data.bio);
      }
    } catch {
      // mantém fallback local
    } finally {
      setSyncingCloud(false);
    }
  }, []);

  // Sessão Supabase + Auth listener
  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const currentSession = data?.session ?? null;
      setSession(currentSession);
      if (currentSession?.user) {
        const meta = currentSession.user.user_metadata || {};
        const discordName =
          meta.full_name || meta.name || meta.user_name || meta.preferred_username;
        if (discordName) setProfileName(discordName);
        syncUserSupabaseData(currentSession.user.id);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      if (nextSession?.user) {
        const meta = nextSession.user.user_metadata || {};
        const discordName =
          meta.full_name || meta.name || meta.user_name || meta.preferred_username;
        if (discordName) setProfileName(discordName);
        syncUserSupabaseData(nextSession.user.id);
      }
    });

    fetchSupabasePins();

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, [fetchSupabasePins, syncUserSupabaseData]);

  // Busca unificada: Pixabay, Openverse e Unsplash (fotos + criadores).
  const fetchPixabayPage = useCallback(
    async ({ pageToLoad = 1, append = false, customQuery = "", category = "Tudo" }) => {
      const query = customQuery.trim();
      const requestId = append ? pixabayRequestRef.current : ++pixabayRequestRef.current;
      if (!query && !PIXABAY_API_KEY) {
        setPixabayPins([]);
        setCreatorResults([]);
        setPixabayLoading(false);
        setPixabayHasMore(false);
        return;
      }

      setPixabayLoading(true);
      setPixabayError("");

      try {
        const tasks = [];
        if (PIXABAY_API_KEY) {
          const params = new URLSearchParams({
            key: PIXABAY_API_KEY,
            q: query || CATEGORY_QUERIES[category] || CATEGORY_QUERIES.Tudo,
            lang: "pt",
            image_type: "photo",
            min_width: "640",
            min_height: "480",
            order: "popular",
            per_page: "24",
            page: String(pageToLoad),
            safesearch: "true",
          });
          tasks.push(fetch(`https://pixabay.com/api/?${params.toString()}`).then(async (res) => {
            if (!res.ok) throw new Error(`Pixabay HTTP ${res.status}`);
            const data = await res.json();
            if (data?.error) throw new Error(data.error);
            const hits = Array.isArray(data.hits) ? data.hits : [];
            return {
              provider: "pixabay",
              pins: hits.filter((hit) => hit.largeImageURL || hit.webformatURL)
                .map((hit, idx) => mapPixabayPhoto(hit, (pageToLoad - 1) * 24 + idx, "Fotografia")),
              creators: [],
              hasMore: hits.length === 24,
            };
          }));
        }

        if (query) {
          const openverseParams = new URLSearchParams({
            q: query.slice(0, 200),
            page: String(pageToLoad),
            page_size: "20",
            mature: "false",
          });
          tasks.push(fetch(`https://api.openverse.org/v1/images/?${openverseParams.toString()}`).then(async (res) => {
            if (!res.ok) throw new Error(`Openverse HTTP ${res.status}`);
            const data = await res.json();
            const results = Array.isArray(data.results) ? data.results : [];
            return {
              provider: "openverse",
              pins: results.filter((hit) => hit.url || hit.thumbnail)
                .map((hit, idx) => mapOpenverseImage(hit, (pageToLoad - 1) * 20 + idx)),
              creators: [],
              hasMore: pageToLoad < Number(data.page_count || 1),
            };
          }));

          // Unsplash: fotos relevantes e pesquisa de criadores/perfis.
          tasks.push(fetch(`/api/search?q=${encodeURIComponent(query)}&page=${pageToLoad}`).then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || `Unsplash HTTP ${res.status}`);
            const photos = [...(data.photos || []), ...(data.creatorPhotos || [])];
            return {
              provider: "unsplash",
              pins: photos.map((photo, idx) => mapUnsplashPhoto(photo, idx)),
              creators: data.creators || [],
              hasMore: pageToLoad < Number(data.totalPages || 0),
            };
          }));

          // Openverse também procura pelo campo de autor para nomes curtos.
          if (!/\\s/.test(query) && query.length >= 3) {
            const creatorParams = new URLSearchParams({
              creator: query.slice(0, 200),
              page: String(pageToLoad),
              page_size: "20",
              mature: "false",
            });
            tasks.push(fetch(`https://api.openverse.org/v1/images/?${creatorParams.toString()}`).then(async (res) => {
              if (!res.ok) throw new Error(`Openverse creator HTTP ${res.status}`);
              const data = await res.json();
              const results = Array.isArray(data.results) ? data.results : [];
              return {
                provider: "openverse-creator",
                pins: results.filter((hit) => hit.url || hit.thumbnail)
                  .map((hit, idx) => mapOpenverseImage(hit, (pageToLoad - 1) * 20 + idx)),
                creators: [],
                hasMore: pageToLoad < Number(data.page_count || 1),
              };
            }));
          }
        }

        const settled = await Promise.allSettled(tasks);
        if (requestId !== pixabayRequestRef.current) return;
        const successful = settled.filter((item) => item.status === "fulfilled").map((item) => item.value);
        const failures = settled.filter((item) => item.status === "rejected");
        const merged = successful.flatMap((item) => item.pins);
        const unique = Array.from(new Map(merged.map((pin) => [pin.id, pin])).values());
        const creators = Array.from(new Map(successful.flatMap((item) => item.creators || []).map((creator) => [creator.id, creator])).values());

        if (successful.length === 0 && failures.length > 0) {
          throw failures[0].reason || new Error("Todos os provedores falharam.");
        }

        setPixabayPins((prev) => {
          if (!append) return unique;
          const ids = new Set(prev.map((pin) => pin.id));
          return [...prev, ...unique.filter((pin) => !ids.has(pin.id))];
        });
        setCreatorResults(append ? (prev => [...new Map([...prev, ...creators].map((creator) => [creator.id, creator])).values()]) : creators);
        setPixabayPage(pageToLoad);
        setPixabayHasMore(successful.some((item) => item.hasMore) && pageToLoad < 6);
        if (unique.length === 0 && creators.length === 0 && failures.length === settled.length) {
          setPixabayError("Os serviços de busca não responderam. Tente novamente.");
        }
      } catch (error) {
        if (requestId === pixabayRequestRef.current) {
          console.error("Erro ao buscar imagens:", error);
          setPixabayError("Não foi possível consultar os serviços de busca. Tente novamente.");
          setPixabayHasMore(false);
        }
      } finally {
        if (requestId === pixabayRequestRef.current) setPixabayLoading(false);
      }
    },
    []
  );

  // Openverse e Unsplash também funcionam quando a chave Pixabay não está configurada.
  useEffect(() => {
    fetchPixabayPage({
      pageToLoad: 1,
      append: false,
      customQuery: debouncedQuery,
      category: selectedCategory,
    });
  }, [debouncedQuery, selectedCategory, fetchPixabayPage]);

  // Persistência local
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY_STATE,
        JSON.stringify({
          savedIds,
          savedPinSnapshots,
          likedIds,
          boards,
          commentsByPin,
          notifications,
          searchHistory,
          gridDensity,
          showCaptions,
          reducedMotionPref,
          profileName,
          profileBio,
        })
      );
    } catch {
      // ignora erro de quota
    }
  }, [
    savedIds,
    savedPinSnapshots,
    likedIds,
    boards,
    commentsByPin,
    notifications,
    searchHistory,
    gridDensity,
    showCaptions,
    reducedMotionPref,
    profileName,
    profileBio,
  ]);

  // Mescla pins: Comunidade (Supabase) + Pixabay + Curadoria base
  const allPins = useMemo(() => {
    const map = new Map();
    [...communityPins, ...pixabayPins, ...CURATED_BASE_PINS].forEach((pin) => {
      if (!map.has(pin.id)) {
        map.set(pin.id, pin);
      }
    });
    return Array.from(map.values());
  }, [communityPins, pixabayPins]);

  // Observer para scroll infinito (carrega próxima página do Pixabay)
  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el || !pixabayHasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !pixabayLoading) {
          fetchPixabayPage({
            pageToLoad: pixabayPage + 1,
            append: true,
            customQuery: debouncedQuery,
            category: selectedCategory,
          });
        }
      },
      { rootMargin: "420px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [
    pixabayHasMore,
    pixabayLoading,
    pixabayPage,
    debouncedQuery,
    selectedCategory,
    fetchPixabayPage,
  ]);

  // Atalhos de teclado
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!introDone && (e.key === "Escape" || e.key === " ")) {
        e.preventDefault();
        finishIntro();
        return;
      }

      const tag = e.target?.tagName?.toLowerCase();
      const isTyping = tag === "input" || tag === "textarea" || tag === "select";

      if (e.key === "Escape") {
        if (lightboxOpen) setLightboxOpen(false);
        else if (activePin) setActivePin(null);
        else if (createOpen) setCreateOpen(false);
        else if (shortcutsOpen) setShortcutsOpen(false);
        return;
      }

      if (isTyping) return;

      if (e.key === "/") {
        e.preventDefault();
        setActiveTab("home");
        setTimeout(() => searchInputRef.current?.focus(), 40);
      } else if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (e.key.toLowerCase() === "c") {
        e.preventDefault();
        setCreateOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [introDone, finishIntro, lightboxOpen, activePin, createOpen, shortcutsOpen]);

  // Login Discord OAuth2 via Supabase
  const handleDiscordLogin = async () => {
    setAuthLoading(true);
    try {
      const redirectTo =
        typeof window !== "undefined" ? window.location.origin : undefined;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "discord",
        options: redirectTo ? { redirectTo } : undefined,
      });
      if (error) {
        showToast("Não foi possível iniciar o Discord. Tente novamente.");
      }
    } catch {
      showToast("Falha ao conectar com o Discord. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignora
    }
    setSession(null);
    showToast("Sessão encerrada");
  };

  const toggleSavePin = async (pin) => {
    if (!pin) return;
    const isSaved = savedIds.includes(pin.id);
    const userId = session?.user?.id;

    if (isSaved) {
      setSavedIds((prev) => prev.filter((id) => id !== pin.id));
      showToast("Removido dos salvos");
      if (userId) {
        await supabase
          .from("saved_pins")
          .delete()
          .eq("user_id", userId)
          .eq("pin_id", String(pin.id));
      }
    } else {
      setSavedIds((prev) => [pin.id, ...prev]);
      setSavedPinSnapshots((prev) => ({ ...prev, [pin.id]: pin }));
      showToast(`Salvo em "${pin.title}"`);
      if (userId) {
        await supabase.from("saved_pins").upsert(
          {
            user_id: userId,
            pin_id: String(pin.id),
            pin_data: pin,
          },
          { onConflict: "user_id,pin_id" }
        );
      }
    }
  };

  const toggleLikePin = async (pinId, triggerBurst = false) => {
    const alreadyLiked = likedIds.includes(pinId);
    const userId = session?.user?.id;

    if (triggerBurst) {
      setHeartBurstPinId(pinId);
      setTimeout(() => setHeartBurstPinId(null), 650);
    }

    if (alreadyLiked) {
      setLikedIds((prev) => prev.filter((id) => id !== pinId));
      if (userId) {
        await supabase
          .from("pin_likes")
          .delete()
          .eq("user_id", userId)
          .eq("pin_id", String(pinId));
      }
    } else {
      setLikedIds((prev) => [pinId, ...prev]);
      showToast("Curtido");
      if (userId) {
        await supabase.from("pin_likes").upsert(
          {
            user_id: userId,
            pin_id: String(pinId),
          },
          { onConflict: "user_id,pin_id" }
        );
      }
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const clean = searchQuery.trim();
    if (!clean) return;
    setDebouncedQuery(clean);
    setActiveTab("explore");
    setSelectedCategory("Tudo");
    setSelectedColor("all");
    setSearchHistory((prev) => [clean, ...prev.filter((item) => item !== clean)].slice(0, 6));
    setSearchFocused(false);
  };

  const handleFileSelection = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Selecione apenas arquivos de imagem");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast("Imagem deve ter no máximo 10 MB");
      return;
    }
    setUploadedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePin = async (e) => {
    e.preventDefault();
    const finalPreviewUrl = uploadPreview || newImageUrl.trim();
    if (!newTitle.trim() || !finalPreviewUrl) {
      showToast("Preencha o título e envie uma foto ou URL");
      return;
    }

    setCreatingPin(true);
    let publishedUrl = finalPreviewUrl;
    let supabaseRowId = `local-${Date.now()}`;
    const userId = session?.user?.id;
    const avatarUrl = session?.user?.user_metadata?.avatar_url || "";

    const parsedTags = newTags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    try {
      if (uploadedFile && userId) {
        const ext = (uploadedFile.name.split(".").pop() || "jpg").toLowerCase();
        const filePath = `${userId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from(SUPABASE_BUCKET)
          .upload(filePath, uploadedFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (!uploadError) {
          const { data: pubData } = supabase.storage
            .from(SUPABASE_BUCKET)
            .getPublicUrl(filePath);
          if (pubData?.publicUrl) {
            publishedUrl = pubData.publicUrl;
          }
        }
      }

      if (userId) {
        const { data: inserted, error: insertError } = await supabase
          .from("pins")
          .insert({
            user_id: userId,
            title: newTitle.trim(),
            description:
              newDescription.trim() || "Publicado na comunidade Vexora Pins.",
            image_url: publishedUrl,
            category: newCategory,
            aspect_ratio: newAspect,
            dominant_color: newColor,
            tags: parsedTags.length > 0 ? parsedTags : ["comunidade", "vexora"],
            author_name: profileName,
            author_avatar: avatarUrl,
          })
          .select()
          .single();

        if (!insertError && inserted) {
          supabaseRowId = String(inserted.id);
        }
      }
    } catch {
      // mantém publicação imediata no estado
    }

    const createdPin = {
      id: supabaseRowId,
      userId: userId || "local",
      title: newTitle.trim(),
      category: newCategory,
      aspect: newAspect,
      color: newColor,
      colorTag: classifyColorTag(newColor),
      likes: 1,
      image: publishedUrl,
      author: profileName,
      authorHandle:
        "@" +
        profileName
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "")
          .slice(0, 14),
      authorAvatar: avatarUrl,
      description:
        newDescription.trim() || "Publicado na comunidade Vexora Pins.",
      tags: parsedTags.length > 0 ? parsedTags : ["comunidade", "vexora"],
      trendingScore: 100,
      createdAt: Date.now(),
      source: userId ? "supabase" : "local",
    };

    setCommunityPins((prev) => [createdPin, ...prev]);
    setSavedIds((prev) => [createdPin.id, ...prev]);
    setSavedPinSnapshots((prev) => ({ ...prev, [createdPin.id]: createdPin }));
    setNewTitle("");
    setNewDescription("");
    setNewImageUrl("");
    setNewTags("");
    setUploadedFile(null);
    setUploadPreview("");
    setCreateOpen(false);
    setActiveTab("home");
    setCreatingPin(false);
    showToast("Pin publicado no feed");
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!activePin || !newCommentText.trim()) return;
    const text = newCommentText.trim();
    const newComment = {
      id: `c-${Date.now()}`,
      author: profileName,
      text,
      time: "agora",
    };
    setCommentsByPin((prev) => ({
      ...prev,
      [activePin.id]: [newComment, ...(prev[activePin.id] || [])],
    }));
    setNewCommentText("");

    if (session?.user?.id) {
      await supabase.from("pin_comments").insert({
        user_id: session.user.id,
        pin_id: String(activePin.id),
        author_name: profileName,
        author_avatar: session.user.user_metadata?.avatar_url || "",
        content: text,
      });
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    const name = newBoardName.trim();
    if (!name) return;

    let boardId = `board-${Date.now()}`;
    if (session?.user?.id) {
      const { data } = await supabase
        .from("boards")
        .insert({
          user_id: session.user.id,
          name,
          is_private: false,
        })
        .select()
        .single();
      if (data?.id) boardId = data.id;
    }

    setBoards((prev) => [...prev, { id: boardId, name, pins: [] }]);
    setSelectedBoardId(boardId);
    setNewBoardName("");
    showToast(`Pasta "${name}" criada`);
  };

  const addPinToBoard = (boardId, pinId) => {
    setBoards((prev) =>
      prev.map((b) =>
        b.id === boardId && !b.pins.includes(pinId)
          ? { ...b, pins: [pinId, ...b.pins] }
          : b
      )
    );
    showToast("Adicionado à pasta");
  };

  const filteredPins = useMemo(() => {
    const q = debouncedQuery.toLowerCase();
    let list = allPins.filter((pin) => {
      if (activeTab === "saved") {
        return savedIds.includes(pin.id);
      }
      if (selectedCategory !== "Tudo" && pin.category !== selectedCategory) {
        return false;
      }
      if (q && !["pixabay", "openverse", "unsplash"].includes(pin.source)) {
        return false;
      }
      if (!q && selectedColor !== "all" && pin.colorTag !== selectedColor) {
        return false;
      }
      // A busca usa exclusivamente os resultados retornados pela API.
      // Pins curados e da comunidade nunca completam uma pesquisa com conteúdo alheio.
      return true;
    });

    if (sortMode === "trending") {
      list = [...list].sort(
        (a, b) =>
          (b.trendingScore || 0) +
          (likedIds.includes(b.id) ? 10 : 0) -
          ((a.trendingScore || 0) + (likedIds.includes(a.id) ? 10 : 0))
      );
    } else if (sortMode === "recent") {
      list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else if (sortMode === "shuffle") {
      list = [...list].sort((a, b) => {
        const ha = String(a.id).split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        const hb = String(b.id).split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        return ((ha * 31) % 97) - ((hb * 31) % 97);
      });
    }

    return list;
  }, [
    allPins,
    activeTab,
    savedIds,
    selectedCategory,
    selectedColor,
    debouncedQuery,
    sortMode,
    likedIds,
  ]);

  const savedPinsList = useMemo(() => {
    return savedIds
      .map((id) => allPins.find((p) => p.id === id) || savedPinSnapshots[id])
      .filter(Boolean);
  }, [savedIds, allPins, savedPinSnapshots]);

  const activePinIndex = useMemo(() => {
    if (!activePin) return -1;
    return filteredPins.findIndex((p) => p.id === activePin.id);
  }, [activePin, filteredPins]);

  const navigateModalPin = useCallback(
    (dir) => {
      if (filteredPins.length === 0 || activePinIndex === -1) return;
      const nextIdx =
        (activePinIndex + dir + filteredPins.length) % filteredPins.length;
      setActivePin(filteredPins[nextIdx]);
    },
    [filteredPins, activePinIndex]
  );

  const isAuthenticated = Boolean(session?.user);
  const discordMetadata = session?.user?.user_metadata || {};
  const discordAvatarHash = discordMetadata.avatar;
  const discordUserId = discordMetadata.provider_id || discordMetadata.sub;
  const discordAvatarUrl =
    discordMetadata.avatar_url ||
    discordMetadata.picture ||
    (discordAvatarHash && discordUserId
      ? `https://cdn.discordapp.com/avatars/${discordUserId}/${discordAvatarHash}.${String(discordAvatarHash).startsWith("a_") ? "gif" : "png"}?size=128`
      : "");

  const gridColumnsClass =
    gridDensity === "compact"
      ? "columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-2.5 sm:gap-3"
      : gridDensity === "spacious"
      ? "columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-3 sm:gap-5"
      : "columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-2.5 sm:gap-3.5";

  // ==========================================
  // 1. INTRO CINEMATOGRÁFICA (LADO A LADO)
  // ==========================================
  if (!introDone) {
    const introPins = [...CURATED_BASE_PINS, ...CURATED_BASE_PINS, ...CURATED_BASE_PINS];
    return (
      <div className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#08080A] text-white transition-opacity duration-500 ${introExiting ? "opacity-0" : "opacity-100"}`}>
        <div className="pointer-events-none absolute inset-0 flex gap-2 overflow-hidden px-1 opacity-55" aria-hidden="true">
          {[0, 1, 2].map((column) => (
            <div key={column} className="flex h-[140%] min-w-0 flex-1 flex-col gap-2" style={{ transform: column % 2 ? "translateY(-8%)" : "translateY(-2%)", animation: reducedMotionPref ? "none" : `vexoraIntroDrift ${34 + column * 7}s linear infinite ${column === 1 ? "reverse" : "normal"}` }}>
              {introPins.filter((_, index) => index % 3 === column).map((pin, index) => (
                <img key={`${pin.id}-intro-${index}`} src={pin.image} alt="" className="h-[29vh] w-full shrink-0 rounded-xl object-cover sm:rounded-2xl" />
              ))}
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.58),rgba(0,0,0,.78))] backdrop-blur-[2px]" />
        <button type="button" onClick={finishIntro} className="absolute right-5 top-5 z-20 rounded-full px-4 py-2 text-sm text-white/75 transition hover:bg-white/10 hover:text-white">Pular</button>
        <div className="relative z-10 flex flex-col items-center px-6 text-center" style={{ animation: reducedMotionPref ? "none" : "vexoraIntroReveal .9s cubic-bezier(.2,.8,.2,1) both" }}>
          <VexoraBrandMark size={68} />
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">Vexora <span className="text-[#FF2442]">Pins</span></h1>
          <p className="mt-3 text-sm text-white/70 sm:text-base">Encontre. Salve. Inspire-se.</p>
        </div>
        <style>{`
          @keyframes vexoraIntroReveal { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
          @keyframes vexoraIntroDrift { from { translate: 0 0; } to { translate: 0 -29%; } }
          @media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto !important; } }
        `}</style>
      </div>
    );
  }

  // ==========================================
  // 2. TELA INICIAL COM PAINEL CENTRALIZADO
  // ==========================================
  if (!isAuthenticated) {
    const backgroundPins = [...CURATED_BASE_PINS, ...CURATED_BASE_PINS, ...CURATED_BASE_PINS];
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#08080A] px-4 py-8 text-white">
        <div className="pointer-events-none absolute inset-0 flex gap-2 overflow-hidden px-1 opacity-50" aria-hidden="true">
          {[0, 1, 2].map((column) => (
            <div key={column} className="flex h-[140%] min-w-0 flex-1 flex-col gap-2" style={{ animation: reducedMotionPref ? "none" : `vexoraLoginDrift ${38 + column * 6}s linear infinite ${column === 1 ? "reverse" : "normal"}` }}>
              {backgroundPins.filter((_, index) => index % 3 === column).map((pin, index) => (
                <div key={`${pin.id}-login-${index}`} className="h-[30vh] shrink-0 overflow-hidden rounded-xl sm:rounded-2xl">
                  <img src={pin.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/75 to-black/80" />
        </div>
        <section className="relative z-10 w-full max-w-[370px] rounded-[28px] border border-white/10 bg-[#111114]/85 px-7 py-8 text-center shadow-[0_24px_90px_rgba(0,0,0,.55)] backdrop-blur-xl sm:px-9">
          <div className="mb-7 flex flex-col items-center">
            <VexoraBrandMark size={54} />
            <h1 className="mt-4 text-[28px] font-bold tracking-tight">Vexora <span className="text-[#FF2442]">Pins</span></h1>
            <p className="mt-2 text-sm text-white/65">Ideias para salvar e descobrir.</p>
          </div>
          <button type="button" onClick={handleDiscordLogin} disabled={authLoading} className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-[#5865F2] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6875FF] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60">
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <DiscordGlyph className="relative z-10 h-5 w-5" />
            <span className="relative z-10">{authLoading ? "Conectando..." : "Continuar com Discord"}</span>
          </button>
        </section>
        <style>{`@keyframes vexoraLoginDrift { from { translate: 0 0; } to { translate: 0 -29%; } }`}</style>
      </div>
    );
  }

  // 3. APLICAÇÃO PRINCIPAL (FEED + SUPABASE + PIXABAY)
  // ==========================================
  return (
    <div className="min-h-screen bg-[#08080A] text-white flex flex-col">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#08080A]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1680px] items-center justify-between px-4 py-3 md:hidden">
          <button type="button" onClick={() => { setActiveTab("home"); setSelectedCategory("Tudo"); setSearchQuery(""); setDebouncedQuery(""); }} className="flex items-center gap-2.5">
            <VexoraBrandMark size={34} />
            <span className="text-[21px] font-extrabold tracking-tight">Vexora<span className="text-[#FF2442]">.</span></span>
          </button>
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => setCreateOpen(true)} aria-label="Criar pin" className="rounded-full p-1 text-white"><Plus className="h-7 w-7" /></button>
            <button type="button" onClick={() => setActiveTab("notifications")} aria-label="Notificações" className="relative rounded-full p-1 text-white"><Bell className="h-6 w-6" />{notifications.some((n) => n.unread) && <span className="absolute right-0 top-0 h-2 w-2 rounded-full bg-[#E60023]" />}</button>
          </div>
        </div>
        {(activeTab === "home" || activeTab === "explore") && (
          <div className="md:hidden">
            <div className="flex items-center gap-6 overflow-x-auto px-5 pb-2 no-scrollbar">
              {["Tudo", "Fotografia", "Moda", "Natureza", "Arte", "Arquitetura"].map((category) => (
                <button key={category} type="button" onClick={() => { setSelectedCategory(category); setActiveTab("home"); }} className={`relative shrink-0 pb-1.5 text-[15px] font-semibold transition ${selectedCategory === category ? "text-white" : "text-white/65"}`}>
                  {category}
                  {selectedCategory === category && <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-white" />}
                </button>
              ))}
            </div>
            {activeTab === "explore" && (
              <form onSubmit={handleSearchSubmit} className="px-4 pb-3">
                <div className="flex items-center gap-2 rounded-full bg-[#252529] px-4 py-3">
                  <Search className="h-4 w-4 shrink-0 text-white/55" />
                  <input ref={searchInputRef} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Pesquisar ideias" className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/45" />
                  {searchQuery && <button type="button" onClick={() => { setSearchQuery(""); setDebouncedQuery(""); }}><X className="h-4 w-4 text-white/60" /></button>}
                </div>
              </form>
            )}
          </div>
        )}

        <div className="hidden md:flex mx-auto max-w-[1680px] items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              setSelectedCategory("Tudo");
              setSearchQuery("");
            }}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <VexoraBrandMark size={30} />
            <span className="hidden md:inline text-base font-bold tracking-tight">
              Vexora <span className="text-[#FF2442]">Pins</span>
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1">
            {[
              { id: "home", label: "Início", icon: LayoutGrid },
              { id: "explore", label: "Explorar", icon: Compass },
              { id: "boards", label: "Pastas", icon: FolderHeart },
              { id: "saved", label: "Salvos", icon: Bookmark },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#E60023] text-white shadow-[0_4px_16px_rgba(230,0,35,0.45)]"
                      : "text-white/70 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-0 max-w-2xl">
            <div className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-2 focus-within:border-[#E60023]/70 focus-within:bg-white/[0.08] transition">
              <Search className="w-4 h-4 text-white/50 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 160)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar imagens..."
                className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-white/40 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setDebouncedQuery("");
                  }}
                  className="text-white/50 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <kbd className="hidden sm:inline-flex rounded border border-white/15 bg-white/[0.05] px-1.5 py-0.5 text-[10px] text-white/45">
                /
              </kbd>
            </div>

            {searchFocused && searchHistory.length > 0 && !searchQuery.trim() && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-white/12 bg-[#121217]/95 p-3.5 shadow-2xl backdrop-blur-xl z-40">
                {searchHistory.length > 0 && (
                  <div className="mb-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-white/45 mb-2">
                      Buscas recentes
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {searchHistory.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onMouseDown={() => {
                            setSearchQuery(item);
                            setDebouncedQuery(item);
                            setActiveTab("explore");
                            setSearchFocused(false);
                          }}
                          className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-white/80 hover:border-[#E60023] hover:text-white transition"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}
          </form>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="flex items-center gap-1.5 rounded-full bg-[#E60023] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(230,0,35,0.4)] hover:brightness-110 transition"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Criar</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("notifications")}
              className={`relative rounded-full border p-2 transition ${
                activeTab === "notifications"
                  ? "border-[#E60023] bg-[#E60023]/20 text-white"
                  : "border-white/10 bg-white/[0.04] text-white/75 hover:text-white"
              }`}
              title="Notificações"
            >
              <Bell className="w-4 h-4" />
              {notifications.some((n) => n.unread) && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#FF2442]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`hidden sm:flex rounded-full border p-2 transition ${
                activeTab === "settings"
                  ? "border-[#E60023] bg-[#E60023]/20 text-white"
                  : "border-white/10 bg-white/[0.04] text-white/75 hover:text-white"
              }`}
              title="Configurações"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1 transition ${
                activeTab === "profile"
                  ? "border-[#E60023] bg-white/[0.1]"
                  : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
              }`}
            >
              {discordAvatarUrl ? (
                <img
                  src={discordAvatarUrl}
                  alt={profileName}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full border border-white/15 object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#FF1E38] to-[#7A0012] text-xs font-bold">
                  {profileName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden md:inline text-xs font-medium max-w-[110px] truncate">
                {profileName}
              </span>
            </button>
          </div>
        </div>

        {(activeTab === "home" || activeTab === "explore") && (
          <div className="hidden md:block border-t border-white/[0.06] bg-[#08080A]/75">
            <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-2 px-3 sm:px-5 py-1.5 overflow-x-auto no-scrollbar">
              <div className="shrink-0">
                <select
                  aria-label="Categoria"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className="max-w-[132px] rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-[11px] text-white/80 outline-none focus:border-[#E60023]/60"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category} className="bg-[#111116]">
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-0.5">
                  {[
                    { id: "for_you", label: "Para você", icon: Sparkles },
                    { id: "trending", label: "Em alta", icon: TrendingUp },
                    { id: "recent", label: "Recentes", icon: Clock },
                    { id: "shuffle", label: "Shuffle", icon: Shuffle },
                  ].map((s) => {
                    const SIcon = s.icon;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        title={s.label}
                        aria-label={s.label}
                        onClick={() => setSortMode(s.id)}
                        className={`flex items-center justify-center rounded-full p-2 text-[11px] font-medium transition ${
                          sortMode === s.id
                            ? "bg-[#E60023] text-white"
                            : "text-white/65 hover:text-white"
                        }`}
                      >
                        <SIcon className="w-3.5 h-3.5" />
                        <span className="sr-only">{s.label}</span>
                      </button>
                    );
                  })}
                </div>

                {!debouncedQuery && <div className="hidden xl:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-white/50 mr-1" />
                  {COLOR_FILTERS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c.id)}
                      title={c.label}
                      className={`h-4 w-4 rounded-full border transition ${
                        selectedColor === c.id
                          ? "scale-125 border-white ring-2 ring-[#E60023]"
                          : "border-white/25 opacity-75 hover:opacity-100"
                      }`}
                      style={{
                        background:
                          c.hex ||
                          "conic-gradient(#E60023, #2563EB, #10B981, #F59E0B, #E60023)",
                      }}
                    />
                  ))}
                </div>}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1680px] flex-1 px-3 sm:px-5 py-3 pb-24 lg:pb-8">
        {(activeTab === "home" || activeTab === "explore" || activeTab === "saved") && (
          <>
            <div className="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 truncate text-[11px] text-white/50">
                {debouncedQuery ? <>“{debouncedQuery}”</> : activeTab === "saved" ? "Salvos" : ""}
              </div>
              <div className="shrink-0 text-[11px] tabular-nums text-white/40">
                {filteredPins.length}
              </div>

              {(selectedCategory !== "Tudo" ||
                selectedColor !== "all" ||
                debouncedQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("Tudo");
                    setSelectedColor("all");
                    setSearchQuery("");
                    setDebouncedQuery("");
                  }}
                  className="text-[#FF5A70] hover:underline font-medium"
                >
                  Limpar filtros
                </button>
              )}
            </div>

            {debouncedQuery && creatorResults.length > 0 && (
              <section className="mb-5">
                <h2 className="mb-3 text-sm font-semibold text-white/90">Criadores encontrados</h2>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {creatorResults.map((creator) => (
                    <a key={creator.id} href={creator.attributionUrl || creator.profileUrl} target="_blank" rel="noreferrer" className="flex min-w-[190px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition hover:bg-white/[0.08]">
                      {creator.avatar ? <img src={creator.avatar} alt="" className="h-11 w-11 rounded-full object-cover" /> : <div className="h-11 w-11 rounded-full bg-white/10" />}
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">{creator.name}</span>
                        <span className="block truncate text-xs text-white/45">@{creator.username} · {creator.photos} fotos</span>
                      </span>
                      <ExternalLink className="ml-auto h-3.5 w-3.5 shrink-0 text-white/45" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            {filteredPins.length === 0 && pixabayLoading ? (
              <div className="columns-2 gap-3 sm:columns-3 md:columns-4 lg:columns-5">
                {Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className={`mb-3 break-inside-avoid animate-pulse rounded-2xl bg-white/[0.045] ${index % 3 === 0 ? "aspect-[3/4]" : index % 3 === 1 ? "aspect-[4/5]" : "aspect-[2/3]"}`}
                  />
                ))}
              </div>
            ) : filteredPins.length === 0 ? (
              <div className="my-8 rounded-2xl border border-white/[0.08] bg-white/[0.02] px-5 py-10 text-center">
                <p className="text-sm font-medium text-white/85">
                  {pixabayError || (debouncedQuery ? `Nenhuma imagem encontrada para “${debouncedQuery}”` : "Nada por aqui ainda")}
                </p>
                <p className="mt-1 text-xs text-white/40">
                  {debouncedQuery ? "Tente outro termo." : "Os resultados aparecerão aqui."}
                </p>
                {debouncedQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDebouncedQuery("");
                      setSelectedCategory("Tudo");
                      setSelectedColor("all");
                      setActiveTab("home");
                    }}
                    className="mt-4 rounded-full border border-white/15 px-4 py-2 text-[11px] text-white/65 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    Limpar busca
                  </button>
                )}
              </div>
            ) : (
              <div className={gridColumnsClass}>
                {filteredPins.map((pin) => {
                  const isSaved = savedIds.includes(pin.id);
                  const isLiked = likedIds.includes(pin.id);
                  const totalLikes = (pin.likes || 0) + (isLiked ? 1 : 0);

                  return (
                    <article
                      key={pin.id}
                      onDoubleClick={() => toggleLikePin(pin.id, true)}
                      className="group relative mb-3 break-inside-avoid overflow-hidden rounded-xl bg-transparent transition md:mb-4 md:rounded-2xl md:border md:border-white/10 md:bg-[#111116] md:hover:border-white/25"
                    >
                      <div
                        onClick={() => setActivePin(pin)}
                        className="relative w-full overflow-hidden cursor-pointer bg-[#16161D]"
                        style={{ aspectRatio: pin.aspectRatio || (pin.aspect === "aspect-square" ? 1 : pin.aspect === "aspect-[2/3]" ? "2 / 3" : pin.aspect === "aspect-[4/5]" ? "4 / 5" : "3 / 4") }}
                      >
                        <img
                          src={pin.image}
                          alt={pin.title}
                          loading="lazy"
                          decoding="async"
                          onError={(event) => {
                            event.currentTarget.style.visibility = "hidden";
                          }}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

                        {heartBurstPinId === pin.id && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25">
                            <Heart className="w-16 h-16 fill-[#FF1E38] text-[#FF1E38] animate-ping" />
                          </div>
                        )}

                        <div className="absolute top-2.5 left-2.5 right-2.5 hidden items-center justify-between opacity-0 transition-opacity duration-200 sm:flex sm:group-hover:opacity-100">
                          <span className="rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                            {pin.category}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSavePin(pin);
                            }}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                              isSaved
                                ? "bg-white text-[#08080A]"
                                : "bg-[#E60023] text-white hover:brightness-110"
                            }`}
                          >
                            {isSaved ? "Salvo" : "Salvar"}
                          </button>
                        </div>

                        <div className="absolute bottom-2.5 left-2.5 right-2.5 hidden items-center justify-between opacity-0 transition-opacity duration-200 sm:flex sm:group-hover:opacity-100">
                          <span className="truncate text-xs font-medium text-white/95 drop-shadow">
                            {pin.author}
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLikePin(pin.id);
                            }}
                            className="flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs text-white backdrop-blur-md hover:bg-black/85 transition"
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isLiked
                                  ? "fill-[#FF2442] text-[#FF2442]"
                                  : "text-white"
                              }`}
                            />
                            <span>{totalLikes}</span>
                          </button>
                        </div>
                      </div>

                      {showCaptions && (
                        <div className="hidden px-3 py-2.5 items-center justify-between gap-2 md:flex">
                          <button
                            type="button"
                            onClick={() => setActivePin(pin)}
                            className="truncate text-left text-xs font-medium text-white/85 hover:text-white transition"
                          >
                            {pin.title}
                          </button>
                          {pin.color && (
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0 border border-white/20"
                              style={{ backgroundColor: pin.color }}
                            />
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <div ref={loadMoreRef} className="mt-8 flex flex-col items-center justify-center gap-2 py-4">
              {pixabayLoading && (
                <div className="flex items-center gap-2 text-xs text-white/65">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#FF2442]" />
                  <span>Carregando mais fotos do Pixabay...</span>
                </div>
              )}
              {!pixabayLoading && PIXABAY_API_KEY && pixabayHasMore && activeTab !== "saved" && (
                <button
                  type="button"
                  onClick={() =>
                    fetchPixabayPage({
                      pageToLoad: pixabayPage + 1,
                      append: true,
                      customQuery: debouncedQuery,
                      category: selectedCategory,
                    })
                  }
                  className="rounded-full border border-white/15 bg-white/[0.05] px-5 py-2 text-xs font-medium text-white/85 hover:bg-white/[0.1] transition"
                >
                  Carregar mais fotos
                </button>
              )}
            </div>
          </>
        )}

        {activeTab === "boards" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
              <div>
                <h2 className="text-xl font-bold">Minhas Pastas</h2>
                <p className="text-xs text-white/60 mt-0.5">
                  Organize suas referências visuais em pastas temáticas.
                </p>
              </div>
              <form onSubmit={handleCreateBoard} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="Nome da nova pasta..."
                  className="rounded-full border border-white/15 bg-black/40 px-4 py-2 text-xs text-white placeholder-white/40 outline-none focus:border-[#E60023]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#E60023] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 transition"
                >
                  Criar pasta
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {boards.map((board) => (
                <div
                  key={board.id}
                  className="rounded-2xl border border-white/10 bg-[#111116] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{board.name}</h3>
                    <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-white/65">
                      {board.pins.length} pins
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((slot) => {
                      const pid = board.pins[slot];
                      const pObj =
                        allPins.find((item) => item.id === pid) ||
                        savedPinSnapshots[pid];
                      return (
                        <div
                          key={slot}
                          className="aspect-square rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden flex items-center justify-center"
                        >
                          {pObj ? (
                            <img
                              src={pObj.image}
                              alt={pObj.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-[10px] text-white/25">Vazio</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="max-w-3xl mx-auto space-y-6 rounded-3xl border border-white/10 bg-[#111116] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {discordAvatarUrl ? (
                  <img
                    src={discordAvatarUrl}
                    alt={profileName}
                    referrerPolicy="no-referrer"
                    className="h-16 w-16 rounded-2xl border border-white/10 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF1E38] to-[#7A0012] text-2xl font-bold">
                    {profileName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold">{profileName}</h2>
                  <p className="text-xs text-white/55">
                    {session?.user?.email || "Sessão ativa no navegador"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-white/80 hover:bg-white/[0.1] transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-lg font-bold">{savedIds.length}</p>
                <p className="text-[11px] text-white/55">Pins salvos</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-lg font-bold">{likedIds.length}</p>
                <p className="text-[11px] text-white/55">Curtidas</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <p className="text-lg font-bold">{boards.length}</p>
                <p className="text-[11px] text-white/55">Pastas</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-white/70 mb-1">
                  Nome de exibição
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#E60023]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-white/70 mb-1">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#E60023]"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (session?.user?.id) {
                    await supabase.from("profiles").upsert({
                      id: session.user.id,
                      full_name: profileName,
                      bio: profileBio,
                      updated_at: new Date().toISOString(),
                    });
                  }
                  showToast("Perfil atualizado");
                }}
                className="rounded-full bg-[#E60023] px-5 py-2 text-xs font-semibold text-white hover:brightness-110 transition"
              >
                Salvar perfil
              </button>
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="max-w-2xl mx-auto space-y-3 rounded-3xl border border-white/10 bg-[#111116] p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold">Notificações</h2>
              <button
                type="button"
                onClick={() =>
                  setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
                }
                className="text-xs text-[#FF5A70] hover:underline"
              >
                Marcar todas como lidas
              </button>
            </div>
            {notifications.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs"
              >
                <span className="text-white/90">{item.text}</span>
                <span className="text-white/45 shrink-0 ml-3">{item.time}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="max-w-2xl mx-auto space-y-4 rounded-3xl border border-white/10 bg-[#111116] p-6">
            <h2 className="text-lg font-bold">Configurações & Interface</h2>

            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <p className="text-sm font-medium">Legendas abaixo dos pins</p>
                <p className="text-xs text-white/55">Exibir título e cor de destaque no feed</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCaptions((v) => !v)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  showCaptions ? "bg-[#E60023] text-white" : "bg-white/10 text-white/65"
                }`}
              >
                {showCaptions ? "Ativado" : "Desativado"}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div>
                <p className="text-sm font-medium">Reduzir animações</p>
                <p className="text-xs text-white/55">Movimento mais suave em aparelhos modestos</p>
              </div>
              <button
                type="button"
                onClick={() => setReducedMotionPref((v) => !v)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  reducedMotionPref
                    ? "bg-[#E60023] text-white"
                    : "bg-white/10 text-white/65"
                }`}
              >
                {reducedMotionPref ? "Ativado" : "Desativado"}
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
              <p className="text-sm font-medium">Densidade da grade</p>
              <div className="flex gap-2">
                {[
                  { id: "compact", label: "Compacta" },
                  { id: "comfortable", label: "Confortável" },
                  { id: "spacious", label: "Ampla" },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setGridDensity(d.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      gridDensity === d.id
                        ? "bg-white text-[#08080A] font-semibold"
                        : "bg-white/[0.06] text-white/70 hover:text-white"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white/80 hover:bg-white/[0.08] transition"
            >
              <Keyboard className="w-4 h-4 text-[#FF2442]" />
              Ver atalhos de teclado (?)
            </button>
          </div>
        )}
      </main>

      <nav className="fixed bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/[0.08] bg-[#101012]/95 px-2 py-1.5 shadow-[0_8px_35px_rgba(0,0,0,.65)] backdrop-blur-xl lg:hidden" aria-label="Navegação principal">
        <button type="button" onClick={() => setActiveTab("home")} aria-label="Início" title="Início" className={`flex h-12 w-12 items-center justify-center rounded-full transition ${activeTab === "home" ? "bg-[#252529] text-white" : "text-white/75 hover:bg-white/10"}`}>
          <LayoutGrid className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => { setActiveTab("explore"); searchInputRef.current?.focus(); }} aria-label="Pesquisar" title="Pesquisar" className={`flex h-12 w-12 items-center justify-center rounded-full transition ${activeTab === "explore" ? "bg-[#252529] text-white" : "text-white/75 hover:bg-white/10"}`}>
          <Search className="h-6 w-6" />
        </button>
        <button type="button" onClick={() => setActiveTab("profile")} aria-label="Perfil" title="Perfil" className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-full transition ${activeTab === "profile" ? "bg-[#252529] ring-1 ring-white/20" : "bg-white/[0.06] hover:bg-white/10"}`}>
          {discordAvatarUrl ? <img src={discordAvatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" /> : <User className="h-6 w-6 text-white/80" />}
        </button>
      </nav>

      {/* ==========================================
          MODAL DE DETALHE DO PIN
         ========================================== */}
      {activePin && (
        <div
          onClick={() => setActivePin(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-4xl max-h-[90vh] overflow-y-auto md:overflow-hidden md:grid-cols-2 rounded-3xl border border-white/15 bg-[#111116] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActivePin(null)}
              className="absolute top-3 right-3 z-20 rounded-full bg-black/65 p-2 text-white/80 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative flex items-center justify-center bg-black/60 min-h-[280px] md:min-h-[520px]">
              <img
                src={activePin.image}
                alt={activePin.title}
                className="max-h-[75vh] w-full object-contain"
              />

              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs text-white/90 hover:bg-black transition"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Tela cheia
              </button>

              {filteredPins.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateModalPin(-1)}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/65 p-2 text-white hover:bg-black transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateModalPin(1)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/65 p-2 text-white hover:bg-black transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col justify-between p-5 sm:p-6 space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pr-8">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleLikePin(activePin.id)}
                      className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium hover:bg-white/[0.08] transition"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          likedIds.includes(activePin.id)
                            ? "fill-[#FF2442] text-[#FF2442]"
                            : "text-white"
                        }`}
                      />
                      <span>
                        {(activePin.likes || 0) +
                          (likedIds.includes(activePin.id) ? 1 : 0)}
                      </span>
                    </button>

                    {activePin.color && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(activePin.color);
                          showToast(`Cor ${activePin.color} copiada`);
                        }}
                        className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs text-white/75 hover:text-white transition"
                      >
                        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: activePin.color }} />
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSavePin(activePin)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                      savedIds.includes(activePin.id)
                        ? "bg-white text-[#08080A]"
                        : "bg-[#E60023] text-white hover:brightness-110"
                    }`}
                  >
                    {savedIds.includes(activePin.id) ? "Salvo" : "Salvar"}
                  </button>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-white">{activePin.title}</h2>
                  <p className="mt-1 text-xs text-white/65 leading-relaxed">
                    {activePin.description}
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-white">{activePin.author}</p>
                    <p className="text-[11px] text-white/50">{activePin.authorHandle}</p>
                  </div>
                  {activePin.externalUrl && (
                    <a
                      href={activePin.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-xs text-[#FF5A70] hover:underline"
                    >
                      <span>Fonte</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {boards.length > 0 && (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedBoardId}
                      onChange={(e) => setSelectedBoardId(e.target.value)}
                      className="flex-1 rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-white outline-none"
                    >
                      {boards.map((b) => (
                        <option key={b.id} value={b.id} className="bg-[#111116]">
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => addPinToBoard(selectedBoardId, activePin.id)}
                      className="rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-medium hover:bg-white/[0.12] transition"
                    >
                      Adicionar à pasta
                    </button>
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <p className="text-xs font-semibold text-white/80 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-[#FF2442]" />
                    Comentários ({(commentsByPin[activePin.id] || []).length})
                  </p>

                  <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                    {(commentsByPin[activePin.id] || []).map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl bg-white/[0.04] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center justify-between text-[11px] text-white/50 mb-0.5">
                          <span className="font-semibold text-white/80">{c.author}</span>
                          <span>{c.time}</span>
                        </div>
                        <p className="text-white/85">{c.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder="Escreva um comentário..."
                  className="flex-1 rounded-full border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white placeholder-white/40 outline-none focus:border-[#E60023]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#E60023] p-2 text-white hover:brightness-110 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          LIGHTBOX FULLSCREEN
         ========================================== */}
      {lightboxOpen && activePin && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs text-white hover:bg-white/20 transition"
          >
            <Minimize2 className="w-4 h-4" />
            Fechar
          </button>
          <img
            src={activePin.image}
            alt={activePin.title}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] max-w-[95vw] object-contain rounded-xl"
          />
        </div>
      )}

      {/* ==========================================
          MODAL CRIAR PIN (UPLOAD REAL NO STORAGE)
         ========================================== */}
      {createOpen && (
        <div
          onClick={() => setCreateOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6 backdrop-blur-md"
        >
          <form
            onSubmit={handleCreatePin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#111116] p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Publicar novo pin</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full bg-white/[0.06] p-1.5 text-white/70 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                handleFileSelection(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-5 text-center transition ${
                isDraggingFile
                  ? "border-[#E60023] bg-[#E60023]/10"
                  : "border-white/15 bg-white/[0.02] hover:border-white/30"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => handleFileSelection(e.target.files?.[0])}
                className="hidden"
              />

              {uploadPreview ? (
                <div className="space-y-2">
                  <img
                    src={uploadPreview}
                    alt="Prévia do upload"
                    className="mx-auto max-h-48 rounded-xl object-contain"
                  />
                  <p className="text-xs text-white/70">
                    {uploadedFile?.name || "Imagem selecionada"} — clique para trocar
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-3">
                  <Upload className="w-7 h-7 text-[#FF2442]" />
                  <p className="text-xs font-medium text-white/85">
                    Arraste uma foto aqui ou clique para escolher (JPG, PNG, WEBP até 10 MB)
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/70 mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Luz noturna em São Paulo"
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[#E60023]"
                />
              </div>

              <div>
                <label className="block text-xs text-white/70 mb-1">Ou URL da imagem</label>
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[#E60023]"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-white/70 mb-1">Categoria</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none"
                >
                  {CATEGORIES.filter((c) => c !== "Tudo").map((c) => (
                    <option key={c} value={c} className="bg-[#111116]">
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/70 mb-1">Proporção</label>
                <select
                  value={newAspect}
                  onChange={(e) => setNewAspect(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="aspect-[3/4]" className="bg-[#111116]">3:4 Retrato</option>
                  <option value="aspect-[2/3]" className="bg-[#111116]">2:3 Alto</option>
                  <option value="aspect-[4/5]" className="bg-[#111116]">4:5 Clássico</option>
                  <option value="aspect-square" className="bg-[#111116]">1:1 Quadrado</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-white/70 mb-1">Cor destaque</label>
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  className="h-[34px] w-full rounded-xl border border-white/15 bg-black/40 p-1 cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-white/70 mb-1">Tags (separadas por vírgula)</label>
              <input
                type="text"
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
                placeholder="neon, street, arquitetura"
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[#E60023]"
              />
            </div>

            <div>
              <label className="block text-xs text-white/70 mb-1">Descrição</label>
              <textarea
                rows={2}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Conte algo sobre essa referência..."
                className="w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-white outline-none focus:border-[#E60023]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-white/75 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creatingPin}
                className="rounded-full bg-[#E60023] px-5 py-2 text-xs font-semibold text-white hover:brightness-110 transition disabled:opacity-60"
              >
                {creatingPin ? "Publicando..." : "Publicar pin"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==========================================
          MODAL DE ATALHOS
         ========================================== */}
      {shortcutsOpen && (
        <div
          onClick={() => setShortcutsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-white/15 bg-[#111116] p-6 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Atalhos de teclado</h3>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                className="text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-white/80">
              <div className="flex justify-between rounded-xl bg-white/[0.04] px-3 py-2">
                <span>Focar na busca</span>
                <kbd className="font-mono text-[#FF5A70]">/</kbd>
              </div>
              <div className="flex justify-between rounded-xl bg-white/[0.04] px-3 py-2">
                <span>Abrir modal de criar pin</span>
                <kbd className="font-mono text-[#FF5A70]">C</kbd>
              </div>
              <div className="flex justify-between rounded-xl bg-white/[0.04] px-3 py-2">
                <span>Fechar modais / pular intro</span>
                <kbd className="font-mono text-[#FF5A70]">ESC</kbd>
              </div>
              <div className="flex justify-between rounded-xl bg-white/[0.04] px-3 py-2">
                <span>Abrir atalhos</span>
                <kbd className="font-mono text-[#FF5A70]">?</kbd>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-[70] flex items-center gap-2 rounded-full border border-white/15 bg-[#14141B]/95 px-4 py-2.5 text-xs font-medium text-white shadow-2xl backdrop-blur-xl">
          <Check className="w-4 h-4 text-[#FF2442]" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
