import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Eye, EyeOff, MessageCircle, Heart, Send, Plus,
  Search, Compass, Bell, UserRound, LogOut, MoreHorizontal, Sparkles, X
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "./lib/supabase.js";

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

  function submit(e) {
    e.preventDefault();
    onSubmit({ username: username.trim().toLowerCase(), password, mode });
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
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>Entrar</button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>Criar conta</button>
        </div>
        <form onSubmit={submit} className="auth-form">
          <label>Nome de usuário</label>
          <div className="field-wrap"><span className="field-prefix">@</span><input value={username} onChange={e => setUsername(e.target.value)} placeholder="seuusuario" autoComplete="username" minLength={3} maxLength={20} required /></div>
          <label>Senha</label>
          <div className="field-wrap"><input value={password} onChange={e => setPassword(e.target.value)} placeholder="Sua senha" type={showPassword ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} minLength={8} maxLength={72} required /><button type="button" className="visibility-button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
          {mode === "register" && <p className="field-hint">Use pelo menos 8 caracteres. Não haverá recuperação de senha.</p>}
          {error && <div className="auth-error"><X size={15} />{error}</div>}
          <button className="primary-button auth-submit" disabled={busy || !isSupabaseConfigured}>{busy ? "Aguarde..." : mode === "register" ? "Criar conta" : "Entrar"} <ArrowRight size={17} /></button>
          {!isSupabaseConfigured && <div className="auth-error">Configuração do servidor pendente. O cadastro ainda não está disponível.</div>}
        </form>
        <p className="auth-switch">{mode === "register" ? "Já tem uma conta?" : "Ainda não tem uma conta?"} <button onClick={() => setMode(mode === "register" ? "login" : "register")}>{mode === "register" ? "Entrar" : "Cadastre-se"}</button></p>
      </section>
      <span className="auth-legal">Ao continuar, você concorda em respeitar a comunidade.</span>
    </main>
  );
}

function Feed({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState("");
  const [liked, setLiked] = useState([]);
  const [active, setActive] = useState("Para você");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);

  const username = profile?.username || user.user_metadata?.username || user.email?.split("@")[0] || "usuario";
  const visible = useMemo(() => posts.filter(p => (p.content + p.username + p.topic).toLowerCase().includes(search.toLowerCase())), [posts, search]);

  async function loadFeed() {
    setLoading(true);
    const [{ data: myProfile }, { data: postRows, error: postError }] = await Promise.all([
      supabase.from("papo_profiles").select("username,display_name,avatar_url,bio").eq("user_id", user.id).maybeSingle(),
      supabase.from("papo_posts").select("id,user_id,content,topic,created_at").order("created_at", { ascending: false }).limit(60),
    ]);
    if (myProfile) setProfile(myProfile);
    if (postError) {
      setNotice("Não foi possível carregar as publicações.");
      setLoading(false);
      return;
    }
    const ids = [...new Set((postRows || []).map(p => p.user_id))];
    const [profilesRes, likesRes, commentsRes, myLikesRes] = ids.length ? await Promise.all([
      supabase.from("papo_profiles").select("user_id,username,display_name,avatar_url").in("user_id", ids),
      supabase.from("papo_likes").select("post_id").in("post_id", (postRows || []).map(p => p.id)),
      supabase.from("papo_comments").select("post_id").in("post_id", (postRows || []).map(p => p.id)),
      supabase.from("papo_likes").select("post_id").eq("user_id", user.id).in("post_id", (postRows || []).map(p => p.id)),
    ]) : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];
    const profileMap = new Map((profilesRes.data || []).map(p => [p.user_id, p]));
    const likeCounts = new Map();
    (likesRes.data || []).forEach(x => likeCounts.set(x.post_id, (likeCounts.get(x.post_id) || 0) + 1));
    const commentCounts = new Map();
    (commentsRes.data || []).forEach(x => commentCounts.set(x.post_id, (commentCounts.get(x.post_id) || 0) + 1));
    setLiked((myLikesRes.data || []).map(x => x.post_id));
    setPosts((postRows || []).map(p => {
      const author = profileMap.get(p.user_id);
      const name = author?.display_name || author?.username || "usuário";
      return { ...p, username: name, handle: "@" + (author?.username || "usuario"), avatar: (name[0] || "?").toUpperCase(), avatarUrl: author?.avatar_url, likes: likeCounts.get(p.id) || 0, comments: commentCounts.get(p.id) || 0 };
    }));
    setLoading(false);
  }

  useEffect(() => { loadFeed(); }, [user.id]);

  async function publish() {
    const content = draft.trim();
    if (!content || publishing) return;
    setPublishing(true);
    const { error } = await supabase.from("papo_posts").insert({ user_id: user.id, content, topic: "Geral" });
    setPublishing(false);
    if (error) { setNotice("Não foi possível publicar. Tente novamente."); return; }
    setDraft("");
    setNotice("Publicação enviada.");
    await loadFeed();
    window.setTimeout(() => setNotice(""), 2500);
  }

  async function toggleLike(post) {
    const wasLiked = liked.includes(post.id);
    setLiked(current => wasLiked ? current.filter(id => id !== post.id) : [...current, post.id]);
    setPosts(current => current.map(p => p.id === post.id ? { ...p, likes: p.likes + (wasLiked ? -1 : 1) } : p));
    const result = wasLiked
      ? await supabase.from("papo_likes").delete().eq("post_id", post.id).eq("user_id", user.id)
      : await supabase.from("papo_likes").insert({ post_id: post.id, user_id: user.id });
    if (result.error) { await loadFeed(); setNotice("Não foi possível atualizar a curtida."); }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <nav className="side-nav">
          <button className="selected"><Compass size={19} /> Início</button>
          <button onClick={() => setActive("Explorar")}><Search size={19} /> Explorar</button>
          <button onClick={() => setNotice("As notificações estarão disponíveis em uma próxima atualização.")}><Bell size={19} /> Notificações</button>
          <button onClick={() => setNotice("Edição de perfil estará disponível em uma próxima atualização.")}><UserRound size={19} /> Perfil</button>
        </nav>
        <div className="sidebar-bottom"><div className="mini-profile"><div className="avatar lavender">{username[0]?.toUpperCase()}</div><div><strong>{username}</strong><span>@{username}</span></div><button onClick={onLogout} aria-label="Sair"><LogOut size={17} /></button></div></div>
      </aside>
      <main className="feed-main">
        <header className="feed-header"><div><span className="eyebrow">SEU ESPAÇO</span><h1>Início</h1></div><div className="mobile-brand"><Brand small /></div><div className="header-search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar no Papo" /></div></header>
        <div className="feed-tabs">{["Para você", "Seguindo", "Recentes"].map(t => <button key={t} className={active === t ? "active" : ""} onClick={() => setActive(t)}>{t}</button>)}</div>
        <section className="composer">
          <div className="avatar lavender">{username[0]?.toUpperCase()}</div>
          <div className="composer-body"><textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="O que está passando pela sua cabeça?" maxLength={500} /><div className="composer-actions"><span>{draft.length}/500</span><button className="post-button" onClick={publish} disabled={!draft.trim() || publishing}><Plus size={16} /> {publishing ? "Enviando..." : "Publicar"}</button></div></div>
        </section>
        {notice && <div className="toast">{notice}</div>}
        <section className="post-list">
          {loading ? <div className="empty-state">Carregando conversas...</div> : visible.map(post => <article className="post" key={post.id}>
            {post.avatarUrl ? <img className="avatar" src={post.avatarUrl} alt="" /> : <div className="avatar lavender">{post.avatar}</div>}
            <div className="post-content">
              <div className="post-meta"><strong>{post.username}</strong><span>{post.handle}</span><i>·</i><span>{new Date(post.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span><button aria-label="Mais opções"><MoreHorizontal size={19} /></button></div>
              <p>{post.content}</p>
              <span className="topic-pill">{post.topic}</span>
              <div className="post-actions"><button className={liked.includes(post.id) ? "liked" : ""} onClick={() => toggleLike(post)}><Heart size={17} fill={liked.includes(post.id) ? "currentColor" : "none"} /> {post.likes}</button><button onClick={() => setNotice("Comentários serão liberados na próxima atualização.")}><MessageCircle size={17} /> {post.comments}</button><button onClick={() => navigator.clipboard?.writeText(window.location.href + "#post-" + post.id)} aria-label="Compartilhar"><Send size={16} /></button></div>
            </div>
          </article>)}
          {!loading && visible.length === 0 && <div className="empty-state">{search ? "Nenhuma publicação encontrada." : "Ainda não há publicações. Comece a conversa."}</div>}
        </section>
      </main>
      <aside className="right-rail"><div className="rail-card"><span className="eyebrow">PAPO</span><h3>Um espaço para conversar</h3><p style={{ color: "#858392", fontSize: 11, lineHeight: 1.6 }}>Compartilhe ideias, conheça pessoas e participe das conversas.</p></div><div className="rail-note"><Sparkles size={16} /> Um bom papo pode começar com qualquer coisa.</div></aside>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState(() => sessionStorage.getItem("papo_intro_seen") ? "auth" : "intro");
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) { setCheckingSession(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setCheckingSession(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  function continueIntro() {
    sessionStorage.setItem("papo_intro_seen", "1");
    setScreen("auth");
  }

  async function submitAuth({ username, password, mode: action }) {
    setError("");
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      setError("Use de 3 a 20 caracteres: letras, números ou _.");
      return;
    }
    if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
      setError("A senha deve ter entre 8 e 72 bytes.");
      return;
    }
    if (!isSupabaseConfigured) {
      setError("Servidor ainda não configurado nesta versão.");
      return;
    }
    setBusy(true);
    try {
      const email = username + "@papo.invalid";
      if (action === "register") {
        const { data, error: registerError } = await supabase.functions.invoke("papo-register", { body: { username, password } });
        if (registerError || data?.error) throw new Error(data?.error || registerError.message || "Não foi possível criar a conta.");
      }
      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      if (loginError) throw new Error(action === "register" ? "Conta criada, mas não foi possível entrar. Tente fazer login." : "Usuário ou senha incorretos.");
      sessionStorage.setItem("papo_intro_seen", "1");
    } catch (e) {
      setError(e.message || "Ocorreu um erro. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setMode("login");
    setError("");
    setScreen("auth");
  }

  if (checkingSession) return <main className="intro-screen"><Brand /><div className="empty-state">Carregando...</div></main>;
  if (user) return <Feed user={user} onLogout={logout} />;
  if (screen === "intro") return <Intro onContinue={continueIntro} />;
  return <Auth mode={mode} setMode={m => { setMode(m); setError(""); }} onSubmit={submitAuth} error={error} busy={busy} />;
}
