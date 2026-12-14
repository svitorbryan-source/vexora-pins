import { useState } from "react";
import {
  ArrowRight, Eye, EyeOff, MessageCircle, Heart, Send, Plus,
  Search, Compass, Bell, UserRound, LogOut, ImagePlus, MoreHorizontal,
  Sparkles, X
} from "lucide-react";

const demoPosts = [
  {
    id: 1, user: "marina", handle: "@marina", time: "há 12 min",
    avatar: "M", tone: "lavender",
    text: "Qual música vocês conseguem ouvir 100 vezes sem enjoar?",
    topic: "Música", likes: 28, comments: 14,
  },
  {
    id: 2, user: "caio", handle: "@caio", time: "há 38 min",
    avatar: "C", tone: "blue",
    text: "Às vezes a melhor parte de conhecer um lugar novo é não ter nenhum plano.",
    topic: "Cotidiano", likes: 19, comments: 6,
  },
  {
    id: 3, user: "bia", handle: "@bia", time: "há 1 h",
    avatar: "B", tone: "pink",
    text: "Me indiquem um filme que começa normal e termina fazendo você repensar tudo.",
    topic: "Filmes", likes: 42, comments: 21,
  },
];

function Brand({ small = false }) {
  return <div className={`brand ${small ? "brand-small" : ""}`}><span className="brand-mark">p.</span><span>papo</span></div>;
}

function Intro({ onContinue }) {
  return (
    <main className="intro-screen">
      <div className="intro-glow" />
      <Brand />
      <div className="intro-center">
        <div className="intro-orbit"><MessageCircle size={31} strokeWidth={1.6} /></div>
        <h1>As conversas<br /><span>começam aqui.</span></h1>
        <p>Um lugar para trocar ideias.</p>
        <button className="primary-button intro-button" onClick={onContinue}>Continuar <ArrowRight size={17} /></button>
      </div>
      <span className="intro-foot">PAPO · CONECTE-SE</span>
    </main>
  );
}

function Auth({ mode, setMode, onSubmit, error, busy }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);

  function submit(e) {
    e.preventDefault();
    onSubmit({ username: username.trim(), password, mode });
  }

  return (
    <main className="auth-screen">
      <div className="auth-top"><Brand small /><span className="auth-top-note">Sua comunidade, suas conversas.</span></div>
      <section className="auth-card">
        <div className="auth-heading">
          <span className="eyebrow">{mode === "register" ? "COMECE POR AQUI" : "BEM-VINDO DE VOLTA"}</span>
          <h1>{mode === "register" ? "Crie sua conta." : "Entre no Papo."}</h1>
          <p>{mode === "register" ? "Escolha seu usuário e uma senha." : "Continue de onde a conversa parou."}</p>
        </div>
        <div className="auth-tabs">
          <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Entrar</button>
          <button className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Criar conta</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          <label>Nome de usuário</label>
          <div className="field-wrap"><span className="field-prefix">@</span><input value={username} onChange={e => setUsername(e.target.value)} placeholder="seuusuario" autoComplete="username" minLength={3} maxLength={20} required /></div>
          <label>Senha</label>
          <div className="field-wrap"><input value={password} onChange={e => setPassword(e.target.value)} placeholder="Sua senha" type={showPassword ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={8} required /><button type="button" className="visibility-button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
          {mode === "register" && <p className="field-hint">Use pelo menos 8 caracteres. Não haverá recuperação de senha.</p>}
          {error && <div className="auth-error"><X size={15} />{error}</div>}
          <button className="primary-button auth-submit" disabled={busy}>{busy ? "Aguarde..." : mode === "register" ? "Criar conta" : "Entrar"} <ArrowRight size={17} /></button>
        </form>
        <p className="auth-switch">{mode === "register" ? "Já tem uma conta?" : "Ainda não tem uma conta?"} <button onClick={() => setMode(mode === "register" ? "login" : "register")}>{mode === "register" ? "Entrar" : "Cadastre-se"}</button></p>
      </section>
      <span className="auth-legal">Ao continuar, você concorda em respeitar a comunidade.</span>
    </main>
  );
}

function Feed({ onLogout }) {
  const [posts, setPosts] = useState(demoPosts);
  const [draft, setDraft] = useState("");
  const [liked, setLiked] = useState([]);
  const [active, setActive] = useState("Para você");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const visible = posts.filter(p => (p.text + p.user + p.topic).toLowerCase().includes(search.toLowerCase()));

  function publish() {
    if (!draft.trim()) return;
    setPosts([{ id: Date.now(), user: "voce", handle: "@voce", time: "agora", avatar: "V", tone: "lavender", text: draft.trim(), topic: "Geral", likes: 0, comments: 0 }, ...posts]);
    setDraft("");
    setNotice("Publicação adicionada nesta prévia.");
    setTimeout(() => setNotice(""), 2600);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <nav className="side-nav">
          <button className="selected"><Compass size={19} /> Início</button>
          <button onClick={() => setActive("Explorar")}><Search size={19} /> Explorar</button>
          <button onClick={() => setNotice("As notificações estarão disponíveis na próxima etapa.")}><Bell size={19} /> Notificações</button>
          <button onClick={() => setNotice("O perfil estará disponível na próxima etapa.")}><UserRound size={19} /> Perfil</button>
        </nav>
        <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar lavender">V</div><div><strong>voce</strong><span>@voce</span></div><button onClick={onLogout} aria-label="Sair"><LogOut size={17} /></button></div></div>
      </aside>
      <main className="feed-main">
        <header className="feed-header"><div><span className="eyebrow">SEU ESPAÇO</span><h1>Início</h1></div><div className="mobile-brand"><Brand small /></div><div className="header-search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar no Papo" /></div></header>
        <div className="feed-tabs">{["Para você", "Seguindo", "Recentes"].map(t => <button key={t} className={active === t ? "active" : ""} onClick={() => setActive(t)}>{t}</button>)}</div>
        <section className="composer">
          <div className="avatar lavender">V</div>
          <div className="composer-body"><textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="O que está passando pela sua cabeça?" maxLength={500} /><div className="composer-actions"><span>{draft.length}/500</span><button className="post-button" onClick={publish} disabled={!draft.trim()}><Plus size={16} /> Publicar</button></div></div>
        </section>
        {notice && <div className="toast">{notice}</div>}
        <section className="post-list">
          {visible.map(post => <article className="post" key={post.id}>
            <div className={`avatar ${post.tone}`}>{post.avatar}</div>
            <div className="post-content">
              <div className="post-meta"><strong>{post.user}</strong><span>{post.handle}</span><i>·</i><span>{post.time}</span><button aria-label="Mais opções"><MoreHorizontal size={19} /></button></div>
              <p>{post.text}</p>
              <span className="topic-pill">{post.topic}</span>
              <div className="post-actions"><button className={liked.includes(post.id) ? "liked" : ""} onClick={() => setLiked(a => a.includes(post.id) ? a.filter(x => x !== post.id) : [...a, post.id])}><Heart size={17} fill={liked.includes(post.id) ? "currentColor" : "none"} /> {post.likes + (liked.includes(post.id) ? 1 : 0)}</button><button><MessageCircle size={17} /> {post.comments}</button><button><Send size={16} /></button></div>
            </div>
          </article>)}
          {visible.length === 0 && <div className="empty-state">Nenhuma publicação encontrada.</div>}
        </section>
      </main>
      <aside className="right-rail"><div className="rail-card"><span className="eyebrow">EM ALTA</span><h3>Conversas do momento</h3>{["Música que marcou você", "Filmes para ver no fim de semana", "Pequenas coisas do dia"].map((x, i) => <button key={x} className="trend-row" onClick={() => setSearch(x.split(" ")[0])}><span>0{i + 1}</span>{x}<ArrowRight size={15} /></button>)}</div><div className="rail-note"><Sparkles size={16} /> Um bom papo pode começar com qualquer coisa.</div></aside>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState(() => sessionStorage.getItem("papo_intro_seen") ? "auth" : "intro");
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  function continueIntro() {
    sessionStorage.setItem("papo_intro_seen", "1");
    setScreen("auth");
  }

  async function submitAuth({ username, password, mode: action }) {
    setError("");
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setError("Use de 3 a 20 caracteres: letras, números ou _.");
      return;
    }
    if (password.length < 8) {
      setError("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    setBusy(true);
    await new Promise(resolve => setTimeout(resolve, 350));
    setBusy(false);
    setError("A autenticação ainda está sendo conectada ao servidor. Nenhuma senha foi armazenada.");
  }

  if (screen === "intro") return <Intro onContinue={continueIntro} />;
  if (signedIn) return <Feed onLogout={() => setSignedIn(false)} />;
  return <Auth mode={mode} setMode={m => { setMode(m); setError(""); }} onSubmit={submitAuth} error={error} busy={busy} />;
}
