"use client";

function getApiOrigin() {
  if (typeof window === "undefined") return "https://kivora-kavyas-projects-0c497e61.vercel.app";
  return window.location.hostname === "localhost"
    ? "https://kivora-kavyas-projects-0c497e61.vercel.app"
    : window.location.origin;
}
async function apiFetch(path: string, init?: RequestInit) {
  return fetch(new URL(path, getApiOrigin()).toString(), { ...init, credentials: "include" });
}

import { useEffect, useMemo, useRef, useState } from "react";

type Task = {
  id: string;
  title: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  due: string;
  done: boolean;
};
type Note = { id: string; content: string };
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const initialTasks: Task[] = [];

const demoTaskIds = new Set(["t1", "t2", "t3", "t4"]);

const navItems = [
  ["⌂", "Home"], ["▤", "Tasks"], ["◷", "Planner"], ["▥", "Analytics"], ["◉", "Focus Mode"], ["▧", "Library"], ["⚙", "Settings"]
];

function dateLabel() {
  return new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
}


function AuthScreen({ onGuest, onAuthenticated }: { onGuest: () => void; onAuthenticated: () => void }) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("authError") === "verification") {
      setMessage("Email verification could not be completed. Request a fresh confirmation email and try again.");
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  async function submitAuth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await apiFetch("/api/auth/" + (mode === "signup" ? "signup" : "signin"), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Authentication failed. Please try again.");
      setMessage(data.message || "Authentication successful.");
      if (!data.needsEmailConfirmation) onAuthenticated();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to connect. Please try again.");
    } finally { setBusy(false); }
  }

  async function resendVerification() {
    if (!email || !email.includes("@")) {
      setMessage("Enter your email address first.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const response = await apiFetch("/api/auth/resend", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to resend verification email.");
      setMessage(data.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to resend verification email.");
    } finally { setBusy(false); }
  }

  async function recoverPassword() {
    setBusy(true);
    setMessage("");
    try {
      const response = await apiFetch("/api/auth/recover", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send recovery email.");
      setMessage(data.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send recovery email.");
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-shell">
      <div className="auth-stars" aria-hidden="true" />
      <div className="auth-orbit orbit-one" aria-hidden="true"><span /></div>
      <div className="auth-orbit orbit-two" aria-hidden="true"><span /></div>
      <div className="auth-planet planet-lilac" aria-hidden="true" />
      <div className="auth-planet planet-coral" aria-hidden="true" />
      <div className="auth-planet planet-blue" aria-hidden="true" />
      <div className="auth-layout">
        <section className="auth-story">
          <a className="auth-brand" href="#" aria-label="Kivora"><span className="brand-mark">k</span>kivora</a>
          <div className={focused ? "cosmic-mascot looking-away" : "cosmic-mascot"} aria-label="A friendly planet mascot">
            <div className="mascot-ring" />
            <div className="mascot-body">
              <span className="mascot-blush blush-left" /><span className="mascot-blush blush-right" />
              <div className="mascot-eyes"><i><b /></i><i><b /></i></div>
              <span className="mascot-smile" /><span className="mascot-shine" />
            </div>
            <span className="mascot-spark spark-a">✦</span><span className="mascot-spark spark-b">✧</span>
          </div>
          <p className="auth-kicker">YOUR SPACE TO MAKE PROGRESS</p>
          <h1>Big plans.<br /><em>Clear orbit.</em></h1>
          <p className="auth-description">Bring your ideas into focus, give them a place in your day, and move forward one deliberate step at a time.</p>
          <div className="auth-proof"><span className="proof-dot" /> A calmer way to plan your next move</div>
        </section>
        <section className="auth-card">
          <div className="auth-card-top"><span className="auth-mini-mark">✦</span><span>WELCOME TO KIVORA</span></div>
          <h2>{mode === "signup" ? "Create your space" : "Good to see you again"}</h2>
          <p className="auth-card-sub">{mode === "signup" ? "Start shaping a plan that feels like yours." : "Sign in to return to your plans."}</p>
          <div className="auth-switch" role="tablist" aria-label="Authentication mode">
            <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "chosen" : ""} onClick={() => { setMode("signin"); setMessage(""); }}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "chosen" : ""} onClick={() => { setMode("signup"); setMessage(""); }}>Create account</button>
          </div>
          <form className="auth-form" onSubmit={submitAuth}>
            {mode === "signup" && <label>Your name<input value={name} onChange={e => setName(e.target.value)} placeholder="How should we call you?" autoComplete="name" required /></label>}
            <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label>
            <label>Password<div className="password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} placeholder="At least 8 characters" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required /><button type="button" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div></label>
            {mode === "signin" && <button className="auth-forgot" type="button" onClick={recoverPassword} disabled={busy}>Forgot password?</button>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create my account" : "Sign in"} <span>↗</span></button>
          </form>
          {mode === "signup" && <button className="auth-forgot" type="button" onClick={resendVerification} disabled={busy}>Resend verification email</button>}
          {message && <p className="auth-message" role="status">{message}</p>}
          <div className="auth-divider"><span /> OR <span /></div>
          <button className="guest-button" type="button" onClick={onGuest}>Explore the workspace as a guest <span>→</span></button>
          <p className="auth-terms">Your account is secured by Supabase authentication. Never share your password with anyone.</p>
        </section>
      </div>
      <div className="auth-footer"><span>© KIVORA</span><span>MAKE SPACE FOR WHAT MATTERS</span><span>BUILT FOR YOUR NEXT CHAPTER</span></div>
    </main>
  );
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeNav, setActiveNav] = useState("Home");
  const [focusSeconds, setFocusSeconds] = useState(1500);
  const [focusDuration, setFocusDuration] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("25");
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusEndsAt, setFocusEndsAt] = useState<number | null>(null);
  const [focusTaskId, setFocusTaskId] = useState("");
  const [ringtone, setRingtone] = useState("soft-chime");
  const [ringtoneVolume, setRingtoneVolume] = useState(70);
  const [customRingtoneUrl, setCustomRingtoneUrl] = useState("");
  const [customRingtoneName, setCustomRingtoneName] = useState("");
  const [focusSessions, setFocusSessions] = useState<Array<{ completedAt: string; minutes: number; taskTitle: string }>>([]);
  const focusAudioRef = useRef<HTMLAudioElement | null>(null);
  const focusAudioContextRef = useRef<AudioContext | null>(null);
  const completedFocusEndRef = useRef<number | null>(null);
  const focusLiveRef = useRef({ tasks, focusTaskId, focusDuration, ringtone, ringtoneVolume, customRingtoneUrl });
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState("");
  const [lightMode, setLightMode] = useState(false);
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Study");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("Medium");
  const [loaded, setLoaded] = useState(false);
  const [showAuth, setShowAuth] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [accountEmail, setAccountEmail] = useState("");
  const [workspaceUserId, setWorkspaceUserId] = useState("");
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudStatus, setCloudStatus] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [networkOnline, setNetworkOnline] = useState(false);
  const [syncRetryToken, setSyncRetryToken] = useState(0);
  const lastSavedSignatureRef = useRef<string | null>(null);
  const workspaceSnapshotRef = useRef({ tasks, notes });
  const syncInFlightRef = useRef(false);
  const workspaceHydratedRef = useRef(false);
  const needsCloudRecoveryRef = useRef(false);

  useEffect(() => {
    const online = () => setNetworkOnline(true);
    const offline = () => setNetworkOnline(false);
    setNetworkOnline(navigator.onLine);
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => { window.removeEventListener("online", online); window.removeEventListener("offline", offline); };
  }, []);

  useEffect(() => {
    let active = true;
    const readTasks = (key: string): Task[] => {
      try { const value = JSON.parse(localStorage.getItem(key) || "[]") as Task[]; return Array.isArray(value) ? value.filter(x => x && typeof x.title === "string" && isUuid(x.id)) : []; } catch { return []; }
    };
    const readNotes = (key: string): Note[] => {
      try { const value = JSON.parse(localStorage.getItem(key) || "[]") as Note[]; return Array.isArray(value) ? value.filter(x => x && isUuid(x.id) && typeof x.content === "string" && !!x.content.trim()) : []; } catch { return []; }
    };
    const signature = (t: Task[], n: Note[]) => JSON.stringify({ tasks: t, notes: n });
    async function bootstrap() {
      const guestTasks = readTasks("kivora-tasks-v1");
      const guestNotes = readNotes("kivora-notes-v1");
      let fallbackUserId = localStorage.getItem("kivora-last-user-v1") || "";
      let fallbackTasks: Task[] = [];
      let fallbackNotes: Note[] = [];
      if (isUuid(fallbackUserId)) {
        workspaceHydratedRef.current = true;
        fallbackTasks = readTasks("kivora-tasks-user-" + fallbackUserId);
        fallbackNotes = readNotes("kivora-notes-user-" + fallbackUserId);
        setTasks(fallbackTasks); setNotes(fallbackNotes); setWorkspaceUserId(fallbackUserId);
        setAccountEmail(localStorage.getItem("kivora-user-email-" + fallbackUserId) || "Offline account");
        lastSavedSignatureRef.current = signature(fallbackTasks, fallbackNotes);
      } else {
        workspaceHydratedRef.current = true;
        setTasks(guestTasks); setNotes(guestNotes); lastSavedSignatureRef.current = signature(guestTasks, guestNotes);
      }
      setLightMode(localStorage.getItem("kivora-light-mode") === "true");
      setLoaded(true);
      try {
        const authResponse = await apiFetch("/api/auth/me", { cache: "no-store" });
        if (!authResponse.ok) throw new Error("Authentication service is unavailable.");
        const authData = await authResponse.json();
        if (!active) return;
        if (authData?.user?.id && isUuid(authData.user.id)) {
          fallbackUserId = authData.user.id;
          workspaceHydratedRef.current = false;
          const email = typeof authData.user.email === "string" ? authData.user.email : "Signed-in account";
          fallbackTasks = readTasks("kivora-tasks-user-" + fallbackUserId);
          fallbackNotes = readNotes("kivora-notes-user-" + fallbackUserId);
          setTasks(fallbackTasks); setNotes(fallbackNotes);
          lastSavedSignatureRef.current = JSON.stringify({ tasks: fallbackTasks, notes: fallbackNotes });
          setWorkspaceUserId(fallbackUserId); setAccountEmail(email);
          localStorage.setItem("kivora-last-user-v1", fallbackUserId);
          localStorage.setItem("kivora-user-email-" + fallbackUserId, email);
          const dirtyKey = "kivora-workspace-dirty-" + fallbackUserId;
          if (localStorage.getItem(dirtyKey) === "1") {
            setTasks(fallbackTasks); setNotes(fallbackNotes);
            lastSavedSignatureRef.current = signature(fallbackTasks, fallbackNotes);
            workspaceHydratedRef.current = true;
            setCloudStatus("Pending changes will sync when connected"); setShowAuth(false); setCloudReady(true); return;
          }
          setCloudStatus("Loading cloud workspace…");
          const response = await apiFetch("/api/workspace", { cache: "no-store" });
          if (!response.ok) throw new Error("Cloud workspace unavailable. Your local copy is preserved.");
          const remote = await response.json() as { tasks?: Task[]; notes?: Note[] };
          const remoteTasks = Array.isArray(remote.tasks) ? remote.tasks : [];
          const remoteNotes = Array.isArray(remote.notes) ? remote.notes : [];
          const hasLocalWorkspace = fallbackTasks.length > 0 || fallbackNotes.length > 0;
          const localDiffers = JSON.stringify({ tasks: fallbackTasks, notes: fallbackNotes }) !== JSON.stringify({ tasks: remoteTasks, notes: remoteNotes });
          const restoreLocal = hasLocalWorkspace && localDiffers;
          const nextTasks = restoreLocal ? fallbackTasks : remoteTasks;
          const nextNotes = restoreLocal ? fallbackNotes : remoteNotes;
          if (restoreLocal) localStorage.setItem(dirtyKey, "1");
          lastSavedSignatureRef.current = signature(nextTasks, nextNotes);
          workspaceHydratedRef.current = true;
          setTasks(nextTasks); setNotes(nextNotes);
          setCloudStatus(restoreLocal ? "Restored local workspace · syncing…" : "Cloud workspace loaded");
          needsCloudRecoveryRef.current = false;
          setShowAuth(false); setCloudReady(true);
        } else {
          localStorage.removeItem("kivora-last-user-v1");
          workspaceHydratedRef.current = true;
          setWorkspaceUserId(""); setAccountEmail(""); setTasks(guestTasks); setNotes(guestNotes);
          lastSavedSignatureRef.current = signature(guestTasks, guestNotes); needsCloudRecoveryRef.current = false; setCloudReady(true);
        }
      } catch (error) {
        if (!active) return;
        if (isUuid(fallbackUserId)) {
          setWorkspaceUserId(fallbackUserId); setTasks(fallbackTasks); setNotes(fallbackNotes);
          setAccountEmail(localStorage.getItem("kivora-user-email-" + fallbackUserId) || "Offline account");
          setShowAuth(false); setCloudReady(false);
          workspaceHydratedRef.current = true;
          setCloudStatus("Offline · changes are saved on this device");
          needsCloudRecoveryRef.current = true;
          lastSavedSignatureRef.current = signature(fallbackTasks, fallbackNotes);
          setSyncRetryToken(value => value + 1);
        } else {
          setCloudReady(false); setCloudStatus(error instanceof Error ? error.message : "Cloud sync unavailable");
        }
      }
    }
    void bootstrap();
    return () => { active = false; };
  }, []);

  workspaceSnapshotRef.current = { tasks, notes };

  useEffect(() => {
    if (!networkOnline || !workspaceUserId || cloudReady || !needsCloudRecoveryRef.current) return;
    let active = true;
    async function recoverCloud() {
      try {
        const auth = await apiFetch("/api/auth/me", { cache: "no-store" });
        if (!auth.ok) throw new Error("Sign in again to resume cloud sync.");
        const authData = await auth.json();
        if (authData?.user?.id !== workspaceUserId) throw new Error("This local workspace belongs to a different account.");
        const dirtyKey = "kivora-workspace-dirty-" + workspaceUserId;
        if (localStorage.getItem(dirtyKey) !== "1") {
          const response = await apiFetch("/api/workspace", { cache: "no-store" });
          if (!response.ok) throw new Error("Cloud workspace is still unavailable.");
          const remote = await response.json() as { tasks?: Task[]; notes?: Note[] };
          const nextTasks = Array.isArray(remote.tasks) ? remote.tasks : [];
          const nextNotes = Array.isArray(remote.notes) ? remote.notes : [];
          if (active) { lastSavedSignatureRef.current = JSON.stringify({ tasks: nextTasks, notes: nextNotes }); workspaceHydratedRef.current = true; setTasks(nextTasks); setNotes(nextNotes); }
        }
        if (active) { needsCloudRecoveryRef.current = false; setCloudReady(true); setCloudStatus(localStorage.getItem(dirtyKey) === "1" ? "Pending changes · syncing…" : "Cloud workspace restored"); }
      } catch (error) { if (active) setCloudStatus(error instanceof Error ? error.message : "Cloud reconnect failed"); }
    }
    void recoverCloud();
    return () => { active = false; };
  }, [networkOnline, workspaceUserId, cloudReady, syncRetryToken]);

  useEffect(() => {
    if (!loaded || !workspaceHydratedRef.current) return;
    const currentSignature = JSON.stringify({ tasks, notes });
    try {
      localStorage.setItem(workspaceUserId ? "kivora-tasks-user-" + workspaceUserId : "kivora-tasks-v1", JSON.stringify(tasks));
      localStorage.setItem(workspaceUserId ? "kivora-notes-user-" + workspaceUserId : "kivora-notes-v1", JSON.stringify(notes));
      if (workspaceUserId && lastSavedSignatureRef.current !== null && currentSignature !== lastSavedSignatureRef.current) {
        localStorage.setItem("kivora-workspace-dirty-" + workspaceUserId, "1");
        setCloudStatus(networkOnline ? "Changes saved locally · waiting to sync" : "Offline · changes saved on this device");
      }
      lastSavedSignatureRef.current = currentSignature;
    } catch { setCloudStatus("Local storage unavailable. Your changes may not be saved."); }
  }, [tasks, notes, loaded, workspaceUserId, networkOnline]);

  useEffect(() => {
    if (!workspaceUserId || !cloudReady || !networkOnline || syncInFlightRef.current) return;
    const dirtyKey = "kivora-workspace-dirty-" + workspaceUserId;
    if (localStorage.getItem(dirtyKey) !== "1") return;
    const timer = window.setTimeout(async () => {
      if (syncInFlightRef.current || !navigator.onLine) return;
      syncInFlightRef.current = true;
      const snapshot = workspaceSnapshotRef.current;
      const submittedSignature = JSON.stringify(snapshot);
      setCloudStatus("Syncing saved changes…");
      try {
        const taskResponse = await apiFetch("/api/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "tasks", items: snapshot.tasks }) });
        if (!taskResponse.ok) throw new Error("Task changes could not be synchronized.");
        const noteResponse = await apiFetch("/api/workspace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "notes", items: snapshot.notes }) });
        if (!noteResponse.ok) throw new Error("Note changes could not be synchronized.");
        if (JSON.stringify(workspaceSnapshotRef.current) === submittedSignature && localStorage.getItem("kivora-last-user-v1") === workspaceUserId) {
          localStorage.removeItem(dirtyKey); setCloudStatus("All changes synced");
        } else { setCloudStatus("Newer local changes are waiting to sync"); }
      } catch (error) { setCloudStatus((error instanceof Error ? error.message : "Sync failed") + " Your local copy is safe."); }
      finally {
        syncInFlightRef.current = false;
        if (localStorage.getItem(dirtyKey) === "1" && JSON.stringify(workspaceSnapshotRef.current) !== submittedSignature && navigator.onLine) setSyncRetryToken(value => value + 1);
      }
    }, 500);
    return () => window.clearTimeout(timer);
  }, [tasks, notes, workspaceUserId, cloudReady, networkOnline, syncRetryToken]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("kivora-focus-settings-v1") || "{}");
      if (typeof saved.duration === "number" && saved.duration >= 1 && saved.duration <= 240) {
        setFocusDuration(saved.duration); setCustomMinutes(String(saved.duration)); setFocusSeconds(saved.duration * 60);
      }
      if (typeof saved.ringtone === "string") setRingtone(saved.ringtone);
      if (typeof saved.volume === "number") setRingtoneVolume(Math.max(0, Math.min(100, saved.volume)));
      const history = JSON.parse(localStorage.getItem("kivora-focus-history-v1") || "[]");
      if (Array.isArray(history)) setFocusSessions(history.slice(0, 30));
    } catch { /* Ignore invalid local focus settings. */ }
  }, []);

  useEffect(() => {
    localStorage.setItem("kivora-focus-settings-v1", JSON.stringify({ duration: focusDuration, ringtone, volume: ringtoneVolume }));
  }, [focusDuration, ringtone, ringtoneVolume]);

  focusLiveRef.current = { tasks, focusTaskId, focusDuration, ringtone, ringtoneVolume, customRingtoneUrl };
  function stopFocusAudio() {
    if (focusAudioRef.current) { focusAudioRef.current.pause(); focusAudioRef.current.currentTime = 0; focusAudioRef.current = null; }
    if (focusAudioContextRef.current) { void focusAudioContextRef.current.close().catch(() => {}); focusAudioContextRef.current = null; }
  }
  function playFocusRingtone() {
    stopFocusAudio();
    const { ringtone: selected, ringtoneVolume: volume, customRingtoneUrl: customUrl } = focusLiveRef.current;
    if (volume <= 0) return;
    if (selected === "custom") {
      if (!customUrl) return;
      const audio = new Audio(customUrl); audio.volume = volume / 100; focusAudioRef.current = audio;
      void audio.play().catch(() => { focusAudioRef.current = null; });
      audio.onended = () => { if (focusAudioRef.current === audio) focusAudioRef.current = null; };
      return;
    }
    try {
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const context = new AudioContextClass(); focusAudioContextRef.current = context;
      const patterns: Record<string, number[]> = { "soft-chime": [659.25,783.99,987.77], "gentle-bell": [523.25,659.25,783.99,659.25], "deep-pulse": [392,392,523.25] };
      (patterns[selected] || patterns["soft-chime"]).forEach((frequency,index) => {
        const oscillator=context.createOscillator(), gain=context.createGain(), at=context.currentTime+index*.28;
        oscillator.type="sine"; oscillator.frequency.value=frequency;
        gain.gain.setValueAtTime(.0001,at); gain.gain.exponentialRampToValueAtTime(Math.max(.001,volume/100*.18),at+.025); gain.gain.exponentialRampToValueAtTime(.0001,at+.42);
        oscillator.connect(gain); gain.connect(context.destination); oscillator.start(at); oscillator.stop(at+.45);
      });
      window.setTimeout(()=>{if(focusAudioContextRef.current===context)focusAudioContextRef.current=null;void context.close().catch(()=>{});},1800);
    } catch { /* Audio may be unavailable. */ }
  }
  useEffect(() => () => stopFocusAudio(), []);
  useEffect(() => {
    if (!focusRunning || focusEndsAt === null) return;
    const sessionEnd=focusEndsAt;
    const updateRemaining=()=>{
      const remaining=Math.max(0,Math.ceil((sessionEnd-Date.now())/1000)); setFocusSeconds(remaining);
      if(remaining===0 && completedFocusEndRef.current!==sessionEnd){
        completedFocusEndRef.current=sessionEnd; setFocusRunning(false); setFocusEndsAt(null);
        const live=focusLiveRef.current, taskTitle=live.tasks.find(task=>task.id===live.focusTaskId)?.title||"Unassigned focus";
        const session={completedAt:new Date().toISOString(),minutes:live.focusDuration,taskTitle};
        setFocusSessions(current=>{const next=[session,...current].slice(0,30);localStorage.setItem("kivora-focus-history-v1",JSON.stringify(next));return next;});
        playFocusRingtone();
        if("Notification" in window && Notification.permission==="granted") new Notification("Focus session complete",{body:taskTitle+" · "+live.focusDuration+" minutes"});
      }
    };
    updateRemaining(); const timer=window.setInterval(updateRemaining,250); return ()=>window.clearInterval(timer);
  }, [focusRunning, focusEndsAt]);

  function saveNotes(next: Note[]) { setNotes(next); }

  const completed = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const visibleTasks = useMemo(() => tasks.filter(t => filter === "All" || (filter === "Open" ? !t.done : t.done)), [tasks, filter]);

  function addTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setTasks(current => [...current, {
      id: crypto.randomUUID(), title: newTitle.trim(), category: newCategory,
      priority: newPriority, due: "Anytime", done: false
    }]);
    setNewTitle("");
    setShowAdd(false);
  }

  function toggleTask(id: string) {
    setTasks(current => current.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  function removeTask(id: string) {
    setTasks(current => current.filter(t => t.id !== id));
  }

  async function signOut() {
    setSigningOut(true);
    try {
      await apiFetch("/api/auth/signout", { method: "POST" });
      setAccountEmail("");
      setWorkspaceUserId("");
      setCloudReady(true);
      setCloudStatus("");
      localStorage.removeItem("kivora-last-user-v1");
      lastSavedSignatureRef.current = null;
      try {
        const guestTasks = JSON.parse(localStorage.getItem("kivora-tasks-v1") || "[]") as Task[];
        const guestNotes = JSON.parse(localStorage.getItem("kivora-notes-v1") || "[]") as unknown[];
        const nextGuestTasks = Array.isArray(guestTasks) ? guestTasks : [];
        const nextGuestNotes = Array.isArray(guestNotes) ? guestNotes.map(note => typeof note === "string" ? { id: crypto.randomUUID(), content: note } : note as Note) : [];
        setTasks(nextGuestTasks);
        setNotes(nextGuestNotes);
        workspaceHydratedRef.current = true;
        lastSavedSignatureRef.current = JSON.stringify({ tasks: nextGuestTasks, notes: nextGuestNotes });
      } catch { setTasks([]); setNotes([]); }
      setProfileOpen(false);
      setShowAuth(true);
    } finally {
      setSigningOut(false);
    }
  }

  if (showAuth) return <AuthScreen onGuest={() => setShowAuth(false)} onAuthenticated={() => { setShowAuth(false); window.location.reload(); }} />;

  return (
    <main className={lightMode ? "app-shell light-mode" : "app-shell"}>
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Kivora home"><span className="brand-mark">k</span><span>kivora</span></a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(([icon, label]) => (
            <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => setActiveNav(label)}>
              <span className="nav-icon">{icon}</span>{label}
              {label === "Tasks" && <span className="nav-count">{tasks.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">✦</span>
            <p className="tip-title">Make room for focus.</p>
            <p className="tip-copy">A clear plan makes the next step easier to see.</p>
          </div>
          <div className="profile-area">
            {profileOpen && <div className="profile-menu" role="menu">
              <div className="profile-menu-heading">WORKSPACE ACCOUNT</div>
              <strong>{accountEmail || "Guest workspace"}</strong>
              <span className="profile-menu-caption">{accountEmail ? "Signed in to Kivora" : "Using Kivora without an account"}</span>
              <div className="profile-menu-divider" />
              {accountEmail ? <button type="button" role="menuitem" onClick={signOut} disabled={signingOut}>{signingOut ? "Signing out…" : "Sign out"} <span>↗</span></button> : <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); setShowAuth(true); }}>Sign in or create account <span>↗</span></button>}
            </div>}
            <button className="profile-button" type="button" aria-expanded={profileOpen} aria-haspopup="menu" onClick={() => setProfileOpen(value => !value)}>
              <span className="avatar">{accountEmail ? accountEmail.slice(0, 1).toUpperCase() : "G"}</span>
              <span><b>{accountEmail ? "My workspace" : "Guest workspace"}</b><small>{accountEmail ? accountEmail : "Personal planner · Guest"}</small></span>
              <span className="dots">{profileOpen ? "×" : "···"}</span>
            </button>
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <b>{activeNav}</b></div>
          <div className="workspace-connectivity" role="status">{!networkOnline ? "OFFLINE · SAVED ON DEVICE" : workspaceUserId ? (cloudStatus || "CLOUD SYNC READY") : "GUEST · SAVED ON DEVICE"}</div>
          <div className="top-actions"><span className="date-chip">{dateLabel()}</span><button className="icon-button" aria-label="Notifications">♧</button><span className="avatar small-avatar">K</span></div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div className="hero-copy"><p className="eyebrow">YOUR PLANNING SPACE</p><h1>Good {new Date().getHours()<12 ? "morning" : new Date().getHours()<18 ? "afternoon" : "evening"}{accountEmail ? ", " + accountEmail.split("@")[0] : ""}<span>.</span></h1><p className="subheading">Another step closer to what matters.</p></div><div className="hero-mascot" aria-hidden="true"><div className="hero-planet"></div><div className="hero-orbit"></div><div className="hero-robot"><i></i><i></i><b></b></div><span className="hero-star">✦</span></div>
            <button className="primary-button" onClick={() => setShowAdd(true)}><span>＋</span> Add a task</button>
          </section>

          {activeNav === "Home" && <>
          <section className="summary-grid">
            <article className="summary-card progress-card">
              <div className="card-topline"><span className="card-label">PLAN COMPLETION</span><span className="trend">TODAY ↗</span></div>
              <div className="progress-content">
                <div className="progress-ring" style={{ background: `conic-gradient(#9b8cff ${progress * 3.6}deg, #29304a 0deg)` }}><div className="ring-inner"><strong>{progress}%</strong><small>complete</small></div></div>
                <div className="progress-copy"><strong>{completed} <span>/ {tasks.length}</span></strong><p>tasks completed</p><small>{tasks.length - completed} remaining in your plan</small></div>
              </div>
            </article>
            <article className="summary-card">
              <div className="card-topline"><span className="card-label">OPEN PRIORITIES</span><span className="metric-icon violet">⌁</span></div>
              <div className="metric-number">{tasks.filter(t => !t.done && t.priority === "High").length.toString().padStart(2, "0")}</div>
              <p className="metric-caption">High-priority tasks</p><div className="mini-track"><span style={{ width: `${Math.min(100, tasks.filter(t => !t.done && t.priority === "High").length * 25)}%` }} /></div>
            </article>
            <article className="summary-card">
              <div className="card-topline"><span className="card-label">PLANNED CATEGORIES</span><span className="metric-icon mint">▦</span></div>
              <div className="metric-number">{new Set(tasks.map(t => t.category)).size.toString().padStart(2, "0")}</div>
              <p className="metric-caption">Areas in your workspace</p><div className="category-pills">{Array.from(new Set(tasks.map(task => task.category))).slice(0, 3).map(category => <span key={category}>{category}</span>)}</div>
            </article>
            <article className="summary-card">
              <div className="card-topline"><span className="card-label">NEXT UP</span><span className="metric-icon amber">◷</span></div>
              <div className="next-task">{tasks.find(t => !t.done)?.title ?? "All caught up"}</div>
              <p className="metric-caption">Your next open task</p><span className="next-time">{tasks.find(t => !t.done)?.due ?? "✓ Plan complete"}</span>
            </article>
          </section>

          <section className="planning-grid">
            <article className="panel task-panel">
              <div className="panel-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>Today's plan</h2></div><button className="text-button" onClick={() => setShowAdd(true)}>＋ New task</button></div>
              <div className="task-toolbar"><div className="filter-tabs">{["All", "Open", "Done"].map(item => <button key={item} className={filter === item ? "filter-tab selected" : "filter-tab"} onClick={() => setFilter(item)}>{item}</button>)}</div><span className="task-count">{visibleTasks.length} ITEMS</span></div>
              <div className="task-list">
                {visibleTasks.map(task => (
                  <div className={task.done ? "task-row is-done" : "task-row"} key={task.id}>
                    <button className={task.done ? "task-check checked" : "task-check"} onClick={() => toggleTask(task.id)} aria-label={task.done ? "Mark task open" : "Complete task"}>{task.done ? "✓" : ""}</button>
                    <div className="task-main"><strong>{task.title}</strong><div className="task-meta"><span className={`category-tag ${task.category.toLowerCase()}`}>{task.category}</span><span className={`priority-dot ${task.priority.toLowerCase()}`}>{task.priority} priority</span></div></div>
                    <span className="task-due">{task.due}</span>
                    <button className="remove-task" onClick={() => removeTask(task.id)} aria-label="Delete task">×</button>
                  </div>
                ))}
                {visibleTasks.length === 0 && <div className="empty-state">Nothing here yet. Add a task to shape your plan.</div>}
              </div>
              <button className="add-inline" onClick={() => setShowAdd(true)}>＋ Add another task</button>
            </article>

            <aside className="right-column">
              <article className="panel schedule-panel">
                <div className="panel-heading compact"><div><p className="eyebrow">TIME BLOCKS</p><h2>Daily schedule</h2></div><button className="more-button" aria-label="More schedule options">···</button></div>
                <div className="schedule-list">
                  {tasks.filter(task => task.due !== "Anytime").sort((a, b) => a.due.localeCompare(b.due)).map((task, index) => <div className="schedule-item" key={task.id}><span className="schedule-time">{task.due}</span><span className={task.done ? "timeline-dot mint-dot" : "timeline-dot active-dot"}></span><div><b>{task.title}</b><small>{task.category} · {task.priority} priority</small></div><span className={task.done ? "schedule-status complete-status" : "schedule-status"}>{task.done ? "Done" : "Planned"}</span></div>)}
                  {tasks.filter(task => task.due !== "Anytime").length === 0 && <div className="empty-state">Your schedule is empty. Add a task and assign it a time.</div>}
                </div>
                <button className="schedule-link" onClick={() => setActiveNav("Focus Mode")}>Open schedule <span>↗</span></button>
              </article>
              <article className="assistant-card">
                <div className="assistant-head"><span className="sparkle">✦</span><span>PLANNING NOTE</span><span className="beta">BETA</span></div>
                <h3>Make the next step obvious.</h3>
                <p>Choose one high-priority task and give it a defined time block. Keep the rest of the plan flexible.</p>
                <button onClick={() => setActiveNav("Tasks")}>Review my priorities <span>→</span></button>
              </article>
            </aside>
          </section>

          <section className="bottom-grid">
            <article className="panel week-panel"><div className="panel-heading compact"><div><p className="eyebrow">LOOK AHEAD</p><h2>This week</h2></div><span className="week-label">CURRENT WEEK</span></div><div className="week-days">{Array.from({length: 7}, (_, i) => { const date = new Date(); const mondayOffset = (date.getDay() + 6) % 7; date.setDate(date.getDate() - mondayOffset + i); const isToday = date.toDateString() === new Date().toDateString(); return <div className={isToday ? "day-cell today" : "day-cell"} key={date.toISOString()}><span>{date.toLocaleDateString("en", { weekday: "short" }).slice(0, 1)}</span><b>{date.getDate().toString().padStart(2, "0")}</b><i className={isToday ? "day-mark current-mark" : "day-mark"}></i></div>; })}</div></article>
            <article className="panel focus-panel"><div><p className="eyebrow">FOCUS WINDOW</p><h2>25:00</h2><p>One task. One focused session.</p></div><button className="focus-button" onClick={() => setActiveNav("Focus Mode")}>Set up focus <span>→</span></button></article>
          </section>

          </>}

          {activeNav === "Tasks" && <section className="panel section-workspace">
            <div className="panel-heading"><div><p className="eyebrow">PLAN MANAGEMENT</p><h2>All your plans</h2></div><button className="primary-button" onClick={() => setShowAdd(true)}>＋ Add a task</button></div>
            <p className="section-intro">Manage every commitment in one place. Filter, complete, and remove tasks as your plan changes.</p>
            <div className="task-toolbar"><div className="filter-tabs">{["All","Open","Done"].map(item=><button key={item} className={filter===item?"filter-tab selected":"filter-tab"} onClick={()=>setFilter(item)}>{item}</button>)}</div><span className="task-count">{visibleTasks.length} TASKS</span></div>
            <div className="task-list plan-list">{visibleTasks.map(task=><div className={task.done?"task-row is-done":"task-row"} key={task.id}><button className={task.done?"task-check checked":"task-check"} onClick={()=>toggleTask(task.id)} aria-label="Toggle task">{task.done?"✓":""}</button><div className="task-main"><strong>{task.title}</strong><div className="task-meta"><span className="category-tag">{task.category}</span><span className={`priority-dot ${task.priority.toLowerCase()}`}>{task.priority} priority</span></div></div><span className="task-due">{task.due}</span><button className="remove-task" onClick={()=>removeTask(task.id)} aria-label="Delete task">×</button></div>)}{visibleTasks.length===0&&<div className="empty-state">No tasks match this filter.</div>}</div>
          </section>}

          {activeNav === "Planner" && <section className="panel section-workspace">
            <div className="panel-heading"><div><p className="eyebrow">TIME MANAGEMENT</p><h2>Schedule planner</h2></div><span className="week-label">{dateLabel()}</span></div>
            <p className="section-intro">Assign a time to each task. Changes sync with your account when signed in.</p>
            <div className="schedule-editor">{tasks.map(task=><div className="schedule-editor-row" key={task.id}><span className={task.done?"schedule-editor-dot done":"schedule-editor-dot"}></span><div className="task-main"><strong>{task.title}</strong><small>{task.category} · {task.priority} priority</small></div><label className="time-edit-label">TIME<input aria-label={`Time for ${task.title}`} type="time" value={/^([01]\\d|2[0-3]):[0-5]\\d$/.test(task.due)?task.due:""} onChange={e=>setTasks(current=>current.map(t=>t.id===task.id?{...t,due:e.target.value||"Anytime"}:t))}/></label></div>)}{tasks.length===0&&<div className="empty-state">Add tasks to start building your schedule.</div>}</div>
            <div className="schedule-summary"><b>{tasks.filter(t=>!t.done).length} open tasks</b><span>{tasks.filter(t=>t.due!=="Anytime").length} with a scheduled time</span></div>
          </section>}

          {activeNav === "Analytics" && <section className="section-workspace insights-workspace">
            <div className="panel-heading"><div><p className="eyebrow">YOUR PLANNING DATA</p><h2>Plan insights</h2></div><span className="week-label">LIVE FROM YOUR TASKS</span></div>
            <div className="insight-metrics"><article className="summary-card"><span className="card-label">COMPLETION RATE</span><div className="metric-number">{progress}%</div><p className="metric-caption">{completed} of {tasks.length} tasks completed</p></article><article className="summary-card"><span className="card-label">OPEN TASKS</span><div className="metric-number">{tasks.filter(t=>!t.done).length}</div><p className="metric-caption">Still in your plan</p></article><article className="summary-card"><span className="card-label">HIGH PRIORITY</span><div className="metric-number">{tasks.filter(t=>!t.done&&t.priority==="High").length}</div><p className="metric-caption">Need attention first</p></article><article className="summary-card"><span className="card-label">CATEGORIES</span><div className="metric-number">{new Set(tasks.map(t=>t.category)).size}</div><p className="metric-caption">Areas represented</p></article></div>
            <div className="panel insight-breakdown"><h2>Workload by category</h2>{Array.from(new Set(tasks.map(t=>t.category))).map(category=>{const count=tasks.filter(t=>t.category===category).length;return <div className="breakdown-row" key={category}><div><b>{category}</b><span>{count} {count===1?"task":"tasks"}</span></div><div className="breakdown-track"><span style={{width:`${tasks.length?count/tasks.length*100:0}%`}}/></div></div>})}{tasks.length===0&&<div className="empty-state">Add tasks to generate planning insights.</div>}</div>
          </section>}

          {activeNav === "Focus Mode" && <section className="section-workspace focus-workspace">
            <div className="panel-heading"><div><p className="eyebrow">PROTECT YOUR ATTENTION</p><h2>Focus Mode</h2></div><span className="week-label">FOCUS SESSION</span></div>
            <p className="section-intro">Choose your interval, select a task and protect a block of uninterrupted attention.</p>
            <div className="focus-clock"><div className="focus-orbit"><div><strong>{String(Math.floor(focusSeconds / 60)).padStart(2,"0")}:{String(focusSeconds % 60).padStart(2,"0")}</strong><span>{focusSeconds === 0 ? "SESSION COMPLETE" : focusRunning ? "STAY IN THE MOMENT" : "READY WHEN YOU ARE"}</span></div></div></div>
            <div className="focus-presets">{[15,25,45,60].map(minutes=><button type="button" key={minutes} className={focusDuration===minutes?"focus-preset selected":"focus-preset"} disabled={focusRunning} onClick={()=>{setFocusDuration(minutes);setCustomMinutes(String(minutes));setFocusSeconds(minutes*60);}}>{minutes} min</button>)}</div>
            <div className="focus-custom-duration"><label htmlFor="focus-custom-minutes">CUSTOM MINUTES</label><input id="focus-custom-minutes" type="number" min="1" max="240" value={customMinutes} disabled={focusRunning} onChange={e=>setCustomMinutes(e.target.value)} /><button type="button" className="setting-toggle" disabled={focusRunning || !/^\\d+$/.test(customMinutes) || Number(customMinutes)<1 || Number(customMinutes)>240} onClick={()=>{const minutes=Number(customMinutes);setFocusDuration(minutes);setFocusSeconds(minutes*60);}}>Apply</button></div>
            <div className="focus-controls"><button className="primary-button" onClick={()=>{if(focusRunning){setFocusRunning(false);setFocusEndsAt(null);}else{if(focusSeconds===0)setFocusSeconds(focusDuration*60);setFocusEndsAt(Date.now()+(focusSeconds===0?focusDuration*60:focusSeconds)*1000);setFocusRunning(true);}}}>{focusRunning?"Pause session":focusSeconds===0?"Start again":"Start focus"}</button><button className="cancel-button" onClick={()=>{setFocusRunning(false);setFocusEndsAt(null);setFocusSeconds(focusDuration*60);}}>Reset timer</button></div>
            <div className="focus-task-picker"><label htmlFor="focus-task">SESSION TASK</label><select id="focus-task" value={focusTaskId} disabled={focusRunning} onChange={e=>setFocusTaskId(e.target.value)}><option value="">Choose a task (optional)</option>{tasks.filter(task=>!task.done).map(task=><option key={task.id} value={task.id}>{task.title}</option>)}</select></div>
            <div className="focus-settings">
              <div className="focus-settings-heading"><div><strong>Completion sound</strong><p>Choose what Kivora plays when your session ends.</p></div></div>
              <label className="focus-setting-row">RINGTONE<select value={ringtone} onChange={e=>setRingtone(e.target.value)}><option value="soft-chime">Soft chime</option><option value="gentle-bell">Gentle bell</option><option value="deep-pulse">Deep pulse</option><option value="custom">Uploaded audio</option></select></label>
              {ringtone==="custom" && <label className="focus-setting-row">CUSTOM AUDIO<input type="file" accept="audio/*" onChange={e=>{const file=e.target.files?.[0];if(!file)return;if(customRingtoneUrl)URL.revokeObjectURL(customRingtoneUrl);setCustomRingtoneUrl(URL.createObjectURL(file));setCustomRingtoneName(file.name);}}/><small>{customRingtoneName || "Choose an audio file. It remains available until this app session ends."}</small></label>}
              <div className="focus-volume"><label htmlFor="focus-volume">VOLUME <strong>{ringtoneVolume}%</strong></label><input id="focus-volume" type="range" min="0" max="100" value={ringtoneVolume} onChange={e=>setRingtoneVolume(Number(e.target.value))}/></div>
              <button type="button" className="setting-toggle" onClick={playFocusRingtone}>Preview ringtone</button>
              <p className="focus-audio-note">Sound plays when Kivora is open and able to run audio. Background and locked-screen alerts depend on Android notification permissions and native alarm support.</p>
            </div>
            <div className="focus-history"><div className="focus-settings-heading"><div><strong>Recent sessions</strong><p>{focusSessions.length} recorded sessions on this device</p></div></div>{focusSessions.length===0?<p className="empty-state">Completed focus sessions will appear here.</p>:focusSessions.slice(0,5).map((session,index)=><div className="focus-history-row" key={session.completedAt+index}><span>{session.taskTitle}</span><strong>{session.minutes} min</strong><small>{new Date(session.completedAt).toLocaleDateString()}</small></div>)}</div>
          </section>}
          {activeNav === "Library" && <section className="section-workspace library-workspace">
            <div className="panel-heading"><div><p className="eyebrow">YOUR PRIVATE SPACE</p><h2>Library</h2></div><span className="week-label">{notes.length} NOTES</span></div>
            <p className="section-intro">Capture ideas and keep useful thoughts close to your plans. {accountEmail ? "Your notes sync securely to your account." : "Guest notes are saved on this device."}</p>
            <form className="library-compose" onSubmit={e=>{e.preventDefault();if(!newNote.trim())return;saveNotes([{id:crypto.randomUUID(),content:newNote.trim()},...notes]);setNewNote("");}}>
              <textarea value={newNote} onChange={e=>setNewNote(e.target.value)} placeholder="Capture an idea, reminder, or useful thought…" rows={3} maxLength={1200}/>
              <button className="primary-button" type="submit" disabled={!newNote.trim()}>Save note</button>
            </form>
            <div className="library-notes">{notes.map(note=><article className="library-note" key={note.id}><p>{note.content}</p><button className="remove-task" aria-label="Delete note" onClick={()=>saveNotes(notes.filter(item=>item.id!==note.id))}>×</button></article>)}{notes.length===0&&<div className="empty-state">Your library is empty. Save your first note above.</div>}</div>
          </section>}
          {activeNav === "Settings" && <section className="section-workspace settings-workspace">
            <div className="panel-heading"><div><p className="eyebrow">MAKE KIVORA YOURS</p><h2>Settings</h2></div></div>
            <div className="settings-row"><div><strong>Appearance</strong><p>Choose the visual mode for this device.</p></div><button className="setting-toggle" aria-pressed={lightMode} onClick={()=>{const next=!lightMode;setLightMode(next);localStorage.setItem("kivora-light-mode",String(next));}}>{lightMode?"Light mode":"Midnight mode"}</button></div>
            <div className="settings-row"><div><strong>Workspace account</strong><p>{accountEmail || "Guest workspace"} · {accountEmail ? "Authenticated with Supabase" : "Local guest session"}</p></div><button className="setting-toggle" onClick={()=>setProfileOpen(true)}>Account options</button></div>
            <div className="settings-row"><div><strong>Personal data</strong><p>{tasks.length} tasks and {notes.length} notes {accountEmail ? "in your cloud workspace." : "stored on this device."}</p></div><span className="local-label">{accountEmail ? "CLOUD SYNC" : "LOCAL STORAGE"}</span></div>
          </section>}
          <footer className="footer-note">KIVORA <span>·</span> MAKE SPACE FOR WHAT MATTERS {accountEmail && <span className="cloud-status" role="status">· {cloudStatus || "Cloud sync ready"}</span>}</footer>
        </div>
      </section>

      {showAdd && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowAdd(false); }}><form className="task-modal" onSubmit={addTask}><div className="modal-head"><div><p className="eyebrow">BUILD YOUR PLAN</p><h2>Add a task</h2></div><button type="button" className="close-modal" onClick={() => setShowAdd(false)}>×</button></div><label>Task name<input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="What needs to get done?" required maxLength={100}/></label><div className="form-row"><label>Category<select value={newCategory} onChange={e => setNewCategory(e.target.value)}><option>Study</option><option>Project</option><option>Personal</option><option>Work</option></select></label><label>Priority<select value={newPriority} onChange={e => setNewPriority(e.target.value as Task["priority"])}><option>High</option><option>Medium</option><option>Low</option></select></label></div><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowAdd(false)}>Cancel</button><button className="primary-button" type="submit">Add to plan</button></div></form></div>}
    </main>
  );
}