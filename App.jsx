import { useState, useEffect, useCallback } from "react";

const TABS = ["Dashboard","Nutrition","Workout","Body","History"];
const DEFAULT_MACROS = { protein:180, carbs:200, fat:65, calories:2200 };
const DEFAULT_EXERCISES = ["Bench Press","Squat","Deadlift","Pull-up","OHP","Barbell Row","Curl","Tricep Pushdown","Lat Pulldown","Leg Press","Incline Press","RDL","Hip Thrust","Cable Fly","Face Pull"];
const MUSCLE_GROUPS = ["Chest","Back","Legs","Shoulders","Arms","Core","Full Body"];
const FOOD_DB = [
  { name:"Chicken Breast (100g)", calories:165, protein:31, carbs:0, fat:3.6 },
  { name:"Eggs (1 large)", calories:72, protein:6, carbs:0.4, fat:5 },
  { name:"Greek Yogurt (170g)", calories:100, protein:17, carbs:6, fat:0.7 },
  { name:"Oats (100g dry)", calories:389, protein:17, carbs:66, fat:7 },
  { name:"Brown Rice (100g cooked)", calories:123, protein:2.7, carbs:26, fat:1 },
  { name:"Salmon (100g)", calories:208, protein:20, carbs:0, fat:13 },
  { name:"Cottage Cheese (100g)", calories:98, protein:11, carbs:3.4, fat:4.3 },
  { name:"Banana (medium)", calories:105, protein:1.3, carbs:27, fat:0.4 },
  { name:"Almonds (28g)", calories:164, protein:6, carbs:6, fat:14 },
  { name:"Sweet Potato (100g)", calories:86, protein:1.6, carbs:20, fat:0.1 },
  { name:"Tuna (can 140g)", calories:130, protein:28, carbs:0, fat:1 },
  { name:"Whole Milk (240ml)", calories:149, protein:8, carbs:12, fat:8 },
  { name:"Protein Shake (1 scoop)", calories:120, protein:25, carbs:3, fat:2 },
  { name:"Broccoli (100g)", calories:34, protein:2.8, carbs:7, fat:0.4 },
  { name:"Ground Beef 90/10 (100g)", calories:176, protein:20, carbs:0, fat:10 },
  { name:"White Rice (100g cooked)", calories:130, protein:2.4, carbs:28, fat:0.3 },
  { name:"Avocado (half)", calories:120, protein:1.5, carbs:6, fat:11 },
  { name:"Peanut Butter (2 tbsp)", calories:190, protein:8, carbs:7, fat:16 },
];

function getTodayKey() { return new Date().toISOString().split("T")[0]; }
function getDayLog(logs, key) { return logs[key] || { foods:[], calories:0, protein:0, carbs:0, fat:0 }; }
function fmtDate(dateStr) {
  return new Date(dateStr+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"});
}
function getLast7Days() {
  return Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-6+i);
    return d.toISOString().split("T")[0];
  });
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#0a0a0f;--surface:#12121a;--surface2:#1a1a26;--border:#2a2a3a;--accent:#e8ff47;--accent2:#47c8ff;--accent3:#ff6b47;--accent4:#b47fff;--text:#f0f0f0;--muted:#888;--r:12px}
body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif}
.app{min-height:100vh;max-width:480px;margin:0 auto;background:var(--bg)}
.header{padding:20px 20px 0;border-bottom:1px solid var(--border);background:var(--bg);position:sticky;top:0;z-index:10}
.hrow{display:flex;justify-content:space-between;align-items:center;margin-bottom:2px}
.appname{font-family:'Bebas Neue',sans-serif;font-size:26px;letter-spacing:2px;color:var(--accent)}
.saved{font-size:10px;color:var(--accent2);letter-spacing:1px;opacity:0;transition:opacity 0.3s}
.saved.on{opacity:1}
.datebadge{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:1px}
.tabs{display:flex;gap:3px;padding:10px 0 0;overflow-x:auto;scrollbar-width:none}
.tab{padding:6px 14px;border-radius:999px;border:1px solid var(--border);background:transparent;color:var(--muted);font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;cursor:pointer;white-space:nowrap;transition:all 0.2s}
.tab.on{background:var(--accent);color:#000;border-color:var(--accent);font-weight:700}
.content{padding:16px;padding-bottom:80px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:16px;margin-bottom:12px}
.ctitle{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:var(--muted);margin-bottom:12px;font-weight:600;display:flex;justify-content:space-between;align-items:center}
.ring-wrap{position:relative;width:96px;height:96px;flex-shrink:0}
.ring-wrap svg{transform:rotate(-90deg)}
.ring-center{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center}
.ring-cal{font-family:'Bebas Neue',sans-serif;font-size:20px;line-height:1;color:var(--accent)}
.ring-lbl{font-size:9px;color:var(--muted);letter-spacing:1px;text-transform:uppercase}
.mbars{flex:1;display:flex;flex-direction:column;gap:9px}
.mrow{display:flex;flex-direction:column;gap:3px}
.mrow-top{display:flex;justify-content:space-between;font-size:11px}
.barbg{height:4px;background:var(--border);border-radius:99px;overflow:hidden}
.barfill{height:100%;border-radius:99px;transition:width 0.5s ease}
.ggrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gcard{background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:5px}
.gval{font-family:'Bebas Neue',sans-serif;font-size:20px}
.gunit{font-size:11px;color:var(--muted);font-family:'DM Sans',sans-serif}
input,select{background:var(--surface2);border:1px solid var(--border);border-radius:8px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:13px;padding:9px 12px;outline:none;width:100%;transition:border-color 0.2s}
input:focus,select:focus{border-color:var(--accent)}
input::placeholder{color:var(--muted)}
select option{background:var(--surface2)}
.r2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.r4{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:8px}
.ilbl{font-size:10px;color:var(--muted);margin-bottom:4px;letter-spacing:0.5px}
.btn{padding:10px 18px;border-radius:8px;border:none;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:all 0.15s}
.btnp{background:var(--accent);color:#000;width:100%}
.btnp:hover{opacity:.9;transform:translateY(-1px)}
.btnd{background:transparent;border:1px solid var(--accent3);color:var(--accent3);padding:4px 9px;font-size:11px;border-radius:6px;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:600}
.btng{background:transparent;border:1px solid var(--border);color:var(--muted);padding:4px 11px;font-size:11px;border-radius:6px;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:600}
.btnv{background:var(--surface2);border:1px solid var(--border);color:var(--accent4);padding:4px 9px;font-size:11px;border-radius:6px;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:600}
.fi{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border)}
.fi:last-child{border-bottom:none}
.fn{font-size:13px;font-weight:500}
.fm{font-size:10px;color:var(--muted);margin-top:1px}
.fc{font-family:'Bebas Neue',sans-serif;font-size:18px;color:var(--accent)}
.dbi{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)}
.dbi:last-child{border-bottom:none}
.dbn{font-size:12px;font-weight:500}
.dbm{font-size:10px;color:var(--muted)}
.dbbtn{background:var(--accent);color:#000;border:none;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap}
.ttoggle{display:flex;background:var(--surface2);border-radius:8px;padding:3px;margin-bottom:12px}
.ttoggle button{flex:1;padding:6px;border:none;background:transparent;color:var(--muted);font-family:'DM Sans',sans-serif;font-size:11px;font-weight:500;border-radius:6px;cursor:pointer;transition:all 0.15s}
.ttoggle button.on{background:var(--surface);color:var(--text);font-weight:600}
.exitem{background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:8px}
.exhdr{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.exname{font-weight:600;font-size:14px}
.sgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
.sbox{background:var(--surface);border:1px solid var(--border);border-radius:6px;padding:7px;text-align:center}
.snum{font-size:9px;color:var(--muted)}
.sdet{font-size:12px;font-weight:600;color:var(--accent2)}
.wchart{position:relative;height:110px;margin:8px 0}
.wchart svg{width:100%;height:100%;overflow:visible}
.we{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--border)}
.we:last-child{border-bottom:none}
.wd{font-size:11px;color:var(--muted)}
.empty{text-align:center;padding:24px 0;color:var(--muted);font-size:13px}
.slbl{font-size:10px;text-transform:uppercase;letter-spacing:2px;color:var(--muted);margin:14px 0 8px;font-weight:600}
.loading{text-align:center;padding:60px 20px;color:var(--muted);font-size:14px}
.cxtags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.cxtag{display:flex;align-items:center;gap:5px;background:var(--surface2);border:1px solid var(--border);border-radius:999px;padding:3px 10px;font-size:11px}
.cxtag button{background:none;border:none;color:var(--accent3);cursor:pointer;font-size:13px;padding:0;line-height:1}
.hday{border:1px solid var(--border);border-radius:10px;margin-bottom:10px;overflow:hidden}
.hdayhdr{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;background:var(--surface);cursor:pointer}
.hdaytitle{font-weight:600;font-size:13px}
.hdaybadge{font-size:10px;color:var(--muted)}
.hdaybody{padding:12px 14px;background:var(--surface2)}
.prtable{width:100%;border-collapse:collapse}
.prtable th{font-size:10px;color:var(--muted);text-align:left;padding:4px 0;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid var(--border)}
.prtable td{font-size:13px;padding:7px 0;border-bottom:1px solid var(--border)}
.prtable tr:last-child td{border-bottom:none}
.prbadge{background:var(--accent);color:#000;font-size:9px;font-weight:700;border-radius:4px;padding:2px 5px;margin-left:5px;font-family:'DM Sans',sans-serif}
.barchart{display:flex;align-items:flex-end;gap:5px;height:80px;margin-top:8px}
.barcol{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px}
.barcolbar{width:100%;border-radius:4px 4px 0 0;min-height:2px;transition:height 0.4s ease}
.barcollbl{font-size:9px;color:var(--muted);text-align:center}
.barcolval{font-size:9px;color:var(--text);font-weight:600;text-align:center}
.legend{display:flex;gap:12px;margin-top:8px;flex-wrap:wrap}
.legitem{display:flex;align-items:center;gap:5px;font-size:10px;color:var(--muted)}
.legdot{width:8px;height:8px;border-radius:2px;flex-shrink:0}
.mealpre{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--border)}
.mealpre:last-child{border-bottom:none}
.mealname{font-size:13px;font-weight:600}
.mealinfo{font-size:10px;color:var(--muted);margin-top:1px}
.mealbtn{background:var(--accent2);color:#000;border:none;border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer}
`;

export default function FitnessTracker() {
  const [loaded, setLoaded] = useState(false);
  const [flash, setFlash] = useState(false);
  const [tab, setTab] = useState("Dashboard");
  const [goals, setGoals] = useState(DEFAULT_MACROS);
  const [nutLogs, setNutLogs] = useState({});
  const [wrkLogs, setWrkLogs] = useState({});
  const [bodyLogs, setBodyLogs] = useState([]);
  const [customEx, setCustomEx] = useState([]);
  const [mealPresets, setMealPresets] = useState([]);
  const [prs, setPrs] = useState({}); // { "Bench Press": { weight, reps, date } }

  const [foodForm, setFoodForm] = useState({ name:"", calories:"", protein:"", carbs:"", fat:"" });
  const [wrkForm, setWrkForm] = useState({ exercise:DEFAULT_EXERCISES[0], muscle:MUSCLE_GROUPS[0], sets:[{weight:"",reps:""},{weight:"",reps:""},{weight:"",reps:""}] });
  const [bodyForm, setBodyForm] = useState({ weight:"", unit:"lbs" });
  const [goalForm, setGoalForm] = useState({ ...DEFAULT_MACROS });
  const [editGoals, setEditGoals] = useState(false);
  const [nutView, setNutView] = useState("log");
  const [wrkView, setWrkView] = useState("log");
  const [histView, setHistView] = useState("workout");
  const [dbSearch, setDbSearch] = useState("");
  const [newEx, setNewEx] = useState("");
  const [showAddEx, setShowAddEx] = useState(false);
  const [expandedDays, setExpandedDays] = useState({});
  const [saveMealName, setSaveMealName] = useState("");
  const [showSaveMeal, setShowSaveMeal] = useState(false);
  const [chartMetric, setChartMetric] = useState("calories");

  const today = getTodayKey();
  const todayLog = getDayLog(nutLogs, today);
  const todayWrk = wrkLogs[today] || [];
  const allEx = [...DEFAULT_EXERCISES, ...customEx];
  const pct = (v,g) => Math.min(100, Math.round((v/g)*100)) || 0;

  // Load from storage
  useEffect(() => {
    async function load() {
      try {
        const keys = ["goals","nutLogs","wrkLogs","bodyLogs","customEx","mealPresets","prs"];
        const res = await Promise.all(keys.map(k => window.storage.get(k).catch(()=>null)));
        if (res[0]) setGoals(JSON.parse(res[0].value));
        if (res[1]) setNutLogs(JSON.parse(res[1].value));
        if (res[2]) setWrkLogs(JSON.parse(res[2].value));
        if (res[3]) setBodyLogs(JSON.parse(res[3].value));
        if (res[4]) setCustomEx(JSON.parse(res[4].value));
        if (res[5]) setMealPresets(JSON.parse(res[5].value));
        if (res[6]) setPrs(JSON.parse(res[6].value));
      } catch(e) {}
      setLoaded(true);
    }
    load();
  }, []);

  const save = useCallback(async (key, value) => {
    try {
      await window.storage.set(key, JSON.stringify(value));
      setFlash(true); setTimeout(()=>setFlash(false), 1200);
    } catch(e) {}
  }, []);

  // ── Nutrition ──
  function addFood(item) {
    const e = item ? {...item, id:Date.now()} : { name:foodForm.name, calories:+foodForm.calories, protein:+foodForm.protein||0, carbs:+foodForm.carbs||0, fat:+foodForm.fat||0, id:Date.now() };
    if (!e.name || !e.calories) return;
    setNutLogs(prev => {
      const d = getDayLog(prev, today);
      const next = {...prev, [today]:{ foods:[...d.foods,e], calories:d.calories+e.calories, protein:d.protein+e.protein, carbs:d.carbs+e.carbs, fat:d.fat+e.fat }};
      save("nutLogs", next); return next;
    });
    if (!item) setFoodForm({ name:"", calories:"", protein:"", carbs:"", fat:"" });
  }

  function removeFood(id) {
    setNutLogs(prev => {
      const d = getDayLog(prev, today);
      const f = d.foods.find(x=>x.id===id); if (!f) return prev;
      const next = {...prev, [today]:{ foods:d.foods.filter(x=>x.id!==id), calories:d.calories-f.calories, protein:d.protein-f.protein, carbs:d.carbs-f.carbs, fat:d.fat-f.fat }};
      save("nutLogs", next); return next;
    });
  }

  function saveMealPreset() {
    if (!saveMealName.trim() || todayLog.foods.length===0) return;
    const meal = { name:saveMealName.trim(), foods:[...todayLog.foods], calories:todayLog.calories, protein:todayLog.protein, carbs:todayLog.carbs, fat:todayLog.fat, id:Date.now() };
    const next = [meal, ...mealPresets];
    setMealPresets(next); save("mealPresets", next);
    setSaveMealName(""); setShowSaveMeal(false);
  }

  function loadMealPreset(meal) {
    meal.foods.forEach(f => addFood({...f, id:Date.now()+Math.random()}));
  }

  function deleteMealPreset(id) {
    const next = mealPresets.filter(m=>m.id!==id);
    setMealPresets(next); save("mealPresets", next);
  }

  // ── Workout ──
  function addExercise() {
    const sets = wrkForm.sets.filter(s=>s.weight&&s.reps);
    if (!sets.length) return;
    const e = { exercise:wrkForm.exercise, muscle:wrkForm.muscle, sets, id:Date.now() };
    setWrkLogs(prev => {
      const next = {...prev, [today]:[...(prev[today]||[]),e]};
      save("wrkLogs", next); return next;
    });
    // Check PRs
    sets.forEach(s => {
      const w = +s.weight;
      setPrs(prev => {
        const cur = prev[wrkForm.exercise];
        if (!cur || w > cur.weight) {
          const next = {...prev, [wrkForm.exercise]:{ weight:w, reps:+s.reps, date:today }};
          save("prs", next); return next;
        }
        return prev;
      });
    });
    setWrkForm(p=>({...p, sets:[{weight:"",reps:""},{weight:"",reps:""},{weight:"",reps:""}]}));
  }

  function removeExercise(id) {
    setWrkLogs(prev => {
      const next = {...prev, [today]:(prev[today]||[]).filter(e=>e.id!==id)};
      save("wrkLogs", next); return next;
    });
  }

  function addCustomExercise() {
    if (!newEx.trim()) return;
    const next = [...customEx, newEx.trim()];
    setCustomEx(next); save("customEx", next);
    setWrkForm(p=>({...p, exercise:newEx.trim()}));
    setNewEx(""); setShowAddEx(false);
  }

  function removeCustomExercise(name) {
    const next = customEx.filter(e=>e!==name);
    setCustomEx(next); save("customEx", next);
  }

  // ── Body ──
  function addWeight() {
    if (!bodyForm.weight) return;
    const next = [{ weight:+bodyForm.weight, unit:bodyForm.unit, date:today, id:Date.now() }, ...bodyLogs];
    setBodyLogs(next); save("bodyLogs", next);
    setBodyForm(p=>({...p, weight:""}));
  }

  function saveGoals() { setGoals({...goalForm}); save("goals", goalForm); setEditGoals(false); }

  // ── Weight Chart ──
  function WeightChart() {
    const entries = [...bodyLogs].reverse().slice(-10);
    if (entries.length < 2) return <div className="empty">Log at least 2 entries to see chart</div>;
    const ws = entries.map(e=>e.weight);
    const mn=Math.min(...ws)-2, mx=Math.max(...ws)+2, W=400, H=100;
    const pts = entries.map((e,i)=>`${(i/(entries.length-1))*W},${H-((e.weight-mn)/(mx-mn))*H}`);
    return (
      <div className="wchart">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
          <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#47c8ff" stopOpacity="0.25"/><stop offset="100%" stopColor="#47c8ff" stopOpacity="0"/></linearGradient></defs>
          <polygon points={`0,${H} ${pts.join(" ")} ${W},${H}`} fill="url(#wg)"/>
          <polyline points={pts.join(" ")} fill="none" stroke="#47c8ff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
          {entries.map((e,i)=>{ const [x,y]=pts[i].split(",").map(Number); return <circle key={i} cx={x} cy={y} r="4" fill="#47c8ff"/>; })}
        </svg>
      </div>
    );
  }

  // ── Weekly Bar Chart ──
  function WeeklyChart() {
    const days = getLast7Days();
    const COLORS = { calories:"#e8ff47", protein:"#47c8ff", carbs:"#ff6b47", fat:"#b47fff" };
    const vals = days.map(d => getDayLog(nutLogs, d)[chartMetric] || 0);
    const maxVal = Math.max(...vals, 1);
    const goal = goals[chartMetric];
    return (
      <div>
        <div style={{display:"flex",gap:6,marginBottom:10,flexWrap:"wrap"}}>
          {["calories","protein","carbs","fat"].map(m=>(
            <button key={m} onClick={()=>setChartMetric(m)} style={{padding:"3px 10px",borderRadius:999,border:`1px solid ${chartMetric===m?COLORS[m]:'"var(--border)"'}`,background:chartMetric===m?COLORS[m]:"transparent",color:chartMetric===m?"#000":"var(--muted)",fontSize:11,fontFamily:"'DM Sans',sans-serif",fontWeight:600,cursor:"pointer"}}>
              {m.charAt(0).toUpperCase()+m.slice(1)}
            </button>
          ))}
        </div>
        <div style={{display:"flex",gap:4,alignItems:"flex-end",height:90,marginBottom:4}}>
          {days.map((d,i)=>{
            const v = vals[i];
            const h = Math.max(2, (v/maxVal)*80);
            const isToday = d===today;
            return (
              <div key={d} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                <div style={{fontSize:9,color:"var(--text)",fontWeight:600}}>{v>0?v:""}</div>
                <div style={{width:"100%",height:h,borderRadius:"4px 4px 0 0",background:COLORS[chartMetric],opacity:isToday?1:0.45}}/>
                <div style={{fontSize:9,color:isToday?"var(--accent)":"var(--muted)",fontWeight:isToday?700:400}}>
                  {new Date(d+"T12:00:00").toLocaleDateString("en-US",{weekday:"short"}).slice(0,2)}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{fontSize:10,color:"var(--muted)",marginTop:6}}>Goal: {goal}{chartMetric!=="calories"?"g":""} · 7-day avg: {Math.round(vals.reduce((a,b)=>a+b,0)/7)}{chartMetric!=="calories"?"g":""}</div>
      </div>
    );
  }

  const streak = (() => {
    let s=0; const d=new Date();
    while(true){ const k=d.toISOString().split("T")[0]; if(wrkLogs[k]?.length){s++;d.setDate(d.getDate()-1);}else break; }
    return s;
  })();

  const filteredDB = FOOD_DB.filter(f=>f.name.toLowerCase().includes(dbSearch.toLowerCase()));

  // History: sorted workout days
  const wrkDays = Object.keys(wrkLogs).filter(k=>wrkLogs[k]?.length>0).sort((a,b)=>b.localeCompare(a));

  if (!loaded) return <div className="app"><style>{CSS}</style><div className="loading">Loading your data…</div></div>;

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <div className="header">
          <div className="hrow">
            <span className="appname">APEXTRACK</span>
            <div style={{textAlign:"right"}}>
              <div className={`saved ${flash?"on":""}`}>✓ SAVED</div>
              <div className="datebadge">{new Date().toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}</div>
            </div>
          </div>
          <div className="tabs">
            {TABS.map(t=><button key={t} className={`tab ${tab===t?"on":""}`} onClick={()=>setTab(t)}>{t}</button>)}
          </div>
        </div>

        <div className="content">

          {/* ── DASHBOARD ── */}
          {tab==="Dashboard" && <>
            <div className="card">
              <div className="ctitle"><span>Today's Calories</span></div>
              <div style={{display:"flex",alignItems:"center",gap:16}}>
                <div className="ring-wrap">
                  <svg width="96" height="96" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#1a1a26" strokeWidth="10"/>
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#e8ff47" strokeWidth="10"
                      strokeDasharray={`${2*Math.PI*42*pct(todayLog.calories,goals.calories)/100} ${2*Math.PI*42}`} strokeLinecap="round"/>
                  </svg>
                  <div className="ring-center">
                    <div className="ring-cal">{todayLog.calories}</div>
                    <div className="ring-lbl">/ {goals.calories}</div>
                  </div>
                </div>
                <div className="mbars">
                  {[{label:"Protein",val:todayLog.protein,goal:goals.protein,color:"#47c8ff"},{label:"Carbs",val:todayLog.carbs,goal:goals.carbs,color:"#e8ff47"},{label:"Fat",val:todayLog.fat,goal:goals.fat,color:"#ff6b47"}].map(m=>(
                    <div className="mrow" key={m.label}>
                      <div className="mrow-top"><span style={{color:"var(--muted)"}}>{m.label}</span><span style={{fontWeight:500}}>{m.val}g/{m.goal}g</span></div>
                      <div className="barbg"><div className="barfill" style={{width:`${pct(m.val,m.goal)}%`,background:m.color}}/></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="ggrid">
              {[{icon:"🔥",label:"Workout Streak",val:streak,unit:"days"},{icon:"💪",label:"Exercises Today",val:todayWrk.length,unit:"logged"},{icon:"⚖️",label:"Current Weight",val:bodyLogs[0]?.weight||"—",unit:bodyLogs[0]?.unit||""},{icon:"🏆",label:"PRs Tracked",val:Object.keys(prs).length,unit:"lifts"}].map(({icon,label,val,unit})=>(
                <div className="gcard" key={label}>
                  <div style={{fontSize:16}}>{icon}</div>
                  <div style={{fontSize:10,color:"var(--muted)"}}>{label}</div>
                  <div><span className="gval">{val}</span><span className="gunit"> {unit}</span></div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="ctitle"><span>Weekly Overview</span></div>
              <WeeklyChart/>
            </div>

            <div className="card">
              <div className="ctitle">
                <span>Daily Goals</span>
                <button className="btng" onClick={()=>{setEditGoals(!editGoals);setGoalForm({...goals});}}>{editGoals?"Cancel":"Edit"}</button>
              </div>
              {editGoals ? (
                <>
                  <div className="r4">
                    {["calories","protein","carbs","fat"].map(k=>(
                      <div key={k}><div className="ilbl">{k.charAt(0).toUpperCase()+k.slice(1)}</div>
                      <input type="number" value={goalForm[k]} onChange={e=>setGoalForm(p=>({...p,[k]:+e.target.value}))}/></div>
                    ))}
                  </div>
                  <button className="btn btnp" onClick={saveGoals}>Save Goals</button>
                </>
              ) : (
                <div style={{display:"flex",gap:16}}>
                  {[["Cal",goals.calories],["Pro",goals.protein+"g"],["Carbs",goals.carbs+"g"],["Fat",goals.fat+"g"]].map(([l,v])=>(
                    <div key={l} style={{textAlign:"center"}}>
                      <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:"var(--accent)"}}>{v}</div>
                      <div style={{fontSize:9,color:"var(--muted)",textTransform:"uppercase",letterSpacing:1}}>{l}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>}

          {/* ── NUTRITION ── */}
          {tab==="Nutrition" && <>
            <div className="ttoggle">
              {[["log","My Log"],["database","Database"],["presets","Presets"],["custom","Custom"]].map(([v,l])=>(
                <button key={v} className={nutView===v?"on":""} onClick={()=>setNutView(v)}>{l}</button>
              ))}
            </div>

            {nutView==="log" && (
              <div className="card">
                <div className="ctitle">
                  <span>Today — {todayLog.calories} kcal</span>
                  {todayLog.foods.length>0 && <button className="btng" onClick={()=>setShowSaveMeal(!showSaveMeal)}>Save as Preset</button>}
                </div>
                {showSaveMeal && (
                  <div style={{display:"flex",gap:8,marginBottom:12}}>
                    <input placeholder="Meal name…" value={saveMealName} onChange={e=>setSaveMealName(e.target.value)}/>
                    <button className="btn btnp" style={{width:"auto",whiteSpace:"nowrap"}} onClick={saveMealPreset}>Save</button>
                  </div>
                )}
                {todayLog.foods.length===0 ? <div className="empty">No foods logged yet</div> : todayLog.foods.map(f=>(
                  <div className="fi" key={f.id}>
                    <div><div className="fn">{f.name}</div><div className="fm">P:{f.protein}g · C:{f.carbs}g · F:{f.fat}g</div></div>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div className="fc">{f.calories}</div>
                      <button className="btnd" onClick={()=>removeFood(f.id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {nutView==="database" && (
              <div className="card">
                <div className="ctitle"><span>Quick-Add Foods</span></div>
                <div style={{marginBottom:10}}><input placeholder="Search foods…" value={dbSearch} onChange={e=>setDbSearch(e.target.value)}/></div>
                {filteredDB.map(f=>(
                  <div className="dbi" key={f.name}>
                    <div><div className="dbn">{f.name}</div><div className="dbm">{f.calories} kcal · P:{f.protein}g C:{f.carbs}g F:{f.fat}g</div></div>
                    <button className="dbbtn" onClick={()=>addFood(f)}>+ Add</button>
                  </div>
                ))}
              </div>
            )}

            {nutView==="presets" && (
              <div className="card">
                <div className="ctitle"><span>Meal Presets</span></div>
                {mealPresets.length===0 ? (
                  <div className="empty">No presets yet. Log foods and save as a preset from My Log.</div>
                ) : mealPresets.map(m=>(
                  <div className="mealpre" key={m.id}>
                    <div>
                      <div className="mealname">{m.name}</div>
                      <div className="mealinfo">{m.calories} kcal · {m.foods.length} items · P:{Math.round(m.protein)}g C:{Math.round(m.carbs)}g F:{Math.round(m.fat)}g</div>
                    </div>
                    <div style={{display:"flex",gap:6}}>
                      <button className="mealbtn" onClick={()=>loadMealPreset(m)}>Load</button>
                      <button className="btnd" onClick={()=>deleteMealPreset(m.id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {nutView==="custom" && (
              <div className="card">
                <div className="ctitle"><span>Custom Food Entry</span></div>
                <div style={{marginBottom:8}}><div className="ilbl">Food Name</div>
                  <input placeholder="e.g. Homemade pasta" value={foodForm.name} onChange={e=>setFoodForm(p=>({...p,name:e.target.value}))}/>
                </div>
                <div className="r4">
                  {[["calories","Cal"],["protein","Pro (g)"],["carbs","Carbs (g)"],["fat","Fat (g)"]].map(([k,l])=>(
                    <div key={k}><div className="ilbl">{l}</div>
                      <input type="number" placeholder="0" value={foodForm[k]} onChange={e=>setFoodForm(p=>({...p,[k]:e.target.value}))}/>
                    </div>
                  ))}
                </div>
                <button className="btn btnp" onClick={()=>addFood()}>Add Food</button>
              </div>
            )}
          </>}

          {/* ── WORKOUT ── */}
          {tab==="Workout" && <>
            <div className="ttoggle">
              {[["log","Log"],["prs","Personal Records"],["exercises","Exercises"]].map(([v,l])=>(
                <button key={v} className={wrkView===v?"on":""} onClick={()=>setWrkView(v)}>{l}</button>
              ))}
            </div>

            {wrkView==="log" && <>
              <div className="card">
                <div className="ctitle"><span>Log Exercise</span></div>
                <div className="r2">
                  <div><div className="ilbl">Exercise</div>
                    <select value={wrkForm.exercise} onChange={e=>setWrkForm(p=>({...p,exercise:e.target.value}))}>
                      {allEx.map(ex=><option key={ex}>{ex}</option>)}
                    </select>
                  </div>
                  <div><div className="ilbl">Muscle Group</div>
                    <select value={wrkForm.muscle} onChange={e=>setWrkForm(p=>({...p,muscle:e.target.value}))}>
                      {MUSCLE_GROUPS.map(m=><option key={m}>{m}</option>)}
                    </select>
                  </div>
                </div>
                <div className="slbl">Sets</div>
                {wrkForm.sets.map((set,i)=>(
                  <div key={i} className="r2" style={{marginBottom:6}}>
                    <div><div className="ilbl">Set {i+1} Weight</div>
                      <input type="number" placeholder="lbs" value={set.weight} onChange={e=>setWrkForm(p=>{const s=[...p.sets];s[i]={...s[i],weight:e.target.value};return{...p,sets:s};})}/>
                    </div>
                    <div><div className="ilbl">Reps</div>
                      <input type="number" placeholder="reps" value={set.reps} onChange={e=>setWrkForm(p=>{const s=[...p.sets];s[i]={...s[i],reps:e.target.value};return{...p,sets:s};})}/>
                    </div>
                  </div>
                ))}
                <button className="btn btnp" onClick={addExercise}>Log Exercise</button>
              </div>

              <div className="card">
                <div className="ctitle"><span>Today's Workout</span></div>
                {todayWrk.length===0 ? <div className="empty">No exercises logged yet</div> : todayWrk.map(ex=>(
                  <div className="exitem" key={ex.id}>
                    <div className="exhdr">
                      <div>
                        <div className="exname">{ex.exercise}{prs[ex.exercise] && ex.sets.some(s=>+s.weight>=prs[ex.exercise].weight) && <span className="prbadge">PR</span>}</div>
                        <div style={{fontSize:10,color:"var(--muted)"}}>{ex.muscle}</div>
                      </div>
                      <button className="btnd" onClick={()=>removeExercise(ex.id)}>✕</button>
                    </div>
                    <div className="sgrid">
                      {ex.sets.map((s,i)=>(
                        <div className="sbox" key={i}><div className="snum">Set {i+1}</div><div className="sdet">{s.weight}×{s.reps}</div></div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </>}

            {wrkView==="prs" && (
              <div className="card">
                <div className="ctitle"><span>Personal Records</span></div>
                {Object.keys(prs).length===0 ? (
                  <div className="empty">Log workouts to track your PRs automatically</div>
                ) : (
                  <table className="prtable">
                    <thead><tr><th>Exercise</th><th>Weight</th><th>Reps</th><th>Date</th></tr></thead>
                    <tbody>
                      {Object.entries(prs).sort((a,b)=>b[1].date.localeCompare(a[1].date)).map(([ex,pr])=>(
                        <tr key={ex}>
                          <td style={{fontWeight:600}}>{ex}</td>
                          <td style={{color:"var(--accent)",fontFamily:"'Bebas Neue',sans-serif",fontSize:16}}>{pr.weight}</td>
                          <td style={{color:"var(--accent2)"}}>{pr.reps}</td>
                          <td style={{color:"var(--muted)",fontSize:11}}>{fmtDate(pr.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {wrkView==="exercises" && (
              <div className="card">
                <div className="ctitle">
                  <span>Custom Exercises</span>
                  <button className="btng" onClick={()=>setShowAddEx(!showAddEx)}>{showAddEx?"Cancel":"+ Add"}</button>
                </div>
                {showAddEx && (
                  <div style={{display:"flex",gap:8,marginBottom:12}}>
                    <input placeholder="Exercise name…" value={newEx} onChange={e=>setNewEx(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addCustomExercise()}/>
                    <button className="btn btnp" style={{width:"auto",whiteSpace:"nowrap"}} onClick={addCustomExercise}>Save</button>
                  </div>
                )}
                {customEx.length===0
                  ? <div style={{fontSize:12,color:"var(--muted)"}}>No custom exercises yet</div>
                  : <div className="cxtags">{customEx.map(name=>(
                      <div className="cxtag" key={name}><span>{name}</span><button onClick={()=>removeCustomExercise(name)}>✕</button></div>
                    ))}</div>
                }
              </div>
            )}
          </>}

          {/* ── BODY ── */}
          {tab==="Body" && <>
            <div className="card">
              <div className="ctitle"><span>Log Weight</span></div>
              <div className="r2" style={{marginBottom:8}}>
                <div><div className="ilbl">Weight</div>
                  <input type="number" placeholder="e.g. 175" value={bodyForm.weight} onChange={e=>setBodyForm(p=>({...p,weight:e.target.value}))}/>
                </div>
                <div><div className="ilbl">Unit</div>
                  <select value={bodyForm.unit} onChange={e=>setBodyForm(p=>({...p,unit:e.target.value}))}>
                    <option value="lbs">lbs</option><option value="kg">kg</option>
                  </select>
                </div>
              </div>
              <button className="btn btnp" onClick={addWeight}>Log Weight</button>
            </div>

            {bodyLogs.length>0 ? (
              <div className="card">
                <div className="ctitle"><span>Weight Trend</span></div>
                <WeightChart/>
                {bodyLogs.slice(0,10).map(e=>(
                  <div className="we" key={e.id}>
                    <div className="wd">{fmtDate(e.date)}</div>
                    <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:20,color:"var(--accent2)"}}>
                      {e.weight} <span style={{fontSize:12,fontFamily:"'DM Sans',sans-serif",color:"var(--muted)"}}>{e.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <div className="card"><div className="empty">Log your weight to see your trend</div></div>}
          </>}

          {/* ── HISTORY ── */}
          {tab==="History" && <>
            <div className="ttoggle">
              {[["workout","Workouts"],["nutrition","Nutrition"]].map(([v,l])=>(
                <button key={v} className={histView===v?"on":""} onClick={()=>setHistView(v)}>{l}</button>
              ))}
            </div>

            {histView==="workout" && (
              wrkDays.length===0 ? <div className="card"><div className="empty">No workout history yet</div></div>
              : wrkDays.map(day=>{
                const exs = wrkLogs[day];
                const isOpen = expandedDays[day];
                const totalSets = exs.reduce((a,e)=>a+e.sets.length,0);
                return (
                  <div className="hday" key={day}>
                    <div className="hdayhdr" onClick={()=>setExpandedDays(p=>({...p,[day]:!p[day]}))}>
                      <div>
                        <div className="hdaytitle">{fmtDate(day)}{day===today&&<span style={{color:"var(--accent)",fontSize:10,marginLeft:8}}>TODAY</span>}</div>
                        <div className="hdaybadge">{exs.length} exercises · {totalSets} sets</div>
                      </div>
                      <span style={{color:"var(--muted)",fontSize:16}}>{isOpen?"▲":"▼"}</span>
                    </div>
                    {isOpen && (
                      <div className="hdaybody">
                        {exs.map(ex=>(
                          <div key={ex.id} style={{marginBottom:10}}>
                            <div style={{fontWeight:600,fontSize:13,marginBottom:4}}>{ex.exercise} <span style={{fontWeight:400,fontSize:11,color:"var(--muted)"}}>{ex.muscle}</span></div>
                            <div className="sgrid">
                              {ex.sets.map((s,i)=>(
                                <div className="sbox" key={i}><div className="snum">Set {i+1}</div><div className="sdet">{s.weight}×{s.reps}</div></div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {histView==="nutrition" && (
              Object.keys(nutLogs).length===0 ? <div className="card"><div className="empty">No nutrition history yet</div></div>
              : Object.keys(nutLogs).sort((a,b)=>b.localeCompare(a)).map(day=>{
                const log = nutLogs[day];
                if (!log.foods?.length) return null;
                const isOpen = expandedDays["nut_"+day];
                return (
                  <div className="hday" key={day}>
                    <div className="hdayhdr" onClick={()=>setExpandedDays(p=>({...p,["nut_"+day]:!p["nut_"+day]}))}>
                      <div>
                        <div className="hdaytitle">{fmtDate(day)}{day===today&&<span style={{color:"var(--accent)",fontSize:10,marginLeft:8}}>TODAY</span>}</div>
                        <div className="hdaybadge">{log.calories} kcal · P:{Math.round(log.protein)}g C:{Math.round(log.carbs)}g F:{Math.round(log.fat)}g</div>
                      </div>
                      <span style={{color:"var(--muted)",fontSize:16}}>{isOpen?"▲":"▼"}</span>
                    </div>
                    {isOpen && (
                      <div className="hdaybody">
                        {log.foods.map(f=>(
                          <div key={f.id} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
                            <div><div style={{fontSize:13}}>{f.name}</div><div style={{fontSize:10,color:"var(--muted)"}}>P:{f.protein}g C:{f.carbs}g F:{f.fat}g</div></div>
                            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:18,color:"var(--accent)"}}>{f.calories}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </>}

        </div>
      </div>
    </>
  );
}
