```react
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  RotateCcw,
  ShieldCheck,
  LogOut,
  AlertCircle,
  Search,
  Bookmark,
  ExternalLink,
  X,
  Download,
  SlidersHorizontal,
} from 'lucide-react';

/**
 * ============================================================================
 * CONFIGURAÇÃO DE PRODUÇÃO — SUPABASE (VITE + VERCEL)
 * ============================================================================
 * Usa sintaxe literal `import.meta.env.VITE_*` dentro de try/catch para que
 * o Vite substitua automaticamente no build da Vercel sem quebrar em previews.
 */
let ENV_SUPABASE_URL = '';
let ENV_SUPABASE_ANON_KEY = '';
try {
  ENV_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
  ENV_SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
} catch {
  // Ambiente sem suporte a import.meta.env
}

const SUPABASE_URL = (ENV_SUPABASE_URL || 'https://vryenkivkvtlolwyptzz.supabase.co').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = (ENV_SUPABASE_ANON_KEY || '').trim();

const STORAGE_PKCE_KEY = 'vexora_pkce_verifier';
const STORAGE_SESSION_KEY = 'vexora_pins_session';
const STORAGE_SAVED_PINS_KEY = 'vexora_saved_pins';

/**
 * ============================================================================
 * HELPERS CRIPTOGRÁFICOS — PKCE S256 (WEB CRYPTO API NATIVA)
 * ============================================================================
 */
function base64UrlEncode(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function generatePkcePair() {
  const randomBytes = new Uint8Array(64);
  window.crypto.getRandomValues(randomBytes);
  const verifier = base64UrlEncode(randomBytes);

  const encoder = new TextEncoder();
  const digest = await window.crypto.subtle.digest('SHA-256', encoder.encode(verifier));
  const challenge = base64UrlEncode(new Uint8Array(digest));

  return { verifier, challenge };
}

/**
 * Extrai dados amigáveis do perfil Discord a partir do objeto `user` do Supabase
 */
function extractDiscordProfile(supabaseUser) {
  if (!supabaseUser) return null;
  const meta = supabaseUser.user_metadata || {};
  const claims = meta.custom_claims || {};
  const displayName =
    claims.global_name ||
    meta.full_name ||
    meta.name ||
    meta.preferred_username ||
    'Membro Discord';
  const username =
    meta.name ||
    meta.preferred_username ||
    supabaseUser.email?.split('@')[0] ||
    'vexora_user';
  const avatarUrl = meta.avatar_url || meta.picture || '';

  return {
    id: supabaseUser.id,
    displayName,
    username,
    avatarUrl,
    email: supabaseUser.email || '',
  };
}

/**
 * ============================================================================
 * 48 IMAGENS ÚNICAS DE ALTA RESOLUÇÃO (UNSPLASH) — ZERO DUPLICATAS
 * ============================================================================
 */
const PINS_CATALOG = [
  { id: 'photo-1534528741775-53994a69daeb', title: 'Retrato Editorial Noir', category: 'Moda', aspect: 'aspect-[3/4]' },
  { id: 'photo-1519681393784-d120267933ba', title: 'Cume Estrelado à Meia-Noite', category: 'Paisagem', aspect: 'aspect-[4/5]' },
  { id: 'photo-1550684848-fac1c5b4e853', title: 'Beco Cyberpunk Neon', category: 'Neon', aspect: 'aspect-[2/3]' },
  { id: 'photo-1618005182384-a83a8bd57fbe', title: 'Fluido Abstrato Obsidiana', category: '3D & Arte', aspect: 'aspect-[1/1]' },
  { id: 'photo-1503376780353-7e6692767b70', title: 'Supercar Stealth Black', category: 'Automotivo', aspect: 'aspect-[4/5]' },
  { id: 'photo-1513694203232-719a280e022f', title: 'Interior Minimalista Escuro', category: 'Arquitetura', aspect: 'aspect-[3/4]' },
  { id: 'photo-1509631179647-0177331693ae', title: 'Alta Costura Monocromática', category: 'Moda', aspect: 'aspect-[2/3]' },
  { id: 'photo-1486406146926-c627a92ad1ab', title: 'Fachada Brutalista em Vidro', category: 'Arquitetura', aspect: 'aspect-[4/5]' },
  { id: 'photo-1515886657613-9f3515b0c78f', title: 'Editorial Urbano Carmesim', category: 'Moda', aspect: 'aspect-[3/4]' },
  { id: 'photo-1544636331-e26879cd4d9b', title: 'Silhueta Esportiva Noturna', category: 'Automotivo', aspect: 'aspect-[1/1]' },
  { id: 'photo-1518709268805-4e9042af9f23', title: 'Crepúsculo Carmesim', category: 'Paisagem', aspect: 'aspect-[3/4]' },
  { id: 'photo-1614850523459-c2f4c699c52e', title: 'Onda de Luz Vermelha', category: '3D & Arte', aspect: 'aspect-[4/5]' },
  { id: 'photo-1492571350019-22de08371fd3', title: 'Rua de Tóquio sob Chuva', category: 'Neon', aspect: 'aspect-[2/3]' },
  { id: 'photo-1507679799987-c73779587ccf', title: 'Alfaiataria Dark Luxury', category: 'Moda', aspect: 'aspect-[3/4]' },
  { id: 'photo-1511818966892-d7d671e672a2', title: 'Geometria em Concreto', category: 'Arquitetura', aspect: 'aspect-[1/1]' },
  { id: 'photo-1536440136628-849c177e76a1', title: 'Atmosfera Cinematográfica', category: 'Editorial', aspect: 'aspect-[4/5]' },
  { id: 'photo-1558618666-fcd25c85cd64', title: 'Reflexos Neon no Asfalto', category: 'Neon', aspect: 'aspect-[3/4]' },
  { id: 'photo-1542291026-7eec264c27ff', title: 'Sneaker Carmesim em Estúdio', category: 'Produto', aspect: 'aspect-[1/1]' },
  { id: 'photo-1478760329108-5c3ed9d495a0', title: 'Névoa Densa na Floresta', category: 'Paisagem', aspect: 'aspect-[2/3]' },
  { id: 'photo-1600585154340-be6161a56a0c', title: 'Residência Contemporânea', category: 'Arquitetura', aspect: 'aspect-[4/5]' },
  { id: 'photo-1529139574466-a303027c1d8b', title: 'Retrato Streetwear', category: 'Moda', aspect: 'aspect-[3/4]' },
  { id: 'photo-1553356084-58ef4a67b2a7', title: 'Cromo Líquido Escuro', category: '3D & Arte', aspect: 'aspect-[1/1]' },
  { id: 'photo-1514525253161-7a46d19cd819', title: 'Palco Carmesim em Fumaça', category: 'Neon', aspect: 'aspect-[4/5]' },
  { id: 'photo-1494976388531-d1058494cdd8', title: 'Muscle Car à Meia-Noite', category: 'Automotivo', aspect: 'aspect-[3/4]' },
  { id: 'photo-1517841905240-472988babdf9', title: 'Sombras em Estúdio', category: 'Editorial', aspect: 'aspect-[2/3]' },
  { id: 'photo-1470071459604-3b5ec3a7fe05', title: 'Cordilheira sob Neblina', category: 'Paisagem', aspect: 'aspect-[4/5]' },
  { id: 'photo-1618172193622-ae2d025f4032', title: 'Escultura Digital 3D', category: '3D & Arte', aspect: 'aspect-[1/1]' },
  { id: 'photo-1508739773434-c26b3d09e071', title: 'Horizonte Noturno', category: 'Paisagem', aspect: 'aspect-[3/4]' },
  { id: 'photo-1539571696357-5a69c17a67c6', title: 'Look Editorial Sombrio', category: 'Moda', aspect: 'aspect-[4/5]' },
  { id: 'photo-1513519245088-0e12902e5a38', title: 'Galeria Minimalista', category: 'Arquitetura', aspect: 'aspect-[2/3]' },
  { id: 'photo-1549317661-bd32c8ce0db2', title: 'Cockpit Esportivo Noturno', category: 'Automotivo', aspect: 'aspect-[3/4]' },
  { id: 'photo-1557672172-298e090bd0f1', title: 'Tinta Carmesim Macro', category: '3D & Arte', aspect: 'aspect-[1/1]' },
  { id: 'photo-1496442226666-8d4d0e62e6e9', title: 'Skyline Nova York ao Anoitecer', category: 'Arquitetura', aspect: 'aspect-[4/5]' },
  { id: 'photo-1524504388940-b1c1722653e1', title: 'Luz Lateral de Estúdio', category: 'Editorial', aspect: 'aspect-[3/4]' },
  { id: 'photo-1505740420928-5e560c06d30e', title: 'Áudio Minimalista Matte', category: 'Produto', aspect: 'aspect-[1/1]' },
  { id: 'photo-1519501025264-65ba15a82390', title: 'Bokeh Urbano Noturno', category: 'Neon', aspect: 'aspect-[2/3]' },
  { id: 'photo-1617791160505-6f00504e3519', title: 'Esfera de Vidro Escuro', category: '3D & Arte', aspect: 'aspect-[4/5]' },
  { id: 'photo-1515378791036-0648a3ef77b2', title: 'Setup Criativo Noturno', category: 'Produto', aspect: 'aspect-[3/4]' },
  { id: 'photo-1504198458649-3128b932f49e', title: 'Jogo de Sombras', category: 'Editorial', aspect: 'aspect-[4/5]' },
  { id: 'photo-1531297484001-80022131f5a1', title: 'Hardware Minimalista Dark', category: 'Produto', aspect: 'aspect-[1/1]' },
  { id: 'photo-1502134249126-9f3755a50d78', title: 'Nebulosa Profunda', category: '3D & Arte', aspect: 'aspect-[2/3]' },
  { id: 'photo-1523275335684-37898b6baf30', title: 'Relógio Minimalista de Luxo', category: 'Produto', aspect: 'aspect-[3/4]' },
  { id: 'photo-1516450360452-9312f5e86fc7', title: 'Feixes Laser Carmesim', category: 'Neon', aspect: 'aspect-[4/5]' },
  { id: 'photo-1493246507139-91e8fad9978e', title: 'Lago Alpino ao Entardecer', category: 'Paisagem', aspect: 'aspect-[3/4]' },
  { id: 'photo-1551028719-00167b16eac5', title: 'Jaqueta de Couro Editorial', category: 'Moda', aspect: 'aspect-[2/3]' },
  { id: 'photo-1604076913837-52ab5629fba9', title: 'Escultura Gradiente Rubi', category: '3D & Arte', aspect: 'aspect-[1/1]' },
  { id: 'photo-1506744038136-46273834b3fb', title: 'Vale Dramático ao Amanhecer', category: 'Paisagem', aspect: 'aspect-[4/5]' },
  { id: 'photo-1517245386807-bb43f82c33c4', title: 'Lounge Arquitetônico Dark', category: 'Arquitetura', aspect: 'aspect-[3/4]' },
];

const CATEGORIES = ['Todos', 'Salvos', 'Moda', 'Arquitetura', 'Neon', 'Automotivo', '3D & Arte', 'Editorial', 'Produto', 'Paisagem'];

/**
 * ============================================================================
 * LOGOTIPO SVG CUSTOMIZADO — VEXORA PINS
 * ============================================================================
 */
function VexoraLogo({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Vexora Pins Logo"
    >
      <defs>
        <linearGradient id="vexoraCrimsonGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF1F40" />
          <stop offset="55%" stopColor="#E60023" />
          <stop offset="100%" stopColor="#8B0015" />
        </linearGradient>
        <linearGradient id="vexoraWhiteGrad" x1="16" y1="10" x2="48" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#FFD4DB" stopOpacity="0.86" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="18" fill="url(#vexoraCrimsonGrad)" />
      <rect
        x="4.75"
        y="4.75"
        width="54.5"
        height="54.5"
        rx="17.25"
        stroke="white"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      <path d="M19.5 20L32 45.5L44.5 20H37.8L32 32.6L26.2 20H19.5Z" fill="url(#vexoraWhiteGrad)" />
      <circle cx="32" cy="18.5" r="2.6" fill="#FFFFFF" fillOpacity="0.92" />
    </svg>
  );
}

function DiscordIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

/**
 * ============================================================================
 * CARD DE FUNDO DO MASONRY ANIMADO
 * ============================================================================
 */
function BackgroundPhotoCard({ pin }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = `https://images.unsplash.com/${pin.id}?auto=format&fit=crop&w=480&q=75`;

  return (
    <div
      className={`relative w-full ${pin.aspect} rounded-2xl overflow-hidden bg-gradient-to-br from-[#141418] via-[#101014] to-[#1a090d] border border-white/[0.04] shadow-lg`}
    >
      {!failed && (
        <img
          src={src}
          alt={pin.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-700 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
    </div>
  );
}

function MasonryBackground({ isRevealed }) {
  const [columnCount, setColumnCount] = useState(6);

  useEffect(() => {
    const updateColumns = () => {
      if (window.innerWidth < 640) setColumnCount(3);
      else if (window.innerWidth < 1024) setColumnCount(5);
      else setColumnCount(6);
    };
    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, []);

  const columns = useMemo(() => {
    const cols = Array.from({ length: columnCount }, () => []);
    PINS_CATALOG.forEach((pin, idx) => {
      cols[idx % columnCount].push(pin);
    });
    return cols;
  }, [columnCount]);

  return (
    <div
      className={`fixed inset-0 z-0 overflow-hidden bg-[#080808] transition-all duration-[1000ms] ease-out ${
        isRevealed ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.06]'
      }`}
      aria-hidden="true"
    >
      <div
        className="w-full h-full px-2.5 sm:px-4 grid gap-2.5 sm:gap-3.5"
        style={{ gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))` }}
      >
        {columns.map((colPins, colIndex) => {
          const isEven = colIndex % 2 === 0;
          const duration = 54 + (colIndex % 3) * 11;
          return (
            <div key={colIndex} className="relative h-full overflow-hidden">
              <div
                className={isEven ? 'vexora-drift-up' : 'vexora-drift-down'}
                style={{ animationDuration: `${duration}s` }}
              >
                <div className="flex flex-col gap-2.5 sm:gap-3.5 pb-2.5 sm:pb-3.5">
                  {colPins.map((pin, i) => (
                    <BackgroundPhotoCard key={`a-${colIndex}-${i}-${pin.id}`} pin={pin} />
                  ))}
                </div>
                <div className="flex flex-col gap-2.5 sm:gap-3.5 pb-2.5 sm:pb-3.5">
                  {colPins.map((pin, i) => (
                    <BackgroundPhotoCard key={`b-${colIndex}-${i}-${pin.id}`} pin={pin} />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Vinheta radial cinematográfica */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 62% at 50% 50%, rgba(8,8,8,0.84) 0%, rgba(8,8,8,0.60) 52%, rgba(8,8,8,0.90) 100%)',
        }}
      />
      <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#080808] via-[#080808]/75 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#080808] via-[#080808]/80 to-transparent pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(230,0,35,0.14) 0%, rgba(139,0,21,0.04) 40%, transparent 70%)',
        }}
      />
    </div>
  );
}

/**
 * ============================================================================
 * INTRO CINEMATOGRÁFICA (~2.4s) — LOGO + VEXORA PINS | WELCOME
 * ============================================================================
 */
function CinematicIntro({ runKey, onComplete }) {
  const [phase, setPhase] = useState('line'); // 'line' -> 'reveal' -> 'exit' -> 'done'

  useEffect(() => {
    setPhase('line');
    const t1 = setTimeout(() => setPhase('reveal'), 340);
    const t2 = setTimeout(() => setPhase('exit'), 1700);
    const t3 = setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2450);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [runKey, onComplete]);

  if (phase === 'done') return null;

  const isRevealing = phase === 'reveal';
  const isExiting = phase === 'exit';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#080808] overflow-hidden transition-all duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Brilho radial carmesim */}
      <div
        className={`absolute w-[460px] h-[460px] sm:w-[660px] sm:h-[660px] rounded-full blur-[110px] transition-all duration-700 ${
          isExiting ? 'scale-150 opacity-25' : 'scale-100 opacity-100 vexora-breathe'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(230,0,35,0.22) 0%, rgba(139,0,21,0.10) 45%, transparent 72%)',
        }}
      />

      <div className="absolute inset-0 vexora-film-grain opacity-[0.045] pointer-events-none" />

      {/* Composição horizontal: [Logo + Vexora Pins] | [Welcome] */}
      <div
        className={`relative z-10 flex items-center justify-center px-4 transition-all duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isExiting ? 'scale-[1.06] blur-[8px] opacity-0' : 'scale-100 blur-0 opacity-100'
        }`}
      >
        {/* Esquerda: Logo + Vexora Pins */}
        <div className="overflow-hidden pr-3.5 sm:pr-7 flex justify-end">
          <div
            className={`flex items-center gap-2.5 sm:gap-3.5 transition-all duration-[700ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isRevealing || isExiting ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'
            }`}
          >
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 rounded-2xl bg-[#E60023]/40 blur-md" />
              <VexoraLogo size={38} className="relative w-8 h-8 sm:w-11 sm:h-11" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[15px] sm:text-2xl font-bold tracking-[-0.03em] text-[#FAFAFA] leading-none whitespace-nowrap">
                Vexora <span className="text-[#E60023]">Pins</span>
              </span>
              <span className="text-[8px] sm:text-[10px] uppercase tracking-[0.26em] text-[#A1A1AA] mt-1 leading-none">
                VISUAL ARCHIVE
              </span>
            </div>
          </div>
        </div>

        {/* Centro: Divisor vertical carmesim luminoso */}
        <div className="relative flex items-center justify-center h-12 sm:h-16 w-[2px] flex-shrink-0">
          <div
            className={`w-[1.5px] h-full rounded-full bg-gradient-to-b from-transparent via-[#E60023] to-transparent shadow-[0_0_16px_rgba(230,0,35,0.95)] transition-transform duration-[480ms] ease-[cubic-bezier(0.16,1,0.3,1)] origin-center ${
              isExiting ? 'scale-y-0 opacity-0' : 'vexora-draw-line'
            }`}
          />
        </div>

        {/* Direita: Welcome */}
        <div className="overflow-hidden pl-3.5 sm:pl-7 flex justify-start">
          <div
            className={`flex flex-col items-start transition-all duration-[700ms] ease-[cubic-bezier(0.16,1,0.3,1)] delay-75 ${
              isRevealing || isExiting ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'
            }`}
          >
            <span className="text-xl sm:text-3xl font-light tracking-[-0.02em] text-[#FAFAFA] leading-none">
              Welcome
            </span>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="h-[1.5px] w-4 sm:w-6 bg-[#E60023] rounded-full" />
              <span className="text-[8px] sm:text-[10px] uppercase tracking-[0.24em] text-[#A1A1AA] whitespace-nowrap">
                CURATED VISUALS
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * LIGHTBOX MODAL DO PIN (VIEW AUTENTICADA)
 * ============================================================================
 */
function PinModal({ pin, isSaved, onToggleSave, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!pin) return null;

  const fullUrl = `https://images.unsplash.com/${pin.id}?auto=format&fit=crop&w=1400&q=85`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={pin.title}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] rounded-3xl overflow-hidden bg-[#0E0E12] border border-white/10 shadow-[0_30px_100px_rgba(0,0,0,0.95)] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botão Fechar */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full bg-black/60 hover:bg-black/85 text-white/80 hover:text-white border border-white/10 backdrop-blur-md transition cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Imagem em Alta Resolução */}
        <div className="md:w-3/5 bg-[#080808] flex items-center justify-center max-h-[55vh] md:max-h-[85vh] overflow-hidden">
          <img
            src={fullUrl}
            alt={pin.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Detalhes e Ações */}
        <div className="md:w-2/5 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] bg-[#E60023]/15 text-[#FF6B81] border border-[#E60023]/30">
              {pin.category}
            </span>
            <h3 className="mt-4 text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#FAFAFA] leading-snug">
              {pin.title}
            </h3>
            <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed">
              Referência visual curada para o arquivo <strong className="text-white font-medium">Vexora Pins</strong>. Salve na sua coleção ou abra em alta resolução.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onToggleSave(pin.id)}
              className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isSaved
                  ? 'bg-white/10 text-white border border-white/20 hover:bg-white/15'
                  : 'bg-[#E60023] hover:bg-[#c8001e] text-white shadow-[0_10px_28px_-8px_rgba(230,0,35,0.75)]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current text-[#E60023]' : ''}`} />
              <span>{isSaved ? 'Salvo na sua coleção' : 'Salvar Pin'}</span>
            </button>

            <a
              href={fullUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-medium text-[#FAFAFA] bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-all duration-200"
            >
              <Download className="w-4 h-4 text-[#A1A1AA]" />
              <span>Abrir em Alta Resolução</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#A1A1AA]" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * VIEW AUTENTICADA — FEED PRINCIPAL VEXORA PINS
 * ============================================================================
 */
function AuthenticatedFeed({ profile, onLogout, loggingOut }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [selectedPin, setSelectedPin] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_PINS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const toggleSavePin = useCallback((pinId) => {
    setSavedIds((prev) => {
      const next = prev.includes(pinId)
        ? prev.filter((id) => id !== pinId)
        : [...prev, pinId];
      try {
        localStorage.setItem(STORAGE_SAVED_PINS_KEY, JSON.stringify(next));
      } catch {
        // Ignora erro de quota
      }
      return next;
    });
  }, []);

  const filteredPins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PINS_CATALOG.filter((pin) => {
      if (activeCategory === 'Salvos' && !savedIds.includes(pin.id)) return false;
      if (activeCategory !== 'Todos' && activeCategory !== 'Salvos' && pin.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        pin.title.toLowerCase().includes(q) ||
        pin.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, activeCategory, savedIds]);

  return (
    <div className="min-h-screen bg-[#080808] text-[#FAFAFA] flex flex-col">
      {/* Navbar Glassmorphism Fixa */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#080808]/80 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-5">
          {/* Marca */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <VexoraLogo size={32} className="w-8 h-8 shadow-[0_0_20px_rgba(230,0,35,0.35)] rounded-lg" />
            <span className="hidden sm:inline text-base font-bold tracking-[-0.02em] text-[#FAFAFA]">
              Vexora <span className="text-[#E60023]">Pins</span>
            </span>
          </div>

          {/* Barra de Busca */}
          <div className="flex-1 max-w-xl relative">
            <Search className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar referências, categorias, estilos..."
              className="w-full pl-10 pr-9 py-2 rounded-full text-sm bg-white/[0.05] hover:bg-white/[0.07] focus:bg-white/[0.09] text-[#FAFAFA] placeholder-[#A1A1AA]/70 border border-white/[0.08] focus:border-[#E60023]/60 focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] hover:text-white cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Perfil Discord Real + Botão Sair */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-shrink-0">
            <div className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="w-7 h-7 rounded-full object-cover border border-white/15"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#E60023]/20 border border-[#E60023]/40 flex items-center justify-center text-xs font-bold text-white">
                  {(profile?.displayName || 'V').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden md:flex flex-col leading-tight">
                <span className="text-xs font-semibold text-[#FAFAFA] max-w-[120px] truncate">
                  {profile?.displayName}
                </span>
                <span className="text-[10px] text-[#A1A1AA] max-w-[120px] truncate">
                  @{profile?.username}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#FAFAFA] bg-white/[0.05] hover:bg-[#E60023] border border-white/[0.09] hover:border-[#E60023] transition-all duration-200 disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loggingOut ? 'Saindo...' : 'Sair'}</span>
            </button>
          </div>
        </div>

        {/* Barra de Categorias */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#A1A1AA] flex-shrink-0 mr-1" />
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#E60023] text-white shadow-[0_6px_18px_-6px_rgba(230,0,35,0.85)]'
                    : 'bg-white/[0.04] text-[#A1A1AA] hover:text-white hover:bg-white/[0.08] border border-white/[0.06]'
                }`}
              >
                {cat === 'Salvos' ? `Salvos (${savedIds.length})` : cat}
              </button>
            );
          })}
        </div>
      </header>

      {/* Grid Masonry Interativo */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {filteredPins.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-4">
              <Search className="w-5 h-5 text-[#A1A1AA]" />
            </div>
            <p className="text-base font-semibold text-[#FAFAFA]">Nenhum pin encontrado</p>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Tente outro termo de busca ou explore outra categoria.
            </p>
          </div>
        ) : (
          <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-3.5 sm:gap-4 space-y-3.5 sm:space-y-4">
            {filteredPins.map((pin) => {
              const isSaved = savedIds.includes(pin.id);
              const thumbUrl = `https://images.unsplash.com/${pin.id}?auto=format&fit=crop&w=600&q=80`;
              return (
                <article
                  key={pin.id}
                  onClick={() => setSelectedPin(pin)}
                  className="group relative break-inside-avoid rounded-2xl overflow-hidden bg-[#111115] border border-white/[0.06] hover:border-[#E60023]/45 transition-all duration-300 cursor-pointer shadow-lg"
                >
                  <div className={`w-full ${pin.aspect} overflow-hidden bg-[#141418]`}>
                    <img
                      src={thumbUrl}
                      alt={pin.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Overlay de Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex flex-col justify-between p-3">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSavePin(pin.id);
                        }}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-semibold backdrop-blur-md transition cursor-pointer ${
                          isSaved
                            ? 'bg-black/75 text-white border border-white/20'
                            : 'bg-[#E60023] hover:bg-[#c8001e] text-white shadow-md'
                        }`}
                      >
                        {isSaved ? 'Salvo' : 'Salvar'}
                      </button>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[#FF8A9B]">
                        {pin.category}
                      </span>
                      <h3 className="text-xs sm:text-sm font-semibold text-white leading-snug line-clamp-2 mt-0.5">
                        {pin.title}
                      </h3>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer Developer Hz */}
      <footer className="py-6 border-t border-white/[0.06] flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.06]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#E60023] shadow-[0_0_8px_rgba(230,0,35,0.9)]" />
          <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#A1A1AA]">
            Developer <span className="text-[#FAFAFA]">Hz</span>
          </span>
        </div>
      </footer>

      {/* Modal Lightbox */}
      <PinModal
        pin={selectedPin}
        isSaved={selectedPin ? savedIds.includes(selectedPin.id) : false}
        onToggleSave={toggleSavePin}
        onClose={() => setSelectedPin(null)}
      />
    </div>
  );
}

/**
 * ============================================================================
 * COMPONENTE PRINCIPAL — VEXORA PINS (AUTH REAL SUPABASE DISCORD OAUTH2)
 * ============================================================================
 */
export default function App() {
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [authError, setAuthError] = useState('');

  // Controla a intro cinematográfica (só toca se não estiver autenticado ou no Replay)
  const [introKey, setIntroKey] = useState(1);
  const [showIntro, setShowIntro] = useState(false);
  const [introFinished, setIntroFinished] = useState(false);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setIntroFinished(true);
  }, []);

  const handleReplayIntro = () => {
    setIntroFinished(false);
    setShowIntro(true);
    setIntroKey((k) => k + 1);
  };

  /**
   * Salva sessão no localStorage e atualiza estado
   */
  const persistSession = useCallback((nextSession) => {
    setSession(nextSession);
    try {
      if (nextSession) {
        localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(nextSession));
      } else {
        localStorage.removeItem(STORAGE_SESSION_KEY);
      }
    } catch {
      // Ignora erro de storage
    }
  }, []);

  /**
   * Busca usuário autenticado no Supabase usando o access_token
   */
  const fetchSupabaseUser = useCallback(async (accessToken) => {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!res.ok) {
      throw new Error('Sessão expirada ou inválida.');
    }
    return res.json();
  }, []);

  /**
   * Ciclo de inicialização da Autenticação Real (PKCE ?code=, #access_token=, ou localStorage)
   */
  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
      const url = new URL(window.location.href);
      const queryParams = url.searchParams;
      const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

      const oauthError =
        queryParams.get('error_description') ||
        hashParams.get('error_description') ||
        queryParams.get('error') ||
        hashParams.get('error');

      if (oauthError) {
        if (active) {
          setAuthError(`Falha na autenticação: ${decodeURIComponent(oauthError.replace(/\+/g, ' '))}`);
          window.history.replaceState({}, document.title, window.location.pathname);
          setCheckingSession(false);
          setShowIntro(true);
        }
        return;
      }

      // 1) Fluxo PKCE (?code=...)
      const authCode = queryParams.get('code');
      if (authCode) {
        try {
          if (!SUPABASE_ANON_KEY) {
            throw new Error('VITE_SUPABASE_ANON_KEY não configurada neste ambiente.');
          }
          const codeVerifier = localStorage.getItem(STORAGE_PKCE_KEY);
          if (!codeVerifier) {
            throw new Error('Verificador PKCE não encontrado. Tente entrar novamente.');
          }

          const tokenRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=pkce`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: SUPABASE_ANON_KEY,
            },
            body: JSON.stringify({
              auth_code: authCode,
              code_verifier: codeVerifier,
            }),
          });

          const tokenData = await tokenRes.json();
          localStorage.removeItem(STORAGE_PKCE_KEY);
          window.history.replaceState({}, document.title, window.location.pathname);

          if (!tokenRes.ok || !tokenData.access_token) {
            const msg = tokenData.error_description || tokenData.msg || tokenData.error || 'Não foi possível trocar o código OAuth.';
            throw new Error(msg);
          }

          const expiresAt = tokenData.expires_at
            ? tokenData.expires_at * 1000
            : Date.now() + (tokenData.expires_in || 3600) * 1000;

          const newSession = {
            access_token: tokenData.access_token,
            refresh_token: tokenData.refresh_token || '',
            expires_at: expiresAt,
            user: tokenData.user,
          };

          if (active) {
            persistSession(newSession);
            setCheckingSession(false);
            setIntroFinished(true);
          }
          return;
        } catch (err) {
          if (active) {
            setAuthError(`Falha na autenticação: ${err.message}`);
            setCheckingSession(false);
            setShowIntro(true);
          }
          return;
        }
      }

      // 2) Fallback Implicit (#access_token=...)
      const hashAccessToken = hashParams.get('access_token');
      if (hashAccessToken) {
        try {
          if (!SUPABASE_ANON_KEY) {
            throw new Error('VITE_SUPABASE_ANON_KEY não configurada neste ambiente.');
          }
          const userData = await fetchSupabaseUser(hashAccessToken);
          const expiresIn = Number(hashParams.get('expires_in') || 3600);
          const newSession = {
            access_token: hashAccessToken,
            refresh_token: hashParams.get('refresh_token') || '',
            expires_at: Date.now() + expiresIn * 1000,
            user: userData,
          };
          window.history.replaceState({}, document.title, window.location.pathname);
          if (active) {
            persistSession(newSession);
            setCheckingSession(false);
            setIntroFinished(true);
          }
          return;
        } catch (err) {
          window.history.replaceState({}, document.title, window.location.pathname);
          if (active) {
            setAuthError(`Falha na autenticação: ${err.message}`);
            setCheckingSession(false);
            setShowIntro(true);
          }
          return;
        }
      }

      // 3) Verifica sessão salva no localStorage (com refresh automático se expirada)
      try {
        const raw = localStorage.getItem(STORAGE_SESSION_KEY);
        if (raw && SUPABASE_ANON_KEY) {
          let stored = JSON.parse(raw);

          if (stored.expires_at && Date.now() > stored.expires_at - 60000 && stored.refresh_token) {
            const refreshRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: SUPABASE_ANON_KEY,
              },
              body: JSON.stringify({ refresh_token: stored.refresh_token }),
            });
            if (refreshRes.ok) {
              const refreshed = await refreshRes.json();
              stored = {
                access_token: refreshed.access_token,
                refresh_token: refreshed.refresh_token || stored.refresh_token,
                expires_at: refreshed.expires_at
                  ? refreshed.expires_at * 1000
                  : Date.now() + (refreshed.expires_in || 3600) * 1000,
                user: refreshed.user || stored.user,
              };
            }
          }

          if (stored.access_token) {
            const validatedUser = await fetchSupabaseUser(stored.access_token);
            const verifiedSession = { ...stored, user: validatedUser };
            if (active) {
              persistSession(verifiedSession);
              setCheckingSession(false);
              setIntroFinished(true);
            }
            return;
          }
        }
      } catch {
        persistSession(null);
      }

      // Nenhuma sessão ativa -> exibe intro cinematográfica e tela de login
      if (active) {
        setCheckingSession(false);
        setShowIntro(true);
      }
    }

    bootstrapAuth();
    return () => {
      active = false;
    };
  }, [fetchSupabaseUser, persistSession]);

  /**
   * Inicia o login real com Discord via Supabase Auth (PKCE S256)
   */
  const startDiscordLogin = async () => {
    setAuthError('');

    if (!SUPABASE_ANON_KEY) {
      setAuthError(
        'A variável VITE_SUPABASE_ANON_KEY não está disponível neste preview isolado. No deploy da Vercel (vexora-pins.vercel.app), ela é carregada automaticamente para autenticar com o Discord.'
      );
      return;
    }

    try {
      setAuthLoading(true);
      const { verifier, challenge } = await generatePkcePair();
      localStorage.setItem(STORAGE_PKCE_KEY, verifier);

      const redirectTo = encodeURIComponent(window.location.origin);
      const authorizeUrl =
        `${SUPABASE_URL}/auth/v1/authorize` +
        `?provider=discord` +
        `&redirect_to=${redirectTo}` +
        `&code_challenge=${encodeURIComponent(challenge)}` +
        `&code_challenge_method=s256`;

      if (window.top && window.top !== window.self) {
        window.top.location.href = authorizeUrl;
      } else {
        window.location.assign(authorizeUrl);
      }
    } catch (err) {
      setAuthLoading(false);
      setAuthError(`Não foi possível iniciar o login com Discord: ${err.message}`);
    }
  };

  /**
   * Logout real no Supabase + limpeza da sessão local
   */
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      if (session?.access_token && SUPABASE_ANON_KEY) {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${session.access_token}`,
          },
        });
      }
    } catch {
      // Logout local prossegue mesmo se a chamada de rede falhar
    } finally {
      persistSession(null);
      setLoggingOut(false);
      setIntroFinished(true);
      setShowIntro(false);
    }
  };

  const discordProfile = useMemo(() => extractDiscordProfile(session?.user), [session]);

  // Se autenticado, renderiza o feed completo do Vexora Pins
  if (session && discordProfile) {
    return (
      <AuthenticatedFeed
        profile={discordProfile}
        onLogout={handleLogout}
        loggingOut={loggingOut}
      />
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#080808] text-[#FAFAFA] font-['Plus_Jakarta_Sans','Inter',sans-serif] overflow-x-hidden selection:bg-[#E60023]/30 selection:text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        @keyframes vexoraDriftUp {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(0, -50%, 0); }
        }
        @keyframes vexoraDriftDown {
          0% { transform: translate3d(0, -50%, 0); }
          100% { transform: translate3d(0, 0, 0); }
        }
        @keyframes vexoraDrawLine {
          0% { transform: scaleY(0); opacity: 0; }
          100% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes vexoraBreathe {
          0%, 100% { transform: scale(0.96); opacity: 0.78; }
          50% { transform: scale(1.06); opacity: 1; }
        }

        .vexora-drift-up {
          will-change: transform;
          animation: vexoraDriftUp linear infinite;
        }
        .vexora-drift-down {
          will-change: transform;
          animation: vexoraDriftDown linear infinite;
        }
        .vexora-draw-line {
          animation: vexoraDrawLine 480ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .vexora-breathe {
          animation: vexoraBreathe 3.2s ease-in-out infinite;
        }
        .vexora-film-grain {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* 1. INTRO CINEMATOGRÁFICA */}
      {showIntro && <CinematicIntro runKey={introKey} onComplete={handleIntroComplete} />}

      {/* 2. GRID MASONRY ANIMADO DE FUNDO (48 FOTOS ÚNICAS) */}
      <MasonryBackground isRevealed={introFinished && !checkingSession} />

      {/* 3. CONTEÚDO DA TELA DE LOGIN */}
      <div className="relative z-10 min-h-screen flex flex-col justify-between px-4 sm:px-8 py-5 sm:py-6">
        {/* Header minimalista com Replay Intro */}
        <header
          className={`w-full max-w-7xl mx-auto flex items-center justify-between transition-all duration-700 ease-out ${
            introFinished ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <VexoraLogo size={28} className="w-7 h-7 shadow-[0_0_20px_rgba(230,0,35,0.35)] rounded-lg" />
            <span className="text-sm font-semibold tracking-[-0.02em] text-[#FAFAFA]/90">
              Vexora <span className="text-[#E60023]">Pins</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleReplayIntro}
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] backdrop-blur-md transition-all duration-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 transition-transform duration-500 group-hover:-rotate-180" />
            <span>Replay Intro</span>
          </button>
        </header>

        {/* Card Central de Login */}
        <main className="flex-1 flex items-center justify-center py-8">
          <div
            className={`relative w-full max-w-[420px] rounded-3xl p-7 sm:p-9 transition-all duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
              introFinished
                ? 'opacity-100 translate-y-0 scale-100'
                : 'opacity-0 translate-y-8 scale-[0.97]'
            }`}
            style={{
              backgroundColor: 'rgba(12, 12, 15, 0.80)',
              backdropFilter: 'blur(28px)',
              WebkitBackdropFilter: 'blur(28px)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              boxShadow:
                '0 30px 90px -20px rgba(0, 0, 0, 0.92), inset 0 1px 0 0 rgba(230, 0, 35, 0.35)',
            }}
          >
            {/* Linha luminosa carmesim superior */}
            <div
              className="absolute inset-x-10 top-0 h-[1px] pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(230,0,35,0.85) 50%, transparent 100%)',
              }}
            />

            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="absolute -inset-2 rounded-3xl bg-[#E60023]/25 blur-xl pointer-events-none" />
                <VexoraLogo size={54} className="relative w-14 h-14" />
              </div>

              <h1 className="text-2xl sm:text-[26px] font-bold tracking-[-0.03em] text-[#FAFAFA] leading-tight">
                Vexora <span className="text-[#E60023]">Pins</span>
              </h1>
              <p className="mt-2.5 text-sm text-[#A1A1AA] leading-relaxed max-w-[300px]">
                Descubra, salve e organize referências visuais.
              </p>

              {/* Banner de erro inline (OAuth ou env var ausente) */}
              {authError && (
                <div className="mt-5 w-full flex items-start gap-2.5 text-left px-3.5 py-3 rounded-2xl bg-[#E60023]/12 border border-[#E60023]/35 text-xs text-red-200">
                  <AlertCircle className="w-4 h-4 text-[#E60023] flex-shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{authError}</span>
                </div>
              )}

              {/* CTA Principal: Continuar com Discord */}
              <button
                type="button"
                onClick={startDiscordLogin}
                disabled={authLoading || checkingSession}
                className="mt-7 w-full relative group flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl font-semibold text-sm sm:text-[15px] text-white bg-[#5865F2] hover:bg-[#4956E5] active:scale-[0.99] border border-white/15 shadow-[0_10px_30px_-8px_rgba(88,101,242,0.65)] hover:shadow-[0_14px_36px_-8px_rgba(230,0,35,0.45)] transition-all duration-200 disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
              >
                {authLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Conectando ao Discord...</span>
                  </>
                ) : (
                  <>
                    <DiscordIcon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                    <span>Continuar com Discord</span>
                  </>
                )}
              </button>

              <div className="w-full flex items-center gap-3 my-6">
                <div className="h-[1px] flex-1 bg-white/[0.07]" />
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#A1A1AA]/70">
                  Autenticação Real
                </span>
                <div className="h-[1px] flex-1 bg-white/[0.07]" />
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-[#A1A1AA]">
                <ShieldCheck className="w-4 h-4 text-[#E60023]" />
                <span>Discord OAuth2 + Supabase PKCE</span>
              </div>
            </div>
          </div>
        </main>

        {/* Footer Developer Hz */}
        <footer
          className={`w-full flex items-center justify-center pt-2 transition-all duration-700 delay-150 ${
            introFinished ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 border border-white/[0.06] backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E60023] shadow-[0_0_8px_rgba(230,0,35,0.9)]" />
            <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#A1A1AA]">
              Developer <span className="text-[#FAFAFA]">Hz</span>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
```
