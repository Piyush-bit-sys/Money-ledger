import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  ChevronLeft, ChevronRight, Plus, Trash2, LogOut, Lock,
  TrendingUp, TrendingDown, Wallet, User, BookOpen,
  PiggyBank, Target, ArrowUpRight, ArrowDownRight, X,
} from "lucide-react";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DEFAULT_CATEGORIES = {
  expense: ["Food", "Rent", "Transport", "Books", "Subscriptions", "Fun", "Other"],
  income: ["Allowance", "Stipend", "Freelance", "Gift", "Other"],
};

const fonts = {
  voice: "Georgia, 'Iowan Old Style', 'Palatino Linotype', serif",
  mono: "ui-monospace, 'SF Mono', 'Cascadia Code', 'Courier New', monospace",
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
};

const palette = {
  cover: "#152420",
  coverDeep: "#0e1a17",
  brass: "#c9a24a",
  brassDim: "#8f7538",
  brassSoft: "rgba(201,162,74,0.14)",
  page: "#f6f1e4",
  pageShade: "#efe8d6",
  ink: "#222b24",
  inkSoft: "#5b6459",
  ruleLine: "#ddd4bb",
  income: "#3f7d58",
  incomeDeep: "#2b5a3e",
  incomeBg: "#e6efe6",
  expense: "#a8432f",
  expenseDeep: "#7f321f",
  expenseBg: "#f4e6e0",
  cardBorder: "#e2d9bf",
};

function fmtMoney(n) {
  const abs = Math.abs(n);
  const s = abs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (n < 0 ? "-₹" : "₹") + s;
}

function monthKey(year, month) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
}

const GLOBAL_STYLES = `
  .ml-input, .ml-select {
    font-family: ${fonts.sans};
    font-size: 14px;
    padding: 10px 11px;
    border-radius: 6px;
    border: 1px solid ${palette.cardBorder};
    background: #fff;
    color: ${palette.ink};
    outline: none;
    transition: border-color 0.15s, box-shadow 0.15s;
    width: 100%;
    box-sizing: border-box;
  }
  .ml-input:focus, .ml-select:focus {
    border-color: ${palette.brass};
    box-shadow: 0 0 0 3px ${palette.brassSoft};
  }
  .ml-row { transition: background 0.12s; }
  .ml-row:hover { background: ${palette.pageShade}; }
  .ml-nav-btn {
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    cursor: pointer;
    color: ${palette.page};
    width: 34px; height: 34px;
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    transition: background 0.15s, transform 0.1s;
  }
  .ml-nav-btn:hover { background: rgba(255,255,255,0.14); }
  .ml-nav-btn:active { transform: scale(0.94); }
  .ml-del {
    background: transparent;
    border: none;
    cursor: pointer;
    color: ${palette.inkSoft};
    opacity: 0;
    padding: 4px;
    border-radius: 4px;
    display: flex; align-items: center; justify-content: center;
    transition: opacity 0.12s, color 0.12s, background 0.12s;
  }
  .ml-row:hover .ml-del { opacity: 0.55; }
  .ml-del:hover { opacity: 1 !important; color: ${palette.expense}; background: ${palette.expenseBg}; }
  .ml-type-btn {
    flex: 1;
    padding: 10px 0;
    border-radius: 7px;
    border: 1px solid ${palette.cardBorder};
    background: #fff;
    cursor: pointer;
    font-family: ${fonts.sans};
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.02em;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    transition: all 0.15s;
    color: ${palette.inkSoft};
  }
  .ml-submit {
    background: ${palette.cover};
    color: ${palette.page};
    border: none;
    border-radius: 7px;
    padding: 10px 20px;
    font-family: ${fonts.sans};
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    transition: background 0.15s, transform 0.1s;
    white-space: nowrap;
  }
  .ml-submit:hover { background: ${palette.coverDeep}; }
  .ml-submit:active { transform: scale(0.98); }
  .ml-auth-btn {
    width: 100%;
    background: ${palette.brass};
    color: ${palette.coverDeep};
    border: none;
    border-radius: 8px;
    padding: 12px 0;
    font-family: ${fonts.sans};
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s, transform 0.1s;
  }
  .ml-auth-btn:hover { background: #d9b563; }
  .ml-auth-btn:active { transform: scale(0.99); }
  .ml-link-btn {
    background: transparent;
    border: none;
    color: ${palette.brass};
    font-family: ${fonts.sans};
    font-size: 13px;
    cursor: pointer;
    padding: 4px;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .ml-fade { animation: mlFadeIn 0.22s ease; }
  @keyframes mlFadeIn {
    from { opacity: 0; transform: translateY(3px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .ml-signout {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.14);
    color: ${palette.page};
    opacity: 0.75;
    border-radius: 7px;
    padding: 6px 10px;
    font-family: ${fonts.sans};
    font-size: 12px;
    cursor: pointer;
    display: flex; align-items: center; gap: 5px;
    transition: opacity 0.15s, background 0.15s;
  }
  .ml-signout:hover { opacity: 1; background: rgba(255,255,255,0.08); }
  .ml-tab {
    background: transparent;
    border: none;
    color: rgba(246,241,228,0.55);
    font-family: ${fonts.sans};
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.02em;
    padding: 8px 4px;
    cursor: pointer;
    display: flex; align-items: center; gap: 6px;
    border-bottom: 2px solid transparent;
    transition: color 0.15s, border-color 0.15s;
  }
  .ml-tab:hover { color: rgba(246,241,228,0.85); }
  .ml-tab.active { color: ${palette.brass}; border-color: ${palette.brass}; }
  .ml-goal-card {
    background: #fff;
    border: 1px solid ${palette.cardBorder};
    border-radius: 10px;
    padding: 16px;
  }
  .ml-mini-btn {
    background: transparent;
    border: 1px solid ${palette.cardBorder};
    border-radius: 6px;
    cursor: pointer;
    color: ${palette.inkSoft};
    padding: 6px 10px;
    font-family: ${fonts.sans};
    font-size: 12.5px;
    font-weight: 600;
    display: flex; align-items: center; gap: 5px;
    transition: all 0.15s;
  }
  .ml-mini-btn:hover { background: ${palette.pageShade}; }
  .ml-mini-btn.deposit:hover { border-color: ${palette.income}; color: ${palette.incomeDeep}; }
  .ml-mini-btn.withdraw:hover { border-color: ${palette.expense}; color: ${palette.expenseDeep}; }
  .ml-goal-del {
    background: transparent; border: none; cursor: pointer;
    color: ${palette.inkSoft}; opacity: 0.45; padding: 4px;
    border-radius: 4px; display: flex; transition: opacity 0.12s, color 0.12s;
  }
  .ml-goal-del:hover { opacity: 1; color: ${palette.expense}; }
  .ml-contrib-row { border-bottom: 1px solid ${palette.ruleLine}; }
  .ml-contrib-row:last-child { border-bottom: none; }
  @media (max-width: 640px) {
    .ml-summary-grid { grid-template-columns: 1fr !important; }
    .ml-form-grid { grid-template-columns: 1fr 1fr !important; }
    .ml-table-row { grid-template-columns: 32px 1fr 70px 30px !important; }
    .ml-cat-col { display: none !important; }
  }
`;

export default function MoneyLedgerApp() {
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = none
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await window.storage.get("ledger:profile", false);
        if (!cancelled) setProfile(res ? JSON.parse(res.value) : null);
      } catch (e) {
        if (!cancelled) setProfile(null);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const saveProfile = useCallback(async (p) => {
    setProfile(p);
    try {
      await window.storage.set("ledger:profile", JSON.stringify(p), false);
    } catch (e) {
      // profile save failed silently; user can still proceed for this session
    }
  }, []);

  if (profile === undefined) {
    return (
      <div style={{ fontFamily: fonts.sans, padding: "40px 0", textAlign: "center", color: palette.inkSoft, fontSize: 14 }}>
        Loading…
      </div>
    );
  }

  if (!authed) {
    return (
      <AuthScreen
        profile={profile}
        onCreate={(p) => { saveProfile(p); setAuthed(true); }}
        onSignIn={() => setAuthed(true)}
        onReset={() => saveProfile(null)}
      />
    );
  }

  return <Ledger profile={profile} onSignOut={() => setAuthed(false)} />;
}

function AuthScreen({ profile, onCreate, onSignIn, onReset }) {
  const isReturning = !!profile;
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [error, setError] = useState("");

  function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) { setError("Enter your name first."); return; }
    if (!/^\d{4}$/.test(pin)) { setError("Choose a 4-digit PIN."); return; }
    if (pin !== confirmPin) { setError("PINs don't match."); return; }
    setError("");
    onCreate({ name: name.trim(), pin });
  }

  function handleSignIn(e) {
    e.preventDefault();
    if (pin !== profile.pin) { setError("That PIN doesn't match."); return; }
    setError("");
    onSignIn();
  }

  return (
    <div style={{ fontFamily: fonts.sans, width: "100%", display: "flex", justifyContent: "center", padding: "8px 0" }}>
      <style>{GLOBAL_STYLES}</style>
      <div
        className="ml-fade"
        style={{
          width: "100%", maxWidth: 360,
          background: `linear-gradient(165deg, ${palette.cover}, ${palette.coverDeep})`,
          borderRadius: 14, padding: "34px 30px", boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 26 }}>
          <div style={{ width: 46, height: 46, borderRadius: 12, background: palette.brassSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <BookOpen size={22} color={palette.brass} strokeWidth={1.75} />
          </div>
          <div style={{ fontFamily: fonts.voice, fontSize: 22, fontWeight: 600, color: palette.page }}>
            {isReturning ? `Welcome back${profile.name ? "," : ""}` : "Open your ledger"}
          </div>
          {isReturning && (
            <div style={{ fontFamily: fonts.voice, fontSize: 22, fontWeight: 600, color: palette.brass }}>
              {profile.name}
            </div>
          )}
          <div style={{ fontFamily: fonts.mono, fontSize: 11, color: "rgba(246,241,228,0.5)", letterSpacing: "0.08em", marginTop: 8 }}>
            {isReturning ? "ENTER YOUR PIN TO CONTINUE" : "SET UP YOUR MONTHLY LEDGER"}
          </div>
        </div>

        {isReturning ? (
          <form onSubmit={handleSignIn}>
            <label style={{ fontSize: 12, color: "rgba(246,241,228,0.7)", display: "block", marginBottom: 6 }}>PIN</label>
            <div style={{ position: "relative", marginBottom: 16 }}>
              <input
                className="ml-input"
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={pin}
                autoFocus
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                style={{ textAlign: "center", letterSpacing: "0.4em", fontFamily: fonts.mono, fontSize: 18, paddingLeft: 40 }}
              />
              <Lock size={15} color={palette.inkSoft} style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
            </div>
            {error && <div style={{ fontSize: 12, color: "#e39a86", marginBottom: 12 }}>{error}</div>}
            <button type="submit" className="ml-auth-btn">Unlock ledger</button>
            <div style={{ textAlign: "center", marginTop: 14 }}>
              <button type="button" className="ml-link-btn" style={{ color: "rgba(246,241,228,0.55)" }} onClick={onReset}>
                Not you? Start a new ledger
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreate}>
            <label style={{ fontSize: 12, color: "rgba(246,241,228,0.7)", display: "block", marginBottom: 6 }}>Your name</label>
            <input
              className="ml-input"
              placeholder="Jordan"
              value={name}
              autoFocus
              onChange={(e) => setName(e.target.value)}
              style={{ marginBottom: 14 }}
            />
            <label style={{ fontSize: 12, color: "rgba(246,241,228,0.7)", display: "block", marginBottom: 6 }}>Set a 4-digit PIN</label>
            <input
              className="ml-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              style={{ marginBottom: 14, fontFamily: fonts.mono, letterSpacing: "0.3em" }}
            />
            <label style={{ fontSize: 12, color: "rgba(246,241,228,0.7)", display: "block", marginBottom: 6 }}>Confirm PIN</label>
            <input
              className="ml-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
              style={{ marginBottom: 16, fontFamily: fonts.mono, letterSpacing: "0.3em" }}
            />
            {error && <div style={{ fontSize: 12, color: "#e39a86", marginBottom: 12 }}>{error}</div>}
            <button type="submit" className="ml-auth-btn">Create ledger</button>
          </form>
        )}
        <div style={{ fontSize: 11, color: "rgba(246,241,228,0.35)", textAlign: "center", marginTop: 18, lineHeight: 1.5 }}>
          This PIN just keeps the page private on a shared screen — it isn't a secure login.
        </div>
      </div>
    </div>
  );
}

function Ledger({ profile, onSignOut }) {
  const today = new Date();
  const [view, setView] = useState("ledger");
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [entries, setEntries] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const [goals, setGoals] = useState(null);
  const [goalsLoaded, setGoalsLoaded] = useState(false);
  const [goalsSaveError, setGoalsSaveError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await window.storage.get("ledger:savings", false);
        if (!cancelled) {
          const val = res ? JSON.parse(res.value) : [];
          setGoals(Array.isArray(val) ? val : []);
        }
      } catch (e) {
        if (!cancelled) setGoals([]);
      } finally {
        if (!cancelled) setGoalsLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const persistGoals = useCallback(async (next) => {
    setGoals(next);
    try {
      const res = await window.storage.set("ledger:savings", JSON.stringify(next), false);
      setGoalsSaveError(!res);
    } catch (e) {
      setGoalsSaveError(true);
    }
  }, []);

  function addGoal(name, target) {
    const goal = { id: uid(), name, target: target || null, createdAt: Date.now(), contributions: [] };
    persistGoals([...(goals || []), goal]);
  }

  function removeGoal(id) {
    persistGoals((goals || []).filter((g) => g.id !== id));
  }

  function addContribution(goalId, type, amount, note) {
    persistGoals((goals || []).map((g) => {
      if (g.id !== goalId) return g;
      const contribution = { id: uid(), type, amount, note, created: Date.now() };
      return { ...g, contributions: [...g.contributions, contribution] };
    }));
  }

  function removeContribution(goalId, contribId) {
    persistGoals((goals || []).map((g) => {
      if (g.id !== goalId) return g;
      return { ...g, contributions: g.contributions.filter((c) => c.id !== contribId) };
    }));
  }

  function goalSaved(g) {
    return g.contributions.reduce((sum, c) => sum + (c.type === "deposit" ? c.amount : -c.amount), 0);
  }

  const totalSaved = useMemo(() => (goals || []).reduce((sum, g) => sum + goalSaved(g), 0), [goals]);

  const [form, setForm] = useState({
    type: "expense",
    desc: "",
    category: DEFAULT_CATEGORIES.expense[0],
    amount: "",
    day: String(today.getDate()),
  });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await window.storage.get("ledger:entries", false);
        if (!cancelled) {
          const val = res ? JSON.parse(res.value) : [];
          setEntries(Array.isArray(val) ? val : []);
        }
      } catch (e) {
        if (!cancelled) setEntries([]);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const persist = useCallback(async (next) => {
    setEntries(next);
    try {
      const res = await window.storage.set("ledger:entries", JSON.stringify(next), false);
      setSaveError(!res);
    } catch (e) {
      setSaveError(true);
    }
  }, []);

  const key = monthKey(year, month);
  const monthEntries = useMemo(() => {
    if (!entries) return [];
    return entries.filter((e) => e.month === key).sort((a, b) => a.day - b.day || a.created - b.created);
  }, [entries, key]);

  const priorBalance = useMemo(() => {
    if (!entries) return 0;
    return entries.filter((e) => e.month < key).reduce((sum, e) => sum + (e.type === "income" ? e.amount : -e.amount), 0);
  }, [entries, key]);

  const totals = useMemo(() => {
    let income = 0, expense = 0;
    for (const e of monthEntries) {
      if (e.type === "income") income += e.amount; else expense += e.amount;
    }
    return { income, expense, net: income - expense };
  }, [monthEntries]);

  const withRunning = useMemo(() => {
    let running = priorBalance;
    return monthEntries.map((e) => {
      running += e.type === "income" ? e.amount : -e.amount;
      return { ...e, running };
    });
  }, [monthEntries, priorBalance]);

  const categoryTotals = useMemo(() => {
    const map = {};
    for (const e of monthEntries) {
      if (e.type !== "expense") continue;
      map[e.category] = (map[e.category] || 0) + e.amount;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [monthEntries]);

  const maxCategory = categoryTotals.length ? categoryTotals[0][1] : 0;

  function shiftMonth(delta) {
    let m = month + delta, y = year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setMonth(m); setYear(y);
    setAnimKey((k) => k + 1);
  }

  function handleTypeChange(type) {
    setForm((f) => ({ ...f, type, category: DEFAULT_CATEGORIES[type][0] }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const amountNum = parseFloat(form.amount);
    const dayNum = parseInt(form.day, 10);
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    if (!form.desc.trim()) { setFormError("Enter a description first."); return; }
    if (!amountNum || amountNum <= 0 || Number.isNaN(amountNum)) { setFormError("Enter an amount greater than zero."); return; }
    if (!dayNum || dayNum < 1 || dayNum > daysInMonth || Number.isNaN(dayNum)) { setFormError(`Enter a day between 1 and ${daysInMonth}.`); return; }
    setFormError("");

    const entry = {
      id: uid(), month: key, day: dayNum, type: form.type,
      desc: form.desc.trim(), category: form.category,
      amount: Math.round(amountNum * 100) / 100, created: Date.now(),
    };
    persist([...(entries || []), entry]);
    setForm((f) => ({ ...f, desc: "", amount: "" }));
  }

  function removeEntry(id) {
    persist((entries || []).filter((e) => e.id !== id));
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const carried = priorBalance + totals.net;

  return (
    <div style={{ fontFamily: fonts.sans, color: palette.ink, width: "100%" }}>
      <style>{GLOBAL_STYLES}</style>

      {/* Header */}
      <div
        style={{
          background: `linear-gradient(165deg, ${palette.cover}, ${palette.coverDeep})`,
          borderRadius: "14px 14px 0 0",
          padding: "16px 20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: palette.brassSoft, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.sans, fontSize: 12, fontWeight: 600, color: palette.brass }}>
              {initials(profile?.name || "?") || <User size={14} color={palette.brass} />}
            </div>
            <div style={{ fontSize: 13, color: "rgba(246,241,228,0.75)" }}>
              {profile?.name}'s ledger
            </div>
          </div>
          <button className="ml-signout" onClick={onSignOut}>
            <LogOut size={13} /> Sign out
          </button>
        </div>

        <div style={{ display: "flex", gap: 18, marginBottom: 14 }}>
          <button className={`ml-tab${view === "ledger" ? " active" : ""}`} onClick={() => setView("ledger")}>
            <BookOpen size={14} /> Ledger
          </button>
          <button className={`ml-tab${view === "savings" ? " active" : ""}`} onClick={() => setView("savings")}>
            <PiggyBank size={14} /> Savings
          </button>
        </div>

        {view === "ledger" ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button className="ml-nav-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              <ChevronLeft size={18} />
            </button>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: fonts.voice, fontSize: 24, fontWeight: 600, color: palette.page }}>
                {MONTH_NAMES[month]} {year}
              </div>
              <div style={{ fontFamily: fonts.mono, fontSize: 10.5, color: palette.brass, letterSpacing: "0.1em", marginTop: 2 }}>
                MONTHLY ACCOUNT
              </div>
            </div>
            <button className="ml-nav-btn" onClick={() => shiftMonth(1)} aria-label="Next month">
              <ChevronRight size={18} />
            </button>
          </div>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: fonts.voice, fontSize: 24, fontWeight: 600, color: palette.page }}>
              {fmtMoney(totalSaved)}
            </div>
            <div style={{ fontFamily: fonts.mono, fontSize: 10.5, color: palette.brass, letterSpacing: "0.1em", marginTop: 2 }}>
              TOTAL SAVED · {(goals || []).length} {(goals || []).length === 1 ? "GOAL" : "GOALS"}
            </div>
          </div>
        )}
      </div>

      {/* Page body */}
      <div style={{ background: palette.page, border: `1px solid ${palette.cardBorder}`, borderTop: "none", borderRadius: "0 0 14px 14px", padding: "22px 22px 26px" }}>
        {view === "ledger" && saveError && (
          <div style={{ fontSize: 13, color: palette.expenseDeep, background: palette.expenseBg, border: `1px solid ${palette.expense}`, borderRadius: 6, padding: "9px 12px", marginBottom: 16 }}>
            Couldn't save your last change. Check your connection and try again.
          </div>
        )}
        {view === "savings" && goalsSaveError && (
          <div style={{ fontSize: 13, color: palette.expenseDeep, background: palette.expenseBg, border: `1px solid ${palette.expense}`, borderRadius: 6, padding: "9px 12px", marginBottom: 16 }}>
            Couldn't save your last change. Check your connection and try again.
          </div>
        )}

        {view === "savings" ? (
          <SavingsView
            goals={goals}
            loaded={goalsLoaded}
            onAddGoal={addGoal}
            onRemoveGoal={removeGoal}
            onContribute={addContribution}
            onRemoveContribution={removeContribution}
            goalSaved={goalSaved}
          />
        ) : (
        <div key={animKey} className="ml-fade">
          {/* Summary */}
          <div className="ml-summary-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
            <SummaryCard icon={<TrendingUp size={15} />} label="Income" value={totals.income} color={palette.incomeDeep} bg={palette.incomeBg} />
            <SummaryCard icon={<TrendingDown size={15} />} label="Expenses" value={totals.expense} color={palette.expenseDeep} bg={palette.expenseBg} />
            <SummaryCard
              icon={<Wallet size={15} />}
              label="Net this month"
              value={totals.net}
              color={totals.net >= 0 ? palette.incomeDeep : palette.expenseDeep}
              bg={totals.net >= 0 ? palette.incomeBg : palette.expenseBg}
              bold
            />
          </div>

          <div style={{ fontFamily: fonts.mono, fontSize: 12, color: palette.inkSoft, marginBottom: 20, borderTop: `1px dashed ${palette.ruleLine}`, borderBottom: `1px dashed ${palette.ruleLine}`, padding: "9px 2px", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 6 }}>
            <span>Brought forward: <b style={{ color: priorBalance >= 0 ? palette.incomeDeep : palette.expenseDeep, fontWeight: 500 }}>{fmtMoney(priorBalance)}</b></span>
            <span>Carried forward: <b style={{ color: carried >= 0 ? palette.incomeDeep : palette.expenseDeep, fontWeight: 500 }}>{fmtMoney(carried)}</b></span>
          </div>

        {/* Add entry form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: 28, background: "#fff", border: `1px solid ${palette.cardBorder}`, borderRadius: 10, padding: 16 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <button
              type="button" className="ml-type-btn" onClick={() => handleTypeChange("expense")}
              style={form.type === "expense" ? { background: palette.expense, color: "#fff", borderColor: palette.expense } : {}}
            >
              <TrendingDown size={14} /> Expense
            </button>
            <button
              type="button" className="ml-type-btn" onClick={() => handleTypeChange("income")}
              style={form.type === "income" ? { background: palette.income, color: "#fff", borderColor: palette.income } : {}}
            >
              <TrendingUp size={14} /> Income
            </button>
          </div>

          <div className="ml-form-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 0.7fr auto", gap: 8, alignItems: "start" }}>
            <input className="ml-input" placeholder="Description" value={form.desc} onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))} />
            <select className="ml-select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
              {DEFAULT_CATEGORIES[form.type].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input className="ml-input" type="number" min="0" step="0.01" placeholder="Amount" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
            <input className="ml-input" type="number" min="1" max={daysInMonth} placeholder="Day" value={form.day} onChange={(e) => setForm((f) => ({ ...f, day: e.target.value }))} />
            <button type="submit" className="ml-submit"><Plus size={15} /> Add</button>
          </div>
          {formError && <div style={{ fontSize: 13, color: palette.expenseDeep, marginTop: 10 }}>{formError}</div>}
        </form>

        {/* Entries table */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontFamily: fonts.voice, fontSize: 16, fontWeight: 600, marginBottom: 10 }}>Entries</div>
          {!loaded ? (
            <div style={{ fontSize: 13, color: palette.inkSoft, padding: "16px 0" }}>Loading your ledger…</div>
          ) : withRunning.length === 0 ? (
            <div style={{ fontSize: 13, color: palette.inkSoft, padding: "22px 0", fontStyle: "italic", textAlign: "center", border: `1px dashed ${palette.ruleLine}`, borderRadius: 8 }}>
              No entries yet for {MONTH_NAMES[month]}. Add your first one above.
            </div>
          ) : (
            <div style={{ border: `1px solid ${palette.cardBorder}`, borderRadius: 10, overflow: "hidden" }}>
              <div className="ml-table-row" style={{ display: "grid", gridTemplateColumns: "40px 1fr 100px 90px 90px 30px", fontFamily: fonts.mono, fontSize: 10.5, color: palette.inkSoft, letterSpacing: "0.05em", padding: "9px 12px", background: palette.pageShade, borderBottom: `1px solid ${palette.cardBorder}` }}>
                <span>DAY</span>
                <span>DESCRIPTION</span>
                <span className="ml-cat-col">CATEGORY</span>
                <span style={{ textAlign: "right" }}>AMOUNT</span>
                <span style={{ textAlign: "right" }}>BALANCE</span>
                <span></span>
              </div>
              {withRunning.map((e) => (
                <div key={e.id} className="ml-row ml-table-row" style={{ display: "grid", gridTemplateColumns: "40px 1fr 100px 90px 90px 30px", fontSize: 13, padding: "10px 12px", borderBottom: `1px solid ${palette.ruleLine}`, alignItems: "center" }}>
                  <span style={{ fontFamily: fonts.mono, color: palette.inkSoft, fontSize: 12 }}>{e.day}</span>
                  <span>{e.desc}</span>
                  <span className="ml-cat-col" style={{ fontSize: 12, color: palette.inkSoft }}>{e.category}</span>
                  <span style={{ textAlign: "right", fontFamily: fonts.mono, fontSize: 12.5, color: e.type === "income" ? palette.incomeDeep : palette.expenseDeep }}>
                    {e.type === "income" ? "+" : "-"}{fmtMoney(e.amount).replace("-", "")}
                  </span>
                  <span style={{ textAlign: "right", fontFamily: fonts.mono, fontSize: 12.5, color: e.running >= 0 ? palette.incomeDeep : palette.expenseDeep }}>
                    {fmtMoney(e.running)}
                  </span>
                  <button className="ml-del" onClick={() => removeEntry(e.id)} aria-label={`Delete ${e.desc}`}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category breakdown */}
        {categoryTotals.length > 0 && (
          <div>
            <div style={{ fontFamily: fonts.voice, fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Where it went</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {categoryTotals.map(([cat, amt]) => (
                <div key={cat} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 12, width: 100, flexShrink: 0, color: palette.inkSoft }}>{cat}</span>
                  <div style={{ flex: 1, background: palette.pageShade, borderRadius: 4, height: 11, overflow: "hidden" }}>
                    <div style={{ width: `${maxCategory ? (amt / maxCategory) * 100 : 0}%`, background: palette.brassDim, height: "100%", borderRadius: 4, transition: "width 0.3s ease" }} />
                  </div>
                  <span style={{ fontFamily: fonts.mono, fontSize: 12, width: 80, textAlign: "right" }}>{fmtMoney(amt)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        </div>
        )}
      </div>
    </div>
  );
}

function SavingsView({ goals, loaded, onAddGoal, onRemoveGoal, onContribute, onRemoveContribution, goalSaved }) {
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [error, setError] = useState("");

  function submitGoal(e) {
    e.preventDefault();
    if (!name.trim()) { setError("Name the goal first."); return; }
    const targetNum = target ? parseFloat(target) : null;
    if (target && (Number.isNaN(targetNum) || targetNum <= 0)) { setError("Target must be greater than zero."); return; }
    setError("");
    onAddGoal(name.trim(), targetNum);
    setName(""); setTarget(""); setShowAdd(false);
  }

  if (!loaded) {
    return <div style={{ fontSize: 13, color: palette.inkSoft, padding: "16px 0" }}>Loading your savings…</div>;
  }

  return (
    <div className="ml-fade">
      {(goals || []).length === 0 && !showAdd && (
        <div style={{ fontSize: 13, color: palette.inkSoft, padding: "26px 0", fontStyle: "italic", textAlign: "center", border: `1px dashed ${palette.ruleLine}`, borderRadius: 8, marginBottom: 18 }}>
          No savings goals yet. Start one to track money set aside each month.
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 18 }}>
        {(goals || []).map((g) => (
          <GoalCard
            key={g.id}
            goal={g}
            saved={goalSaved(g)}
            onRemove={() => onRemoveGoal(g.id)}
            onContribute={(type, amount, note) => onContribute(g.id, type, amount, note)}
            onRemoveContribution={(cid) => onRemoveContribution(g.id, cid)}
          />
        ))}
      </div>

      {showAdd ? (
        <form onSubmit={submitGoal} style={{ background: "#fff", border: `1px solid ${palette.cardBorder}`, borderRadius: 10, padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontFamily: fonts.voice, fontSize: 15, fontWeight: 600 }}>New savings goal</div>
            <button type="button" className="ml-goal-del" onClick={() => setShowAdd(false)} aria-label="Cancel"><X size={16} /></button>
          </div>
          <div className="ml-form-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8, marginBottom: 10 }}>
            <input className="ml-input" placeholder="e.g. Laptop fund" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            <input className="ml-input" type="number" min="0" step="0.01" placeholder="Target (optional)" value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          {error && <div style={{ fontSize: 13, color: palette.expenseDeep, marginBottom: 10 }}>{error}</div>}
          <button type="submit" className="ml-submit"><Plus size={15} /> Create goal</button>
        </form>
      ) : (
        <button className="ml-submit" onClick={() => setShowAdd(true)}><Plus size={15} /> New savings goal</button>
      )}
    </div>
  );
}

function GoalCard({ goal, saved, onRemove, onContribute, onRemoveContribution }) {
  const [showLog, setShowLog] = useState(false);
  const [showForm, setShowForm] = useState(null); // "deposit" | "withdraw" | null
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const pct = goal.target ? Math.min(100, Math.max(0, (saved / goal.target) * 100)) : null;

  function submitContribution(e) {
    e.preventDefault();
    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum <= 0 || Number.isNaN(amountNum)) { setError("Enter an amount greater than zero."); return; }
    setError("");
    onContribute(showForm, Math.round(amountNum * 100) / 100, note.trim());
    setAmount(""); setNote(""); setShowForm(null);
  }

  return (
    <div className="ml-goal-card">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
        <div>
          <div style={{ fontFamily: fonts.voice, fontSize: 16, fontWeight: 600 }}>{goal.name}</div>
          <div style={{ fontFamily: fonts.mono, fontSize: 13, color: palette.incomeDeep, marginTop: 2 }}>
            {fmtMoney(saved)}{goal.target ? <span style={{ color: palette.inkSoft }}> of {fmtMoney(goal.target)}</span> : null}
          </div>
        </div>
        <button className="ml-goal-del" onClick={onRemove} aria-label={`Delete ${goal.name}`}><Trash2 size={15} /></button>
      </div>

      {pct !== null && (
        <div style={{ background: palette.pageShade, borderRadius: 4, height: 10, overflow: "hidden", marginBottom: 12 }}>
          <div style={{ width: `${pct}%`, background: palette.income, height: "100%", borderRadius: 4, transition: "width 0.3s ease" }} />
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginBottom: showForm ? 10 : 0 }}>
        <button className="ml-mini-btn deposit" onClick={() => { setShowForm(showForm === "deposit" ? null : "deposit"); setError(""); }}>
          <ArrowUpRight size={14} /> Add money
        </button>
        <button className="ml-mini-btn withdraw" onClick={() => { setShowForm(showForm === "withdraw" ? null : "withdraw"); setError(""); }}>
          <ArrowDownRight size={14} /> Withdraw
        </button>
        {goal.contributions.length > 0 && (
          <button className="ml-mini-btn" style={{ marginLeft: "auto" }} onClick={() => setShowLog((s) => !s)}>
            {showLog ? "Hide" : "History"} ({goal.contributions.length})
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={submitContribution} style={{ display: "flex", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
          <input className="ml-input" style={{ flex: "1 1 100px" }} type="number" min="0" step="0.01" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
          <input className="ml-input" style={{ flex: "2 1 140px" }} placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
          <button type="submit" className="ml-submit" style={{ background: showForm === "deposit" ? palette.income : palette.expense }}>
            {showForm === "deposit" ? "Deposit" : "Withdraw"}
          </button>
          {error && <div style={{ fontSize: 12.5, color: palette.expenseDeep, width: "100%" }}>{error}</div>}
        </form>
      )}

      {showLog && (
        <div style={{ marginTop: 10, borderTop: `1px dashed ${palette.ruleLine}`, paddingTop: 10 }}>
          {goal.contributions.slice().reverse().map((c) => (
            <div key={c.id} className="ml-contrib-row" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0", fontSize: 12.5 }}>
              <span style={{ color: palette.inkSoft }}>{c.note || (c.type === "deposit" ? "Deposit" : "Withdrawal")}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontFamily: fonts.mono, color: c.type === "deposit" ? palette.incomeDeep : palette.expenseDeep }}>
                  {c.type === "deposit" ? "+" : "-"}{fmtMoney(c.amount)}
                </span>
                <button className="ml-del" style={{ opacity: 0.5 }} onClick={() => onRemoveContribution(c.id)} aria-label="Delete entry">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value, color, bg, bold }) {
  return (
    <div style={{ background: "#fff", border: `1px solid ${palette.cardBorder}`, borderRadius: 10, padding: "13px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, background: bg, display: "flex", alignItems: "center", justifyContent: "center", color }}>
          {icon}
        </div>
        <div style={{ fontSize: 11, color: palette.inkSoft, letterSpacing: "0.03em", textTransform: "uppercase" }}>
          {label}
        </div>
      </div>
      <div style={{ fontFamily: fonts.mono, fontSize: 20, fontWeight: bold ? 500 : 400, color }}>
        {fmtMoney(value)}
      </div>
    </div>
  );
}
