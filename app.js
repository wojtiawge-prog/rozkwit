import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Dumbbell, Droplets, CheckCircle2, CalendarDays, ListTodo, Utensils, ShoppingBag, Quote, Plus, Check, ChevronRight, ChevronLeft, ChevronUp, ChevronDown, Pencil, Trash2, Flame, Sun, Sunset, Flower2, Play, Pause, Minus, RotateCcw } from "lucide-react";
/* ── Storage: window.storage → localStorage → pamięć ── */
const mem = new Map();
const lsGet = (k) => { try {
    if (typeof localStorage !== "undefined") {
        const v = localStorage.getItem(k);
        if (v != null)
            return v;
    }
}
catch (e) { } return mem.has(k) ? mem.get(k) : null; };
const store = {
    async get(k) { try {
        if (typeof window !== "undefined" && window.storage) {
            const r = await Promise.race([Promise.resolve(window.storage.get(k)).catch(() => undefined), new Promise((res) => setTimeout(() => res(undefined), 700))]);
            if (r === undefined || r === null)
                return lsGet(k);
            return r.value != null ? r.value : null;
        }
    }
    catch (e) { } return lsGet(k); },
    async set(k, v) { try {
        if (typeof window !== "undefined" && window.storage) {
            await window.storage.set(k, v);
            return;
        }
    }
    catch (e) { } try {
        if (typeof localStorage !== "undefined") {
            localStorage.setItem(k, v);
            return;
        }
    }
    catch (e) { } mem.set(k, v); },
};
const load = async (k, fb) => { const r = await store.get(k); if (r == null)
    return fb; try {
    return JSON.parse(r);
}
catch {
    return fb;
} };
const save = (k, v) => store.set(k, JSON.stringify(v));
function usePersist(key, initial) {
    const [v, setV] = useState(initial);
    const [loaded, setLoaded] = useState(false);
    useEffect(() => { let c = false; (async () => { const r = await load(key, undefined); if (!c) {
        if (r !== undefined)
            setV(r);
        setLoaded(true);
    } })(); const t = setTimeout(() => !c && setLoaded(true), 900); return () => { c = true; clearTimeout(t); }; }, []);
    useEffect(() => { if (loaded)
        save(key, v); }, [v, loaded]);
    return [v, setV];
}
/* ── Helpers ── */
const pad = (n) => String(n).padStart(2, "0");
const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => dkey(new Date());
const doy = () => { const n = new Date(); const s = new Date(n.getFullYear(), 0, 0); return Math.floor((n - s) / 86400000); };
const WD = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];
const uid = () => Math.random().toString(36).slice(2, 9);
const buzz = (p) => { try {
    if (navigator.vibrate)
        navigator.vibrate(p);
}
catch (e) { } };
function weekKeys() { const out = []; const now = new Date(); const wd = (now.getDay() + 6) % 7; for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - wd + i);
    out.push(dkey(d));
} return out; }
const num = (v) => (v === "" || v == null ? 0 : +v) || 0;
/* ── Domyślne treści (edytowalne) ── */
const DEF_QUOTES = [
    { id: "q1", t: "Dyscyplina to wybór między tym, czego chcesz teraz, a tym, czego chcesz najbardziej." },
    { id: "q2", t: "Nie musisz być świetna, żeby zacząć. Musisz zacząć, żeby stać się świetna." },
    { id: "q3", t: "Najlepsza inwestycja to ta w samą siebie." },
    { id: "q4", t: "Siła rośnie z pokonywania tego, czego wczoraj jeszcze nie potrafiłaś." },
    { id: "q5", t: "Małe, codzienne kroki budują wielkie zmiany." },
    { id: "q6", t: "Twoje ciało słyszy wszystko, co mówi Twój umysł." },
    { id: "q7", t: "Spokój też jest formą siły." },
    { id: "q8", t: "Konsekwencja bije motywację." },
    { id: "q9", t: "Dbanie o siebie to nie luksus — to podstawa." },
    { id: "q10", t: "Postęp, nie perfekcja." },
    { id: "q11", t: "Odpoczynek to część treningu, nie nagroda za niego." },
    { id: "q12", t: "Jesteś dziełem w trakcie powstawania — i to jest piękne." },
];
const DEF_AFFS = [
    { id: "a1", t: "Jestem silniejsza niż wczoraj." },
    { id: "a2", t: "Buduję siłę i z czułością dbam o siebie." },
    { id: "a3", t: "Każdy posiłek mnie odżywia i wzmacnia." },
    { id: "a4", t: "Zasługuję na odpoczynek i jedzenie." },
    { id: "a5", t: "Robię dziś jedną rzecz dobrze dla siebie." },
    { id: "a6", t: "Jestem konsekwentna, nie idealna." },
    { id: "a7", t: "Mam w sobie spokój i siłę." },
    { id: "a8", t: "Z każdym dniem staję się silniejsza." },
    { id: "a9", t: "Jestem dla siebie życzliwa." },
];
const DEF_ROUTINE = [
    { id: "h2", n: "Białko w każdym posiłku" }, { id: "h3", n: "Trening / ruch" },
    { id: "h4", n: "Woda (8 szklanek)" }, { id: "h5", n: "Sen 7–8 h" },
    { id: "h6", n: "Pielęgnacja rano" }, { id: "h7", n: "Pielęgnacja wieczorem" }, { id: "h8", n: "Mobilność / rozciąganie" },
];
const DEF_TASKS = [
    { id: "t1", t: "Zaplanować treningi w tygodniu", pri: "high", done: false },
    { id: "t2", t: "Zrobić listę zakupów", pri: "med", done: false },
];
const DEF_STORES = [
    { id: "st_ah", name: "Albert Heijn" }, { id: "st_lidl", name: "Lidl" }, { id: "st_pol", name: "Polski Sklep" },
    { id: "st_act", name: "Action" }, { id: "st_dirk", name: "Dirk" }, { id: "st_drog", name: "Drogeria" },
];
const DEF_WORKOUTS = [
    { id: "ls", group: "Nogi", name: "Nogi — siła", ex: [
            { id: "lse1", n: "Przysiad ze sztangą", s: 5, r: "4–6", rest: 180 },
            { id: "lse2", n: "Hip thrust (wypychanie bioder)", s: 4, r: "5–6", rest: 150 },
            { id: "lse3", n: "Martwy ciąg rumuński (RDL)", s: 3, r: "6–8", rest: 150 },
            { id: "lse4", n: "Wykroki chodzone", s: 3, r: "8 / nogę", rest: 90 },
            { id: "lse5", n: "Wspięcia na palce", s: 4, r: "8–10", rest: 60 },
        ] },
    { id: "lb", group: "Nogi", name: "Nogi — budowa", ex: [
            { id: "lbe1", n: "Suwnica / hack przysiad", s: 4, r: "8–12", rest: 120 },
            { id: "lbe2", n: "Bułgarskie przysiady", s: 3, r: "8–10 / nogę", rest: 90 },
            { id: "lbe3", n: "Hip thrust (objętościowo)", s: 3, r: "10–12", rest: 90 },
            { id: "lbe4", n: "Uginanie nóg (leg curl)", s: 3, r: "12", rest: 75 },
            { id: "lbe5", n: "Odwodzenie nóg (abduktor)", s: 3, r: "15", rest: 60 },
            { id: "lbe6", n: "Wspięcia na palce", s: 4, r: "12–15", rest: 45 },
        ] },
    { id: "us", group: "Góra", name: "Góra — siła", ex: [
            { id: "use1", n: "Wyciskanie sztangi/hantli leżąc", s: 4, r: "4–6", rest: 150 },
            { id: "use2", n: "Wiosłowanie sztangą/hantlą", s: 4, r: "5–6", rest: 150 },
            { id: "use3", n: "Wyciskanie nad głowę (OHP)", s: 3, r: "5", rest: 120 },
            { id: "use4", n: "Podciąganie / ściąganie drążka", s: 3, r: "max", rest: 120 },
            { id: "use5", n: "Face pull", s: 3, r: "12–15", rest: 60 },
        ] },
    { id: "uh", group: "Góra", name: "Góra — uzupełnienie", ex: [
            { id: "uhe1", n: "Wyciskanie hantli skos w górę", s: 4, r: "6–8", rest: 120 },
            { id: "uhe2", n: "Ściąganie drążka / podciąganie", s: 4, r: "6–8", rest: 90 },
            { id: "uhe3", n: "Wyciskanie hantli nad głowę", s: 3, r: "8", rest: 90 },
            { id: "uhe4", n: "Uginanie ramion (biceps)", s: 3, r: "10–12", rest: 60 },
            { id: "uhe5", n: "Prostowanie ramion (triceps)", s: 3, r: "10–12", rest: 60 },
        ] },
];
/* ── Cera (bez SPF) ── */
const DEF_AM = [
    { id: "am1", t: "Delikatne oczyszczenie", d: "Rano łagodny żel lub samo przemycie letnią wodą — nie zmywaj skóry „do skrzypienia”." },
    { id: "am2", t: "Antyoksydant — wit. C (opcjonalnie)", d: "Rozjaśnia, wspiera równy koloryt, chroni przed wolnymi rodnikami. Na suchą skórę." },
    { id: "am3", t: "Nawilżenie", d: "Serum z kwasem hialuronowym i/lub lekki krem. Nawilżona skóra = mniej podrażnień." },
    { id: "am4", t: "Krem pod oczy (opcjonalnie)", d: "Delikatnie wklepuj serdecznym palcem, nie pocieraj." },
];
const DEF_PM = [
    { id: "pm1", t: "Demakijaż", d: "Jeśli był makijaż: najpierw olejek lub balsam myjący, potem żel (podwójne oczyszczanie)." },
    { id: "pm2", t: "Oczyszczenie", d: "Łagodny żel myjący dopasowany do typu skóry." },
    { id: "pm3", t: "Składnik aktywny", d: "Naprzemiennie: retinoid (2–3× w tyg.) ALBO kwas azelainowy / niacynamid. Zacznij rzadko i obserwuj skórę." },
    { id: "pm4", t: "Nawilżenie / regeneracja", d: "Krem z ceramidami. W suche dni „zamknij” go odrobiną oleju lub balsamu." },
];
const DEF_SKINWEEK = [
    { id: "sw1", t: "Peeling chemiczny (BHA/AHA)", d: "1–2× w tygodniu, w dni bez retinoidu. Wygładza, odblokowuje pory, rozjaśnia." },
    { id: "sw2", t: "Maska nawilżająca", d: "1–2× w tygodniu, gdy skóra potrzebuje ukojenia." },
    { id: "sw3", t: "Czysta poszewka", d: "Wymieniaj co 2–3 dni — mniej bakterii, mniej wyprysków." },
];
const DEF_INGR = [
    { id: "in1", n: "Retinoid", what: "Tekstura, drobne zmarszczki, koloryt, pory.", how: "Wieczorem, mała ilość. Wprowadzaj powoli i obserwuj skórę." },
    { id: "in2", n: "Witamina C", what: "Rozjaśnia, równy koloryt, ochrona antyoksydacyjna.", how: "Rano, na suchą skórę." },
    { id: "in3", n: "Niacynamid", what: "Reguluje sebum, zwęża pory, koi zaczerwienienia.", how: "Rano lub wieczorem, dobrze tolerowany." },
    { id: "in4", n: "Kwas azelainowy", what: "Przebarwienia, zaczerwienienia, niedoskonałości.", how: "Łagodny — świetny dla wrażliwej skóry." },
    { id: "in5", n: "Kwas hialuronowy", what: "Nawilżenie, „wypełnienie” skóry wodą.", how: "Na lekko wilgotną skórę, potem krem." },
    { id: "in6", n: "BHA / AHA", what: "Złuszczanie, gładkość, pory.", how: "1–2× w tyg., nie z retinoidem tej samej nocy." },
    { id: "in7", n: "Ceramidy", what: "Wzmacniają barierę, zatrzymują wodę.", how: "W kremie — dla każdego typu skóry." },
];
const DEF_SKINRULES = [
    { id: "skr1", r: "Wprowadzaj nowe aktywy pojedynczo (1 na ~2 tyg.) i rób test na małym fragmencie skóry." },
    { id: "skr2", r: "Nie łącz retinoidu z mocnymi kwasami tej samej nocy — to przepis na podrażnienie." },
    { id: "skr3", r: "Mniej znaczy więcej — nadmierne złuszczanie niszczy barierę (pieczenie, suchość)." },
    { id: "skr4", r: "Nie wyciskaj — przy skłonności do przebarwień zostają ciemne ślady." },
    { id: "skr5", r: "Sen, woda i mniej stresu robią dla skóry tyle, co kosmetyki." },
];
/* ── Style (ciemniejszy motyw, mniej różu) ── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Hanken+Grotesk:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap');
.rk * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
.rk { --bg:#0c090b; --bg2:#110e13; --surface:#171218; --surface2:#1e1820; --line:rgba(255,255,255,.06); --line2:rgba(255,255,255,.12);
  --text:#ece5ea; --muted:#998a96; --faint:#5f5360; --rose:#b3788c; --rose-deep:#8c5a6c; --gold:#cba876; --sage:#83ab93;
  --green:#83ab93; --green2:#a3cdb2; --green-glow:rgba(131,171,147,.5);
  --rose-soft:rgba(179,120,140,.12); --gold-soft:rgba(203,168,118,.12);
  --display:'Fraunces',Georgia,serif; --body:'Hanken Grotesk',system-ui,sans-serif; --mono:'JetBrains Mono',monospace;
  font-family:var(--body); color:var(--text); background:var(--bg); }
.rk h1,.rk h2,.rk h3 { font-family:var(--display); }
@keyframes rkfade { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }
.rk input, .rk textarea, .rk button { font-family:inherit; }
.rk ::-webkit-scrollbar{ width:0; height:0; }
.noscroll::-webkit-scrollbar{ display:none; }
`;
const card = { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 18, padding: 16 };
const sectionTitle = { fontSize: 11.5, fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase", color: "var(--faint)", margin: "24px 2px 11px" };
const btnRose = { width: "100%", padding: "14px", borderRadius: 14, border: "none", cursor: "pointer", background: "linear-gradient(135deg,var(--rose),var(--rose-deep))", color: "#fff", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 };
const btnGhost = { width: "100%", padding: "13px", borderRadius: 13, border: "1px solid var(--line2)", cursor: "pointer", background: "transparent", color: "var(--text)", fontWeight: 600, fontSize: 14 };
const iconBtn = { background: "var(--surface2)", border: "1px solid var(--line)", borderRadius: 11, width: 38, height: 38, display: "grid", placeItems: "center", cursor: "pointer", color: "var(--text)", flexShrink: 0 };
const input = { width: "100%", padding: "12px 13px", borderRadius: 12, border: "1px solid var(--line2)", background: "var(--bg2)", color: "var(--text)", fontSize: 15, outline: "none" };
const label = { fontSize: 12, fontWeight: 700, color: "var(--muted)", display: "block", margin: "14px 0 6px" };
const timerBtn = (primary) => ({ width: 44, height: 38, borderRadius: 11, cursor: "pointer", display: "grid", placeItems: "center", flexShrink: 0, border: primary ? "none" : "1px solid var(--line2)", background: primary ? "var(--green)" : "var(--surface2)", color: primary ? "#0c1610" : "var(--text)" });
function Card({ children, style, onClick, pad: p }) { return React.createElement("div", { onClick: onClick, style: { ...card, ...(p != null ? { padding: p } : {}), ...style } }, children); }
function Bar({ pct, color }) { return React.createElement("div", { style: { height: 8, borderRadius: 9, background: "var(--surface2)", overflow: "hidden" } },
    React.createElement("div", { style: { height: "100%", width: `${Math.max(0, Math.min(100, pct))}%`, background: color, borderRadius: 9, transition: "width .3s" } })); }
function Ring({ pct = 0, size = 56, stroke = 5, color = "var(--rose)", glow, children }) {
    const R = (size - stroke) / 2 - 1, C = 2 * Math.PI * R, p = Math.max(0, Math.min(100, pct));
    return (React.createElement("div", { style: { position: "relative", width: size, height: size, flexShrink: 0 } },
        React.createElement("svg", { width: size, height: size, style: { transform: "rotate(-90deg)", filter: glow ? `drop-shadow(0 0 5px ${color})` : "none" } },
            React.createElement("circle", { cx: size / 2, cy: size / 2, r: R, fill: "none", stroke: "var(--line2)", strokeWidth: stroke }),
            React.createElement("circle", { cx: size / 2, cy: size / 2, r: R, fill: "none", stroke: color, strokeWidth: stroke, strokeLinecap: "round", strokeDasharray: C, strokeDashoffset: C * (1 - p / 100), style: { transition: "stroke-dashoffset .4s" } })),
        React.createElement("div", { style: { position: "absolute", inset: 0, display: "grid", placeItems: "center" } }, children != null ? children : React.createElement("span", { style: { fontFamily: "var(--mono)", fontWeight: 700, fontSize: 13 } },
            Math.round(p),
            "%"))));
}
function Sheet({ open, onClose, title, children }) {
    if (!open)
        return null;
    return (React.createElement("div", { onClick: onClose, style: { position: "fixed", inset: 0, zIndex: 90, background: "rgba(4,2,3,.66)", display: "flex", alignItems: "flex-end", justifyContent: "center", backdropFilter: "blur(2px)" } },
        React.createElement("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 480, background: "var(--bg2)", borderRadius: "22px 22px 0 0", border: "1px solid var(--line)", borderBottom: "none", padding: "10px 18px calc(22px + env(safe-area-inset-bottom))", maxHeight: "88vh", overflowY: "auto", animation: "rkfade .2s ease" } },
            React.createElement("div", { style: { width: 38, height: 4, borderRadius: 9, background: "var(--line2)", margin: "0 auto 14px" } }),
            title && React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 700, fontSize: 20, marginBottom: 12 } }, title),
            children)));
}
function Collapsible({ head, children, openInit }) {
    const [o, setO] = useState(!!openInit);
    return (React.createElement(Card, { style: { marginBottom: 11, padding: 0, overflow: "hidden" } },
        React.createElement("button", { onClick: () => setO(!o), style: { width: "100%", background: "none", border: "none", cursor: "pointer", color: "var(--text)", textAlign: "left", padding: 16, display: "flex", alignItems: "center", gap: 12 } },
            React.createElement("div", { style: { flex: 1 } }, head),
            React.createElement(ChevronRight, { size: 19, color: "var(--faint)", style: { transform: o ? "rotate(90deg)" : "none", transition: "transform .2s", flexShrink: 0 } })),
        o && React.createElement("div", { style: { padding: "0 16px 16px", animation: "rkfade .2s ease" } }, children)));
}
function EditBar({ c }) {
    if (!c || !c.edit)
        return null;
    const b = { background: "var(--surface2)", border: "1px solid var(--line)", borderRadius: 8, width: 32, height: 30, display: "grid", placeItems: "center", cursor: "pointer", color: "var(--muted)", padding: 0 };
    return (React.createElement("div", { style: { display: "flex", gap: 6, justifyContent: "flex-end", marginTop: 11 } },
        React.createElement("button", { style: b, onClick: c.onUp },
            React.createElement(ChevronUp, { size: 15 })),
        React.createElement("button", { style: b, onClick: c.onDown },
            React.createElement(ChevronDown, { size: 15 })),
        React.createElement("button", { style: b, onClick: c.onEdit },
            React.createElement(Pencil, { size: 14 })),
        React.createElement("button", { style: { ...b, color: "var(--rose-deep)" }, onClick: c.onDelete },
            React.createElement(Trash2, { size: 14 }))));
}
function EditList({ items, setItems, edit, fields, newItem, renderRead, addLabel = "Dodaj", title = "pozycja" }) {
    const [form, setForm] = useState(null);
    const change = (k, v) => setForm((f) => ({ ...f, data: { ...f.data, [k]: v } }));
    const submit = () => { setItems((arr) => { if (form.mode === "edit") {
        const n = [...arr];
        n[form.idx] = { ...n[form.idx], ...form.data };
        return n;
    } return [...arr, { id: uid(), ...form.data }]; }); setForm(null); };
    const del = (idx) => setItems((arr) => arr.filter((_, i) => i !== idx));
    const move = (idx, dir) => setItems((arr) => { const j = idx + dir; if (j < 0 || j >= arr.length)
        return arr; const n = [...arr]; const t = n[idx]; n[idx] = n[j]; n[j] = t; return n; });
    return (React.createElement(React.Fragment, null,
        (items || []).map((it, idx) => renderRead(it, idx, { edit, onEdit: () => setForm({ mode: "edit", idx, data: { ...it } }), onDelete: () => del(idx), onUp: () => move(idx, -1), onDown: () => move(idx, 1) })),
        edit && React.createElement("button", { onClick: () => setForm({ mode: "new", data: newItem() }), style: { ...btnGhost, borderStyle: "dashed", marginTop: 2, marginBottom: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 7 } },
            React.createElement(Plus, { size: 17 }),
            " ",
            addLabel),
        React.createElement(Sheet, { open: !!form, onClose: () => setForm(null), title: (form && form.mode === "edit" ? "Edytuj — " : "Dodaj — ") + title },
            form && fields.map((f) => (React.createElement("div", { key: f.k },
                React.createElement("label", { style: label }, f.label),
                f.multiline
                    ? React.createElement("textarea", { rows: f.rows || 2, value: form.data[f.k] || "", onChange: (e) => change(f.k, e.target.value), style: { ...input, resize: "vertical", lineHeight: 1.45 } })
                    : React.createElement("input", { type: f.numf ? "number" : "text", inputMode: f.numf ? "numeric" : undefined, value: form.data[f.k] == null ? "" : form.data[f.k], onChange: (e) => change(f.k, f.numf ? (e.target.value === "" ? "" : +e.target.value) : e.target.value), placeholder: f.ph || "", style: input })))),
            React.createElement("button", { style: { ...btnRose, marginTop: 16 }, onClick: submit }, "Zapisz"))));
}
function Head({ title, sub, icon: Ic, right }) {
    return (React.createElement("header", { style: { paddingTop: 18, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 } },
        React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 12.5, color: "var(--muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 } },
                Ic && React.createElement(Ic, { size: 14, color: "var(--rose)" }),
                " ",
                sub),
            React.createElement("h1", { style: { margin: "3px 0 0", fontSize: 28, fontWeight: 600, letterSpacing: "-.01em" } }, title)),
        right));
}
function TitleBody({ it, c, color }) { return React.createElement(Card, { style: { marginBottom: 10 } },
    React.createElement("div", { style: { fontWeight: 700, fontSize: 14.5, color } }, it.t),
    React.createElement("div", { style: { fontSize: 13, color: "var(--muted)", marginTop: 4, lineHeight: 1.5 } }, it.d),
    React.createElement(EditBar, { c: c })); }
const TB_FIELDS = [{ k: "t", label: "Tytuł" }, { k: "d", label: "Opis", multiline: true }];
const PRI = { high: { l: "Wysoki", c: "var(--rose)" }, med: { l: "Średni", c: "var(--gold)" }, low: { l: "Niski", c: "var(--sage)" } };
const PW = { high: 0, med: 1, low: 2 };
/* ── Dziś ── */
function Start({ go, edit }) {
    const [quotes, setQuotes] = usePersist("rk4_quotes", DEF_QUOTES);
    const [affs, setAffs] = usePersist("rk4_affs", DEF_AFFS);
    const [routine, setRoutine] = usePersist("rk4_habits", DEF_ROUTINE);
    const [hlog, setHlog] = usePersist("rk4_hlog", {});
    const [tasks, setTasks] = usePersist("rk4_tasks", DEF_TASKS);
    const [qt, setQt] = useState("");
    const tk = todayKey();
    const i = doy();
    const quote = (quotes && quotes.length) ? quotes[i % quotes.length] : { t: "" };
    const aff = (affs && affs.length) ? affs[i % affs.length] : { t: "" };
    const togH = (id) => setHlog((p) => ({ ...p, [tk]: { ...(p[tk] || {}), [id]: !(p[tk] || {})[id] } }));
    const doneH = (routine || []).filter((h) => (hlog[tk] || {})[h.id]).length;
    const open = (tasks || []).filter((t) => !t.done).slice().sort((a, b) => (PW[a.pri] ?? 1) - (PW[b.pri] ?? 1));
    const addTask = () => { if (!qt.trim())
        return; setTasks([{ id: uid(), t: qt.trim(), pri: "med", done: false }, ...(tasks || [])]); setQt(""); };
    const togT = (id) => setTasks((tasks || []).map((x) => x.id === id ? { ...x, done: !x.done } : x));
    const hr = new Date().getHours();
    const greet = hr < 12 ? "Dzień dobry" : hr < 18 ? "Dobre popołudnie" : "Dobry wieczór";
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement("div", { style: { paddingTop: 18 } },
            React.createElement("div", { style: { fontSize: 13, color: "var(--muted)", fontWeight: 600 } }, greet),
            React.createElement("h1", { style: { margin: "2px 0 0", fontSize: 30, fontWeight: 600, letterSpacing: "-.01em" } }, "Dzi\u015B")),
        React.createElement(Card, { style: { marginTop: 16, background: "var(--gold-soft)", borderColor: "rgba(203,168,118,.28)" } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 7 } },
                React.createElement(Quote, { size: 15, color: "var(--gold)" }),
                React.createElement("span", { style: { fontSize: 11, fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--gold)" } }, "Cytat dnia")),
            React.createElement("div", { style: { fontFamily: "var(--display)", fontSize: 19, fontWeight: 500, lineHeight: 1.4, marginTop: 9, fontStyle: "italic" } },
                "\u201E",
                quote.t,
                "\u201D")),
        React.createElement(Card, { style: { marginTop: 11, background: "var(--rose-soft)", borderColor: "rgba(179,120,140,.28)" } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 7 } },
                React.createElement(Sparkles, { size: 15, color: "var(--rose)" }),
                React.createElement("span", { style: { fontSize: 11, fontWeight: 800, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--rose)" } }, "Afirmacja dnia")),
            React.createElement("div", { style: { fontFamily: "var(--display)", fontSize: 19, fontWeight: 500, lineHeight: 1.4, marginTop: 9, fontStyle: "italic" } },
                "\u201E",
                aff.t,
                "\u201D")),
        React.createElement("div", { style: { ...sectionTitle, display: "flex", justifyContent: "space-between" } },
            React.createElement("span", null, "Rutyna dnia"),
            React.createElement("span", { style: { letterSpacing: 0, textTransform: "none", color: "var(--muted)" } },
                doneH,
                "/",
                (routine || []).length)),
        React.createElement(Card, { style: { padding: "6px 14px" } },
            (routine || []).length === 0 && React.createElement("div", { style: { color: "var(--muted)", fontSize: 13, padding: "10px 0", textAlign: "center" } }, "Rutyn\u0119 dodasz w zak\u0142adce Nawyki."),
            (routine || []).map((h, idx) => {
                const on = (hlog[tk] || {})[h.id];
                return (React.createElement("button", { key: h.id, onClick: () => togH(h.id), style: { width: "100%", display: "flex", alignItems: "center", gap: 12, background: "none", border: "none", borderTop: idx ? "1px solid var(--line)" : "none", cursor: "pointer", color: "var(--text)", padding: "12px 0", textAlign: "left" } },
                    React.createElement("span", { style: { width: 24, height: 24, borderRadius: 8, flexShrink: 0, border: on ? "none" : "2px solid var(--line2)", background: on ? "var(--sage)" : "transparent", display: "grid", placeItems: "center" } }, on && React.createElement(Check, { size: 15, color: "#0c1610", strokeWidth: 3 })),
                    React.createElement("span", { style: { flex: 1, fontWeight: 600, fontSize: 14.5, opacity: on ? .6 : 1, textDecoration: on ? "line-through" : "none" } }, h.n)));
            })),
        React.createElement("div", { style: { ...sectionTitle, display: "flex", justifyContent: "space-between" } },
            React.createElement("span", null, "Zadania na dzi\u015B"),
            React.createElement("span", { onClick: () => go("zadania"), style: { letterSpacing: 0, textTransform: "none", color: "var(--rose)", cursor: "pointer" } }, "wszystkie \u203A")),
        React.createElement(Card, { style: { padding: "12px 14px" } },
            React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: open.length ? 12 : 0 } },
                React.createElement("input", { value: qt, onChange: (e) => setQt(e.target.value), placeholder: "Dodaj zadanie na dzi\u015B\u2026", style: { ...input, padding: "10px 12px" }, onKeyDown: (e) => { if (e.key === "Enter")
                        addTask(); } }),
                React.createElement("button", { onClick: addTask, style: { ...iconBtn, background: "var(--rose)", color: "#fff", border: "none" } },
                    React.createElement(Plus, { size: 19 }))),
            open.length === 0 ? React.createElement("div", { style: { color: "var(--muted)", fontSize: 13, textAlign: "center", padding: "6px 0 4px" } }, "Brak zada\u0144 \u2014 dodaj powy\u017Cej.") :
                open.map((x, idx) => {
                    const p = PRI[x.pri] || PRI.med;
                    return (React.createElement("div", { key: x.id, style: { display: "flex", alignItems: "center", gap: 11, padding: "10px 0", borderTop: idx ? "1px solid var(--line)" : "none" } },
                        React.createElement("button", { onClick: () => togT(x.id), style: { width: 22, height: 22, borderRadius: 7, flexShrink: 0, cursor: "pointer", padding: 0, border: `2px solid ${p.c}`, background: "transparent" } }),
                        React.createElement("span", { style: { flex: 1, fontSize: 14, fontWeight: 600 } }, x.t),
                        React.createElement("span", { style: { width: 7, height: 7, borderRadius: 9, background: p.c, flexShrink: 0 } })));
                })),
        edit && (React.createElement(React.Fragment, null,
            React.createElement("div", { style: sectionTitle }, "Pula cytat\u00F3w"),
            React.createElement(EditList, { items: quotes, setItems: setQuotes, edit: edit, fields: [{ k: "t", label: "Cytat", multiline: true }], newItem: () => ({ t: "" }), addLabel: "Dodaj cytat", title: "cytat", renderRead: (it, idx, c) => React.createElement(Card, { key: it.id, style: { marginBottom: 8, padding: "12px 14px" } },
                    React.createElement("div", { style: { fontSize: 13.5, fontStyle: "italic", lineHeight: 1.45 } },
                        "\u201E",
                        it.t,
                        "\u201D"),
                    React.createElement(EditBar, { c: c })) }),
            React.createElement("div", { style: sectionTitle }, "Pula afirmacji"),
            React.createElement(EditList, { items: affs, setItems: setAffs, edit: edit, fields: [{ k: "t", label: "Afirmacja", multiline: true }], newItem: () => ({ t: "" }), addLabel: "Dodaj afirmacj\u0119", title: "afirmacja", renderRead: (it, idx, c) => React.createElement(Card, { key: it.id, style: { marginBottom: 8, padding: "12px 14px" } },
                    React.createElement("div", { style: { fontSize: 13.5, fontStyle: "italic", lineHeight: 1.45 } },
                        "\u201E",
                        it.t,
                        "\u201D"),
                    React.createElement(EditBar, { c: c })) })))));
}
/* ── Trening (timer + serie, edytowalny) ── */
function Train({ edit, timer, setTimer, startTimer }) {
    const [workouts, setWorkouts] = usePersist("rk4_workouts", DEF_WORKOUTS);
    const [setsLog, setSetsLog] = usePersist("rk4_sets", {});
    const [done, setDone] = usePersist("rk4_traindone", {});
    const [selId, setSelId] = useState((workouts[0] || {}).id);
    const tk = todayKey();
    const sel = (workouts || []).find((w) => w.id === selId) || workouts[0];
    if (!sel)
        return React.createElement("div", { style: { padding: "0 16px 30px" } },
            React.createElement(Head, { title: "Trening", sub: "Odhaczaj serie \u00B7 timer startuje sam", icon: Dumbbell }),
            React.createElement(Card, { style: { marginTop: 14 } }, "Brak trening\u00F3w."));
    const groups = [...new Set((workouts || []).map((w) => w.group))];
    const getArr = (ex) => setsLog[`${tk}_${ex.id}`] || Array(ex.s).fill(false);
    const totalSets = sel.ex.reduce((a, e) => a + (+e.s || 0), 0);
    const doneSets = sel.ex.reduce((a, e) => a + getArr(e).filter(Boolean).length, 0);
    const pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
    const wDone = !!done[`${tk}_${sel.id}`];
    const toggleSet = (ex, idx) => {
        buzz(8);
        const key = `${tk}_${ex.id}`;
        const arr = [...(setsLog[key] || Array(ex.s).fill(false))];
        const was = arr[idx];
        arr[idx] = !arr[idx];
        setSetsLog((p) => ({ ...p, [key]: arr }));
        if (!was && (+ex.rest) > 0)
            startTimer(+ex.rest, ex.n);
    };
    const finish = () => { buzz([100, 50, 100]); setDone((p) => ({ ...p, [`${tk}_${sel.id}`]: !p[`${tk}_${sel.id}`] })); };
    const reset = () => setSetsLog((p) => { const n = { ...p }; sel.ex.forEach((e) => { n[`${tk}_${e.id}`] = Array(e.s).fill(false); }); return n; });
    const adj = (d) => setTimer((t) => ({ ...t, left: Math.max(0, t.left + d), dur: Math.max(t.dur, t.left + d) }));
    const presets = [45, 60, 75, 90, 120, 180];
    const setSelEx = (updater) => setWorkouts((ws) => ws.map((w) => w.id === sel.id ? { ...w, ex: typeof updater === "function" ? updater(w.ex) : updater } : w));
    const renderEx = (ex, i, c) => {
        const arr = getArr(ex);
        const exDone = arr.filter(Boolean).length;
        return (React.createElement(Card, { key: ex.id, style: { marginBottom: 10 }, pad: 14 },
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 11 } },
                React.createElement("div", { style: { flex: 1, paddingRight: 8 } },
                    React.createElement("div", { style: { fontSize: 14.5, fontWeight: 700 } }, ex.n),
                    React.createElement("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 2 } },
                        ex.s,
                        " \u00D7 ",
                        ex.r,
                        (+ex.rest) > 0 ? ` · przerwa ${(+ex.rest) >= 60 ? `${Math.round(ex.rest / 60)} min` : `${ex.rest}s`}` : "")),
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: exDone === ex.s ? "var(--green2)" : "var(--faint)", whiteSpace: "nowrap" } },
                    exDone,
                    "/",
                    ex.s)),
            React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" } }, arr.map((on, idx) => (React.createElement("button", { key: idx, onClick: () => toggleSet(ex, idx), style: { width: 42, height: 42, borderRadius: 12, cursor: "pointer", fontFamily: "var(--display)", fontWeight: 800, fontSize: 15, border: on ? "none" : "1.5px solid var(--line2)", background: on ? "linear-gradient(135deg, var(--green2), var(--green))" : "var(--surface2)", color: on ? "#0c1610" : "var(--muted)", transition: "all .15s", boxShadow: on ? "0 4px 12px -5px var(--green-glow)" : "none" } }, on ? React.createElement(Check, { size: 18, strokeWidth: 3, style: { display: "block", margin: "0 auto" } }) : idx + 1)))),
            React.createElement(EditBar, { c: c })));
    };
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement(Head, { title: "Trening", sub: "Odhaczaj serie \u00B7 timer startuje sam", icon: Dumbbell }),
        React.createElement(Card, { style: { marginTop: 16, display: "flex", alignItems: "center", gap: 16 } },
            React.createElement(Ring, { pct: timer.dur ? (timer.left / timer.dur) * 100 : 0, size: 92, stroke: 8, glow: timer.running, color: timer.left === 0 ? "var(--gold)" : "var(--green)" },
                React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 800, fontSize: 21, fontVariantNumeric: "tabular-nums" } },
                    pad(Math.floor(timer.left / 60)),
                    ":",
                    pad(timer.left % 60))),
            React.createElement("div", { style: { flex: 1 } },
                React.createElement("div", { style: { fontSize: 12, color: "var(--muted)", marginBottom: 8 } }, timer.label),
                React.createElement("div", { style: { display: "flex", gap: 7, marginBottom: 9 } },
                    React.createElement("button", { onClick: () => setTimer((t) => ({ ...t, running: !t.running, left: t.left === 0 ? t.dur : t.left })), style: timerBtn(true) }, timer.running ? React.createElement(Pause, { size: 16 }) : React.createElement(Play, { size: 16 })),
                    React.createElement("button", { onClick: () => adj(-15), style: timerBtn() },
                        React.createElement(Minus, { size: 15 })),
                    React.createElement("button", { onClick: () => adj(15), style: timerBtn() },
                        React.createElement(Plus, { size: 15 })),
                    React.createElement("button", { onClick: () => setTimer((t) => ({ ...t, left: t.dur, running: false })), style: timerBtn() },
                        React.createElement(RotateCcw, { size: 14 }))),
                React.createElement("div", { style: { display: "flex", gap: 5, flexWrap: "wrap" } }, presets.map((p) => (React.createElement("button", { key: p, onClick: () => startTimer(p, "Przerwa"), style: { padding: "4px 9px", borderRadius: 8, fontSize: 11.5, fontWeight: 700, cursor: "pointer", border: "1px solid var(--line2)", background: timer.dur === p ? "var(--green)" : "var(--surface2)", color: timer.dur === p ? "#0c1610" : "var(--muted)" } }, p < 60 ? `${p}s` : `${p / 60}min`)))))),
        groups.map((g) => (React.createElement("div", { key: g },
            React.createElement("div", { style: sectionTitle }, g),
            React.createElement("div", { className: "noscroll", style: { display: "flex", gap: 8, overflowX: "auto", margin: "0 -16px", padding: "0 16px 4px" } }, (workouts || []).filter((w) => w.group === g).map((w) => (React.createElement("button", { key: w.id, onClick: () => setSelId(w.id), style: { padding: "11px 14px", borderRadius: 14, cursor: "pointer", textAlign: "left", minWidth: 150, flexShrink: 0, border: selId === w.id ? "1.5px solid var(--gold)" : "1px solid var(--line2)", background: selId === w.id ? "var(--gold-soft)" : "var(--surface)" } },
                React.createElement("div", { style: { fontSize: 13.5, fontWeight: 700, color: selId === w.id ? "var(--gold)" : "var(--text)" } }, w.name),
                React.createElement("div", { style: { fontSize: 11, color: "var(--muted)", marginTop: 2 } },
                    (w.ex || []).length,
                    " \u0107wicze\u0144")))))))),
        edit && (React.createElement(EditList, { items: workouts, setItems: setWorkouts, edit: edit, fields: [{ k: "name", label: "Nazwa treningu" }, { k: "group", label: "Grupa (np. Nogi / Góra)" }], newItem: () => ({ name: "Nowy trening", group: "Nogi", ex: [] }), addLabel: "Dodaj trening", title: "trening", renderRead: (w, idx, c) => React.createElement(Card, { key: w.id, style: { marginBottom: 8, display: "flex", alignItems: "center", gap: 10 } },
                React.createElement("span", { style: { flex: 1, fontWeight: 700, fontSize: 13.5 } },
                    w.name,
                    " ",
                    React.createElement("span", { style: { color: "var(--faint)", fontWeight: 500 } },
                        "\u00B7 ",
                        w.group)),
                React.createElement(EditBar, { c: { ...c, edit: true } })) })),
        React.createElement(Card, { style: { marginTop: 16, marginBottom: 4 } },
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
                React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 700, fontSize: 15 } }, sel.name),
                React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 800, fontSize: 16, color: pct === 100 ? "var(--gold)" : "var(--green2)" } },
                    pct,
                    "%")),
            React.createElement(Bar, { pct: pct, color: pct === 100 ? "var(--gold)" : "var(--green)" }),
            React.createElement("div", { style: { fontSize: 11.5, color: "var(--muted)", marginTop: 7 } },
                doneSets,
                "/",
                totalSets,
                " serii")),
        React.createElement("div", { style: { marginTop: 12 } },
            React.createElement(EditList, { items: sel.ex || [], setItems: setSelEx, edit: edit, fields: [{ k: "n", label: "Ćwiczenie" }, { k: "s", label: "Liczba serii", num: true }, { k: "r", label: "Powtórzenia", ph: "np. 8–12" }, { k: "rest", label: "Przerwa (sekundy)", num: true }], newItem: () => ({ n: "", s: 3, r: "", rest: 90 }), addLabel: "Dodaj \u0107wiczenie", title: "\u0107wiczenie", renderRead: renderEx })),
        React.createElement("div", { style: { display: "flex", gap: 10, marginTop: 4 } },
            React.createElement("button", { onClick: reset, style: { ...timerBtn(), width: "auto", flex: "0 0 auto", padding: "0 18px", height: 50, borderRadius: 14 } },
                React.createElement(RotateCcw, { size: 16 })),
            React.createElement("button", { onClick: finish, style: { ...btnRose, flex: 1, background: wDone ? "var(--surface2)" : "linear-gradient(135deg, var(--gold), #c79a55)", color: wDone ? "var(--green2)" : "#241400" } }, wDone ? "✓ Trening zaliczony" : "Zakończ trening"))));
}
/* ── Zadania ── */
function Zadania() {
    const [tasks, setTasks] = usePersist("rk4_tasks", DEF_TASKS);
    const [open, setOpen] = useState(false);
    const [t, setT] = useState("");
    const [pri, setPri] = useState("med");
    const add = () => { if (!t.trim())
        return; setTasks([{ id: uid(), t: t.trim(), pri, done: false }, ...(tasks || [])]); setT(""); setPri("med"); setOpen(false); };
    const tog = (id) => setTasks((tasks || []).map((x) => x.id === id ? { ...x, done: !x.done } : x));
    const del = (id) => setTasks((tasks || []).filter((x) => x.id !== id));
    const list = (tasks || []).slice().sort((a, b) => { if (a.done !== b.done)
        return a.done ? 1 : -1; return (PW[a.pri] ?? 1) - (PW[b.pri] ?? 1); });
    const openCount = (tasks || []).filter((x) => !x.done).length;
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement(Head, { title: "Zadania", sub: `${openCount} do zrobienia`, icon: ListTodo, right: React.createElement("button", { onClick: () => setOpen(true), style: iconBtn },
                React.createElement(Plus, { size: 19 })) }),
        React.createElement("div", { style: { marginTop: 14 } },
            list.length === 0 && React.createElement(Card, null,
                React.createElement("div", { style: { textAlign: "center", color: "var(--muted)", fontSize: 13.5, padding: "10px 0" } }, "Brak zada\u0144. Dodaj pierwsze plusem \u2191")),
            list.map((x) => {
                const p = PRI[x.pri] || PRI.med;
                return (React.createElement(Card, { key: x.id, style: { marginBottom: 8, padding: "13px 14px", display: "flex", alignItems: "center", gap: 11, opacity: x.done ? .55 : 1 } },
                    React.createElement("button", { onClick: () => tog(x.id), style: { width: 24, height: 24, borderRadius: 8, flexShrink: 0, cursor: "pointer", padding: 0, border: x.done ? "none" : `2px solid ${p.c}`, background: x.done ? "var(--sage)" : "transparent", display: "grid", placeItems: "center" } }, x.done && React.createElement(Check, { size: 15, color: "#0c1610", strokeWidth: 3 })),
                    React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                        React.createElement("div", { style: { fontSize: 14.5, fontWeight: 600, textDecoration: x.done ? "line-through" : "none" } }, x.t),
                        !x.done && React.createElement("div", { style: { fontSize: 11, color: p.c, fontWeight: 700, marginTop: 2 } },
                            "\u25CF ",
                            p.l)),
                    React.createElement("button", { onClick: () => del(x.id), style: { background: "none", border: "none", cursor: "pointer", color: "var(--faint)", padding: 4 } },
                        React.createElement(Trash2, { size: 15 }))));
            })),
        React.createElement(Sheet, { open: open, onClose: () => setOpen(false), title: "Nowe zadanie" },
            React.createElement("input", { value: t, onChange: (e) => setT(e.target.value), placeholder: "np. Um\u00F3wi\u0107 wizyt\u0119 u dermatologa", style: input, onKeyDown: (e) => { if (e.key === "Enter")
                    add(); } }),
            React.createElement("label", { style: label }, "Priorytet"),
            React.createElement("div", { style: { display: "flex", gap: 8 } }, ["high", "med", "low"].map((k) => { const p = PRI[k]; const on = pri === k; return React.createElement("button", { key: k, onClick: () => setPri(k), style: { flex: 1, padding: "10px", borderRadius: 11, cursor: "pointer", fontSize: 13, fontWeight: 700, border: on ? `1.5px solid ${p.c}` : "1px solid var(--line2)", background: on ? "var(--surface2)" : "transparent", color: on ? p.c : "var(--muted)" } }, p.l); })),
            React.createElement("button", { style: { ...btnRose, marginTop: 16 }, onClick: add }, "Dodaj zadanie"))));
}
/* ── Dieta (pusta: dziennik makro/mikro + lista zakupów) ── */
function SubTab({ on, onClick, icon: Ic, label }) {
    return React.createElement("button", { onClick: onClick, style: { flex: 1, padding: "11px", borderRadius: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontSize: 13.5, fontWeight: 700, border: on ? "1.5px solid var(--rose)" : "1px solid var(--line2)", background: on ? "var(--rose-soft)" : "transparent", color: on ? "var(--rose)" : "var(--muted)" } },
        React.createElement(Ic, { size: 16 }),
        label);
}
function Macro({ label, v, unit, c }) {
    return React.createElement("div", { style: { flex: 1, background: "var(--surface2)", borderRadius: 12, padding: "10px 8px", textAlign: "center" } },
        React.createElement("div", { style: { fontFamily: "var(--mono)", fontWeight: 700, fontSize: 16, color: c } },
            Math.round(v),
            React.createElement("span", { style: { fontSize: 10, color: "var(--muted)" } }, unit)),
        React.createElement("div", { style: { fontSize: 10.5, color: "var(--muted)", marginTop: 2 } }, label));
}
function FoodDiary() {
    const [food, setFood] = usePersist("rk4_food", {});
    const [view, setView] = useState(todayKey());
    const [form, setForm] = useState(null);
    const list = food[view] || [];
    const tot = list.reduce((a, e) => ({ kcal: a.kcal + num(e.kcal), b: a.b + num(e.b), w: a.w + num(e.w), t: a.t + num(e.t), f: a.f + num(e.f) }), { kcal: 0, b: 0, w: 0, t: 0, f: 0 });
    const fld = [{ k: "name", label: "Produkt / posiłek" }, { k: "kcal", label: "Kalorie (kcal)", numf: true }, { k: "b", label: "Białko (g)", numf: true }, { k: "w", label: "Węglowodany (g)", numf: true }, { k: "t", label: "Tłuszcze (g)", numf: true }, { k: "f", label: "Błonnik (g)", numf: true }];
    const ch = (k, v) => setForm((s) => ({ ...s, data: { ...s.data, [k]: v } }));
    const submit = () => { const d = form.data; if (!(d.name || "").trim())
        return; setFood((p) => { const arr = [...(p[view] || [])]; if (form.mode === "edit") {
        const i = arr.findIndex((x) => x.id === form.id);
        if (i >= 0)
            arr[i] = { ...arr[i], ...d };
    }
    else
        arr.push({ id: uid(), ...d }); return { ...p, [view]: arr }; }); setForm(null); };
    const del = (id) => setFood((p) => ({ ...p, [view]: (p[view] || []).filter((x) => x.id !== id) }));
    const shift = (n) => { const d = new Date(view); d.setDate(d.getDate() + n); setView(dkey(d)); };
    const tk = todayKey();
    const dlabel = view === tk ? "Dziś" : new Date(view).toLocaleDateString("pl-PL", { weekday: "short", day: "numeric", month: "short" });
    return (React.createElement("div", null,
        React.createElement(Card, { style: { marginTop: 12, background: "var(--rose-soft)", borderColor: "rgba(179,120,140,.28)" } },
            React.createElement("div", { style: { fontSize: 12.5, lineHeight: 1.5 } },
                "Licz, \u017Ceby mie\u0107 pewno\u015B\u0107, \u017Ce jesz ",
                React.createElement("b", null, "wystarczaj\u0105co"),
                " \u2014 cel to od\u017Cywianie i budowanie si\u0142y, nie ograniczanie. Po warto\u015Bci dopasowane do Ciebie zapytaj dietetyka.")),
        React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 } },
            React.createElement("button", { onClick: () => shift(-1), style: iconBtn },
                React.createElement(ChevronLeft, { size: 18 })),
            React.createElement("span", { style: { fontFamily: "var(--display)", fontWeight: 600, fontSize: 16, textTransform: "capitalize" } }, dlabel),
            React.createElement("button", { onClick: () => shift(1), style: iconBtn },
                React.createElement(ChevronRight, { size: 18 }))),
        React.createElement(Card, { style: { marginTop: 11, textAlign: "center" } },
            React.createElement("div", { style: { fontSize: 11.5, color: "var(--muted)", fontWeight: 700, letterSpacing: ".08em", textTransform: "uppercase" } }, "Suma dnia"),
            React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 700, fontSize: 34, marginTop: 2 } },
                Math.round(tot.kcal),
                " ",
                React.createElement("span", { style: { fontSize: 15, color: "var(--muted)" } }, "kcal")),
            React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 12 } },
                React.createElement(Macro, { label: "Bia\u0142ko", v: tot.b, unit: "g", c: "var(--sage)" }),
                React.createElement(Macro, { label: "W\u0119gle", v: tot.w, unit: "g", c: "var(--gold)" }),
                React.createElement(Macro, { label: "T\u0142uszcze", v: tot.t, unit: "g", c: "var(--rose)" }),
                React.createElement(Macro, { label: "B\u0142onnik", v: tot.f, unit: "g", c: "var(--muted)" }))),
        React.createElement("button", { onClick: () => setForm({ mode: "new", data: {} }), style: { ...btnRose, marginTop: 12 } },
            React.createElement(Plus, { size: 18 }),
            " Dodaj produkt"),
        React.createElement("div", { style: { marginTop: 12 } },
            list.length === 0 && React.createElement(Card, null,
                React.createElement("div", { style: { textAlign: "center", color: "var(--muted)", fontSize: 13.5, padding: "10px 0" } }, "Pusto \u2014 dodaj to, co dzi\u015B jesz.")),
            list.map((e) => (React.createElement(Card, { key: e.id, style: { marginBottom: 8, padding: "12px 14px" } },
                React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                    React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                        React.createElement("div", { style: { fontSize: 14.5, fontWeight: 600 } }, e.name),
                        React.createElement("div", { style: { fontSize: 11.5, color: "var(--muted)", fontFamily: "var(--mono)", marginTop: 2 } },
                            Math.round(num(e.kcal)),
                            " kcal \u00B7 B ",
                            Math.round(num(e.b)),
                            " \u00B7 W ",
                            Math.round(num(e.w)),
                            " \u00B7 T ",
                            Math.round(num(e.t)),
                            num(e.f) ? ` · błonnik ${Math.round(num(e.f))}` : "")),
                    React.createElement("button", { onClick: () => setForm({ mode: "edit", id: e.id, data: { ...e } }), style: { background: "none", border: "none", cursor: "pointer", color: "var(--faint)", padding: 4 } },
                        React.createElement(Pencil, { size: 15 })),
                    React.createElement("button", { onClick: () => del(e.id), style: { background: "none", border: "none", cursor: "pointer", color: "var(--faint)", padding: 4 } },
                        React.createElement(Trash2, { size: 15 }))))))),
        React.createElement(Sheet, { open: !!form, onClose: () => setForm(null), title: form && form.mode === "edit" ? "Edytuj produkt" : "Nowy produkt" },
            form && fld.map((f) => (React.createElement("div", { key: f.k },
                React.createElement("label", { style: label }, f.label),
                React.createElement("input", { type: f.numf ? "number" : "text", inputMode: f.numf ? "decimal" : undefined, value: form.data[f.k] == null ? "" : form.data[f.k], onChange: (e) => ch(f.k, f.numf ? (e.target.value === "" ? "" : +e.target.value) : e.target.value), placeholder: f.numf ? "0" : "", style: input })))),
            React.createElement("button", { style: { ...btnRose, marginTop: 16 }, onClick: submit }, "Zapisz"))));
}
function StoreCard({ store, items, onAdd, onTog, onDel }) {
    const [v, setV] = useState("");
    const left = (items || []).filter((i) => !i.done).length;
    return (React.createElement(Collapsible, { openInit: false, head: React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
            React.createElement(ShoppingBag, { size: 17, color: "var(--gold)" }),
            React.createElement("span", { style: { flex: 1, fontFamily: "var(--display)", fontWeight: 600, fontSize: 16 } }, store.name),
            React.createElement("span", { style: { fontSize: 11.5, color: "var(--muted)" } },
                left,
                " do kupienia")) },
        (items || []).map((it) => (React.createElement("div", { key: it.id, style: { display: "flex", alignItems: "center", gap: 11, padding: "9px 0", borderTop: "1px solid var(--line)" } },
            React.createElement("button", { onClick: () => onTog(it.id), style: { width: 22, height: 22, borderRadius: 7, flexShrink: 0, cursor: "pointer", padding: 0, border: it.done ? "none" : "2px solid var(--line2)", background: it.done ? "var(--sage)" : "transparent", display: "grid", placeItems: "center" } }, it.done && React.createElement(Check, { size: 14, color: "#0c1610", strokeWidth: 3 })),
            React.createElement("span", { style: { flex: 1, fontSize: 14, opacity: it.done ? .5 : 1, textDecoration: it.done ? "line-through" : "none" } }, it.name),
            React.createElement("button", { onClick: () => onDel(it.id), style: { background: "none", border: "none", cursor: "pointer", color: "var(--faint)", padding: 4 } },
                React.createElement(Trash2, { size: 14 }))))),
        React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 11 } },
            React.createElement("input", { value: v, onChange: (e) => setV(e.target.value), placeholder: "Dopisz produkt\u2026", style: { ...input, padding: "10px 12px" }, onKeyDown: (e) => { if (e.key === "Enter") {
                    onAdd(v);
                    setV("");
                } } }),
            React.createElement("button", { onClick: () => { onAdd(v); setV(""); }, style: { ...iconBtn, background: "var(--rose)", color: "#fff", border: "none" } },
                React.createElement(Plus, { size: 19 })))));
}
function ShoppingList({ edit }) {
    const [stores, setStores] = usePersist("rk4_stores", DEF_STORES);
    const [shop, setShop] = usePersist("rk4_shop", {});
    const add = (sid, name) => { if (!name.trim())
        return; setShop((p) => ({ ...p, [sid]: [...(p[sid] || []), { id: uid(), name: name.trim(), done: false }] })); };
    const tog = (sid, id) => setShop((p) => ({ ...p, [sid]: (p[sid] || []).map((x) => x.id === id ? { ...x, done: !x.done } : x) }));
    const del = (sid, id) => setShop((p) => ({ ...p, [sid]: (p[sid] || []).filter((x) => x.id !== id) }));
    return (React.createElement("div", { style: { marginTop: 14 } }, edit ? (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { fontSize: 12.5, color: "var(--muted)", marginBottom: 11, lineHeight: 1.5 } }, "Zarz\u0105dzaj sklepami \u2014 zmie\u0144 nazwy, dodaj lub usu\u0144. Produkty dopisujesz po wy\u0142\u0105czeniu trybu edycji."),
        React.createElement(EditList, { items: stores, setItems: setStores, edit: edit, fields: [{ k: "name", label: "Nazwa sklepu" }], newItem: () => ({ name: "Nowy sklep" }), addLabel: "Dodaj sklep", title: "sklep", renderRead: (it, idx, c) => React.createElement(Card, { key: it.id, style: { marginBottom: 8, display: "flex", alignItems: "center", gap: 10 } },
                React.createElement(ShoppingBag, { size: 16, color: "var(--gold)" }),
                React.createElement("span", { style: { flex: 1, fontWeight: 600, fontSize: 14 } }, it.name),
                React.createElement(EditBar, { c: c })) }))) : ((stores || []).map((s) => React.createElement(StoreCard, { key: s.id, store: s, items: shop[s.id], onAdd: (n) => add(s.id, n), onTog: (id) => tog(s.id, id), onDel: (id) => del(s.id, id) })))));
}
function Dieta({ edit }) {
    const [sub, setSub] = useState("food");
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement(Head, { title: "Dieta", sub: "Tw\u00F3j dziennik i zakupy", icon: Utensils }),
        React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 14 } },
            React.createElement(SubTab, { on: sub === "food", onClick: () => setSub("food"), icon: Utensils, label: "Dziennik" }),
            React.createElement(SubTab, { on: sub === "shop", onClick: () => setSub("shop"), icon: ShoppingBag, label: "Lista zakup\u00F3w" })),
        sub === "food" ? React.createElement(FoodDiary, null) : React.createElement(ShoppingList, { edit: edit })));
}
/* ── Nawyki ── */
function Nawyki() {
    const [habits, setHabits] = usePersist("rk4_habits", DEF_ROUTINE);
    const [hlog, setHlog] = usePersist("rk4_hlog", {});
    const [addOpen, setAddOpen] = useState(false);
    const [name, setName] = useState("");
    const wk = weekKeys();
    const tk = todayKey();
    const tog = (hid, day) => setHlog((p) => { const dd = { ...(p[day] || {}) }; dd[hid] = !dd[hid]; return { ...p, [day]: dd }; });
    const streak = (hid) => { let s = 0; for (let i = wk.length - 1; i >= 0; i--) {
        if ((hlog[wk[i]] || {})[hid])
            s++;
        else if (wk[i] <= tk)
            break;
    } return s; };
    const add = () => { if (!name.trim())
        return; setHabits([...(habits || []), { id: uid(), n: name.trim() }]); setName(""); setAddOpen(false); };
    const del = (id) => setHabits((habits || []).filter((h) => h.id !== id));
    const totalCells = (habits || []).length * 7;
    const filled = wk.reduce((a, d) => a + (habits || []).filter((h) => (hlog[d] || {})[h.id]).length, 0);
    const now = new Date();
    let monthDone = 0, monthPoss = 0;
    for (let d = 1; d <= now.getDate(); d++) {
        const k = dkey(new Date(now.getFullYear(), now.getMonth(), d));
        (habits || []).forEach((h) => { monthPoss++; if ((hlog[k] || {})[h.id])
            monthDone++; });
    }
    const monthPct = monthPoss ? Math.round((monthDone / monthPoss) * 100) : 0;
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement(Head, { title: "Nawyki", sub: "Twoja rutyna i statystyki", icon: CheckCircle2, right: React.createElement("button", { onClick: () => setAddOpen(true), style: iconBtn },
                React.createElement(Plus, { size: 19 })) }),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 11, marginTop: 14 } },
            React.createElement(Card, { style: { display: "flex", alignItems: "center", gap: 12 } },
                React.createElement(Ring, { pct: totalCells ? (filled / totalCells) * 100 : 0, color: "var(--rose)" }),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 600, fontSize: 15 } }, "Tydzie\u0144"),
                    React.createElement("div", { style: { fontSize: 12, color: "var(--muted)" } },
                        filled,
                        "/",
                        totalCells))),
            React.createElement(Card, { style: { display: "flex", alignItems: "center", gap: 12 } },
                React.createElement(Ring, { pct: monthPct, color: "var(--gold)" }),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontFamily: "var(--display)", fontWeight: 600, fontSize: 15 } }, "Miesi\u0105c"),
                    React.createElement("div", { style: { fontSize: 12, color: "var(--muted)" } },
                        monthDone,
                        "/",
                        monthPoss)))),
        React.createElement("div", { style: { ...sectionTitle, display: "flex", justifyContent: "space-between" } },
            React.createElement("span", null, "Tydzie\u0144"),
            React.createElement("span", { style: { display: "flex", letterSpacing: 0 } }, WD.map((w, i) => React.createElement("span", { key: i, style: { width: 26, textAlign: "center", color: wk[i] === tk ? "var(--rose)" : "var(--faint)", fontWeight: wk[i] === tk ? 800 : 700, fontSize: 10.5 } }, w)))),
        (habits || []).length === 0 && React.createElement(Card, null,
            React.createElement("div", { style: { textAlign: "center", color: "var(--muted)", fontSize: 13.5, padding: "10px 0" } }, "Brak nawyk\u00F3w. Dodaj pierwszy plusem \u2191")),
        (habits || []).map((h) => (React.createElement(Card, { key: h.id, style: { marginBottom: 9, padding: "13px 14px" } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
                React.createElement("span", { style: { flex: 1, fontWeight: 600, fontSize: 14.5 } }, h.n),
                streak(h.id) > 0 && React.createElement("span", { style: { display: "flex", alignItems: "center", gap: 3, fontSize: 11.5, fontWeight: 700, color: "var(--gold)" } },
                    React.createElement(Flame, { size: 13 }),
                    streak(h.id)),
                React.createElement("button", { onClick: () => del(h.id), style: { background: "none", border: "none", cursor: "pointer", color: "var(--faint)", padding: 4 } },
                    React.createElement(Trash2, { size: 15 }))),
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 10 } }, wk.map((d, i) => {
                const on = (hlog[d] || {})[h.id];
                const isT = d === tk;
                return (React.createElement("button", { key: i, onClick: () => tog(h.id, d), style: { width: 26, height: 26, borderRadius: 8, cursor: "pointer", padding: 0, border: on ? "none" : isT ? "1.5px solid var(--rose)" : "1px solid var(--line2)", background: on ? "var(--rose)" : "transparent", display: "grid", placeItems: "center" } }, on && React.createElement(Check, { size: 14, color: "#0c1610", strokeWidth: 3 })));
            }))))),
        React.createElement(Sheet, { open: addOpen, onClose: () => setAddOpen(false), title: "Nowy nawyk" },
            React.createElement("input", { value: name, onChange: (e) => setName(e.target.value), placeholder: "np. Stretching wieczorem", style: input, onKeyDown: (e) => { if (e.key === "Enter")
                    add(); } }),
            React.createElement("button", { style: { ...btnRose, marginTop: 14 }, onClick: add }, "Dodaj nawyk"))));
}
/* ── Cera ── */
function Cera({ edit }) {
    const [am, setAm] = usePersist("rk4_am", DEF_AM);
    const [pm, setPm] = usePersist("rk4_pm", DEF_PM);
    const [week, setWeek] = usePersist("rk4_skinweek", DEF_SKINWEEK);
    const [ingr, setIngr] = usePersist("rk4_ingr", DEF_INGR);
    const [rules, setRules] = usePersist("rk4_skinrules", DEF_SKINRULES);
    const [log, setLog] = usePersist("rk4_skin", {});
    const tk = todayKey();
    const tog = (k) => setLog((p) => ({ ...p, [tk]: { ...(p[tk] || {}), [k]: !(p[tk] || {})[k] } }));
    const stepFields = [{ k: "t", label: "Krok" }, { k: "d", label: "Opis", multiline: true }];
    const mkStep = (accent) => (it, idx, c) => {
        const on = (log[tk] || {})[it.id];
        return (React.createElement(Card, { key: it.id, style: { marginBottom: 8, padding: "12px 14px" } },
            React.createElement("div", { style: { display: "flex", gap: 11 } },
                React.createElement("button", { onClick: () => tog(it.id), style: { width: 22, height: 22, borderRadius: 7, flexShrink: 0, marginTop: 1, cursor: "pointer", padding: 0, border: on ? "none" : "2px solid var(--line2)", background: on ? accent : "transparent", display: "grid", placeItems: "center" } }, on && React.createElement(Check, { size: 14, color: "#0c1610", strokeWidth: 3 })),
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement("div", { style: { fontWeight: 700, fontSize: 14, textDecoration: on ? "line-through" : "none", opacity: on ? .6 : 1 } }, it.t),
                    React.createElement("div", { style: { fontSize: 12.5, color: "var(--muted)", marginTop: 3, lineHeight: 1.45 } }, it.d))),
            React.createElement(EditBar, { c: c })));
    };
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement(Head, { title: "Cera", sub: "Rytua\u0142 poranny i wieczorny", icon: Droplets }),
        React.createElement("div", { style: { ...sectionTitle, display: "flex", alignItems: "center", gap: 7 } },
            React.createElement(Sun, { size: 14, color: "var(--gold)" }),
            " Rano \u2014 odhaczaj"),
        React.createElement(EditList, { items: am, setItems: setAm, edit: edit, fields: stepFields, newItem: () => ({ t: "", d: "" }), addLabel: "Dodaj krok (rano)", title: "krok", renderRead: mkStep("var(--gold)") }),
        React.createElement("div", { style: { ...sectionTitle, display: "flex", alignItems: "center", gap: 7 } },
            React.createElement(Sunset, { size: 14, color: "var(--rose)" }),
            " Wiecz\u00F3r \u2014 odhaczaj"),
        React.createElement(EditList, { items: pm, setItems: setPm, edit: edit, fields: stepFields, newItem: () => ({ t: "", d: "" }), addLabel: "Dodaj krok (wiecz\u00F3r)", title: "krok", renderRead: mkStep("var(--rose)") }),
        React.createElement("div", { style: sectionTitle }, "W tygodniu"),
        React.createElement(EditList, { items: week, setItems: setWeek, edit: edit, fields: TB_FIELDS, newItem: () => ({ t: "", d: "" }), addLabel: "Dodaj punkt", title: "punkt", renderRead: (it, idx, c) => React.createElement(TitleBody, { key: it.id, it: it, c: c, color: "var(--text)" }) }),
        React.createElement("div", { style: sectionTitle }, "Sk\u0142adniki \u2014 co robi\u0105"),
        React.createElement(EditList, { items: ingr, setItems: setIngr, edit: edit, fields: [{ k: "n", label: "Nazwa" }, { k: "what", label: "Co robi", multiline: true }, { k: "how", label: "Jak stosować", multiline: true }], newItem: () => ({ n: "", what: "", how: "" }), addLabel: "Dodaj sk\u0142adnik", title: "sk\u0142adnik", renderRead: (it, idx, c) => React.createElement(Card, { key: it.id, style: { marginBottom: 10 } },
                React.createElement("div", { style: { fontWeight: 700, fontSize: 14.5, color: "var(--gold)" } }, it.n),
                React.createElement("div", { style: { fontSize: 13, marginTop: 4, lineHeight: 1.5 } }, it.what),
                React.createElement("div", { style: { fontSize: 12, color: "var(--muted)", marginTop: 4, lineHeight: 1.45 } },
                    React.createElement("b", { style: { color: "var(--faint)" } }, "Jak: "),
                    it.how),
                React.createElement(EditBar, { c: c })) }),
        React.createElement("div", { style: sectionTitle }, "Z\u0142ote zasady"),
        React.createElement(EditList, { items: rules, setItems: setRules, edit: edit, fields: [{ k: "r", label: "Zasada", multiline: true }], newItem: () => ({ r: "" }), addLabel: "Dodaj zasad\u0119", title: "zasada", renderRead: (it, idx, c) => React.createElement(Card, { key: it.id, style: { marginBottom: 9, padding: "13px 14px" } },
                React.createElement("div", { style: { display: "flex", gap: 10 } },
                    React.createElement(Flower2, { size: 15, color: "var(--rose)", style: { flexShrink: 0, marginTop: 2 } }),
                    React.createElement("span", { style: { fontSize: 13, lineHeight: 1.5, flex: 1 } }, it.r)),
                React.createElement(EditBar, { c: c })) }),
        React.createElement("div", { style: { fontSize: 11.5, color: "var(--faint)", textAlign: "center", marginTop: 16, lineHeight: 1.5 } }, "Przy uporczywych problemach sk\u00F3rnych najlepszy efekt daje wizyta u dermatologa.")));
}
/* ── Kalendarz ── */
function Kalendarz() {
    const [events, setEvents] = usePersist("rk4_events", {});
    const [ref, setRef] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
    const [sel, setSel] = useState(todayKey());
    const [addOpen, setAddOpen] = useState(false);
    const [txt, setTxt] = useState("");
    const y = ref.getFullYear(), m = ref.getMonth();
    let startW = new Date(y, m, 1).getDay();
    startW = (startW + 6) % 7;
    const daysIn = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < startW; i++)
        cells.push(null);
    for (let d = 1; d <= daysIn; d++)
        cells.push(new Date(y, m, d));
    const monthLabel = ref.toLocaleDateString("pl-PL", { month: "long", year: "numeric" });
    const tk = todayKey();
    const dayEvents = events[sel] || [];
    const add = () => { if (!txt.trim())
        return; setEvents((p) => ({ ...p, [sel]: [...(p[sel] || []), { id: uid(), t: txt.trim() }] })); setTxt(""); setAddOpen(false); };
    const del = (id) => setEvents((p) => ({ ...p, [sel]: (p[sel] || []).filter((e) => e.id !== id) }));
    return (React.createElement("div", { style: { padding: "0 16px 30px" } },
        React.createElement(Head, { title: "Kalendarz", sub: "Wa\u017Cne daty i wydarzenia", icon: CalendarDays, right: React.createElement("button", { onClick: () => setAddOpen(true), style: iconBtn },
                React.createElement(Plus, { size: 19 })) }),
        React.createElement(Card, { style: { marginTop: 14 } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 } },
                React.createElement("button", { onClick: () => setRef(new Date(y, m - 1, 1)), style: iconBtn },
                    React.createElement(ChevronLeft, { size: 18 })),
                React.createElement("span", { style: { fontFamily: "var(--display)", fontWeight: 600, fontSize: 16, textTransform: "capitalize" } }, monthLabel),
                React.createElement("button", { onClick: () => setRef(new Date(y, m + 1, 1)), style: iconBtn },
                    React.createElement(ChevronRight, { size: 18 }))),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginBottom: 4 } }, WD.map((w) => React.createElement("div", { key: w, style: { textAlign: "center", fontSize: 10.5, fontWeight: 700, color: "var(--faint)" } }, w))),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2 } }, cells.map((dt, i) => {
                if (!dt)
                    return React.createElement("div", { key: "e" + i });
                const k = dkey(dt);
                const has = (events[k] || []).length > 0;
                const isT = k === tk;
                const on = k === sel;
                return React.createElement("button", { key: k, onClick: () => setSel(k), style: { aspectRatio: "1/1", borderRadius: 9, cursor: "pointer", padding: 0, border: on ? "1.5px solid var(--rose)" : "1px solid transparent", background: on ? "var(--rose-soft)" : isT ? "var(--surface2)" : "transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, color: "var(--text)" } },
                    React.createElement("span", { style: { fontSize: 12.5, fontFamily: "var(--mono)", fontWeight: isT ? 800 : 500 } }, dt.getDate()),
                    React.createElement("span", { style: { width: 5, height: 5, borderRadius: 9, background: has ? "var(--gold)" : "transparent" } }));
            }))),
        React.createElement("div", { style: { ...sectionTitle, display: "flex", justifyContent: "space-between" } },
            React.createElement("span", null, sel === tk ? "Dziś" : sel),
            React.createElement("span", { onClick: () => setAddOpen(true), style: { color: "var(--rose)", cursor: "pointer", letterSpacing: 0, textTransform: "none", fontSize: 12.5 } }, "+ Dodaj")),
        dayEvents.length === 0 ? React.createElement(Card, null,
            React.createElement("div", { style: { textAlign: "center", color: "var(--muted)", fontSize: 13.5, padding: "8px 0" } }, "Nic zaplanowanego. Dodaj wydarzenie \u2191")) :
            dayEvents.map((e) => (React.createElement(Card, { key: e.id, style: { marginBottom: 8, padding: "13px 14px", display: "flex", alignItems: "center", gap: 10 } },
                React.createElement("span", { style: { width: 8, height: 8, borderRadius: 9, background: "var(--rose)", flexShrink: 0 } }),
                React.createElement("span", { style: { flex: 1, fontSize: 14 } }, e.t),
                React.createElement("button", { onClick: () => del(e.id), style: { background: "none", border: "none", cursor: "pointer", color: "var(--faint)", padding: 4 } },
                    React.createElement(Trash2, { size: 15 }))))),
        React.createElement(Sheet, { open: addOpen, onClose: () => setAddOpen(false), title: "Wydarzenie · " + (sel === tk ? "dziś" : sel) },
            React.createElement("input", { value: txt, onChange: (e) => setTxt(e.target.value), placeholder: "np. Wizyta u kosmetyczki, urodziny, badania", style: input, onKeyDown: (e) => { if (e.key === "Enter")
                    add(); } }),
            React.createElement("button", { style: { ...btnRose, marginTop: 14 }, onClick: add }, "Dodaj"))));
}
/* ── Shell ── */
const TABS = [
    { id: "start", label: "Dziś", icon: Sun }, { id: "kalendarz", label: "Kalendarz", icon: CalendarDays },
    { id: "zadania", label: "Zadania", icon: ListTodo }, { id: "trening", label: "Trening", icon: Dumbbell },
    { id: "dieta", label: "Dieta", icon: Utensils }, { id: "nawyki", label: "Nawyki", icon: CheckCircle2 },
    { id: "cera", label: "Cera", icon: Droplets },
];
export default function App() {
    const [tab, setTab] = useState("start");
    const [edit, setEdit] = useState(false);
    const go = (t) => setTab(t);
    const editable = ["start", "trening", "dieta", "cera"].includes(tab);
    const [timer, setTimer] = useState({ dur: 90, left: 90, running: false, label: "Przerwa" });
    const audioRef = useRef(null);
    const beep = () => { try {
        if (!audioRef.current)
            audioRef.current = new (window.AudioContext || window.webkitAudioContext)();
        const ctx = audioRef.current;
        [0, 0.18].forEach((t, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = i === 0 ? 880 : 1175; o.type = "sine"; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.0001, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.16); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.18); });
    }
    catch (e) { } };
    useEffect(() => {
        if (!timer.running)
            return;
        const iv = setInterval(() => { setTimer((t) => { if (t.left <= 1) {
            beep();
            buzz([120, 60, 120]);
            return { ...t, left: 0, running: false };
        } return { ...t, left: t.left - 1 }; }); }, 1000);
        return () => clearInterval(iv);
    }, [timer.running]);
    const startTimer = (sec, lbl) => { try {
        audioRef.current && audioRef.current.resume && audioRef.current.resume();
    }
    catch (e) { } setTimer({ dur: sec, left: sec, running: true, label: lbl || "Przerwa" }); };
    return (React.createElement("div", { className: "rk", style: { minHeight: "100vh", background: "var(--bg)" } },
        React.createElement("style", null, CSS),
        React.createElement("div", { style: { maxWidth: 480, margin: "0 auto", minHeight: "100vh", position: "relative", paddingBottom: 96 } },
            React.createElement("div", { style: { position: "sticky", top: 0, zIndex: 50, background: "rgba(12,9,11,.92)", backdropFilter: "blur(14px)", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 16px" } },
                React.createElement("span", { style: { fontFamily: "var(--display)", fontWeight: 600, fontSize: 18 } },
                    "rozkwit",
                    React.createElement("span", { style: { color: "var(--rose)" } }, ".")),
                React.createElement("button", { onClick: () => setEdit((e) => !e), style: { display: "flex", alignItems: "center", gap: 7, padding: "7px 13px", borderRadius: 99, cursor: "pointer", border: "1px solid var(--line2)", background: edit ? "var(--rose)" : "transparent", color: edit ? "#160b10" : "var(--muted)", fontWeight: 700, fontSize: 12.5 } },
                    React.createElement(Pencil, { size: 14 }),
                    edit ? "Edycja: wł." : "Edytuj")),
            edit && React.createElement("div", { style: { background: editable ? "var(--rose-soft)" : "var(--gold-soft)", color: editable ? "var(--rose)" : "var(--gold)", fontSize: 12, fontWeight: 600, textAlign: "center", padding: "8px 14px", lineHeight: 1.4 } }, editable ? "Tryb edycji — zmieniaj ✎, usuwaj 🗑, przesuwaj ↑↓ lub dodawaj nowe." : "Edycja treści: Dziś (cytaty/afirmacje), Trening, Dieta (sklepy), Cera. Pozostałe dane zmieniasz bezpośrednio."),
            React.createElement("div", { key: tab + String(edit), style: { animation: "rkfade .25s ease" } },
                tab === "start" && React.createElement(Start, { go: go, edit: edit }),
                tab === "kalendarz" && React.createElement(Kalendarz, null),
                tab === "zadania" && React.createElement(Zadania, null),
                tab === "trening" && React.createElement(Train, { edit: edit, timer: timer, setTimer: setTimer, startTimer: startTimer }),
                tab === "dieta" && React.createElement(Dieta, { edit: edit }),
                tab === "nawyki" && React.createElement(Nawyki, null),
                tab === "cera" && React.createElement(Cera, { edit: edit })),
            timer.running && tab !== "trening" && (React.createElement("button", { onClick: () => go("trening"), style: { position: "fixed", bottom: 84, left: "50%", transform: "translateX(-50%)", zIndex: 45, display: "flex", alignItems: "center", gap: 9, padding: "9px 16px", borderRadius: 99, border: "none", cursor: "pointer", background: "linear-gradient(135deg,var(--green2),var(--green))", color: "#0c1610", fontWeight: 800, boxShadow: "0 8px 22px -8px var(--green-glow)" } },
                React.createElement("span", { style: { fontFamily: "var(--mono)", fontSize: 15 } },
                    pad(Math.floor(timer.left / 60)),
                    ":",
                    pad(timer.left % 60)),
                React.createElement("span", { style: { fontSize: 12, fontWeight: 600 } }, timer.label))),
            React.createElement("nav", { style: { position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 40, maxWidth: 480, margin: "0 auto", background: "rgba(12,9,11,.92)", backdropFilter: "blur(16px)", borderTop: "1px solid var(--line)", display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: "9px 0 calc(9px + env(safe-area-inset-bottom))" } }, TABS.map((n) => {
                const on = tab === n.id;
                const Ic = n.icon;
                return (React.createElement("button", { key: n.id, onClick: () => go(n.id), style: { background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "4px 0", color: on ? "var(--rose)" : "var(--faint)" } },
                    React.createElement(Ic, { size: 19, strokeWidth: on ? 2.5 : 2 }),
                    React.createElement("span", { style: { fontSize: 9, fontWeight: on ? 700 : 500, letterSpacing: "-.01em" } }, n.label)));
            })))));
}
