"use client";

import { useEffect, useMemo, useState } from "react";

type Task = {
  id: string;
  title: string;
  category: string;
  priority: "High" | "Medium" | "Low";
  due: string;
  done: boolean;
};

const initialTasks: Task[] = [
  { id: "t1", title: "Review electricity and circuits", category: "Study", priority: "High", due: "09:00", done: false },
  { id: "t2", title: "Finish Kivora dashboard layout", category: "Project", priority: "High", due: "11:30", done: false },
  { id: "t3", title: "Revise chemistry equations", category: "Study", priority: "Medium", due: "14:00", done: true },
  { id: "t4", title: "Organise tomorrow's priorities", category: "Personal", priority: "Low", due: "18:00", done: false }
];

const navItems = [
  ["⌂", "Overview"], ["▤", "My plans"], ["◷", "Schedule"], ["▥", "Insights"]
];

function dateLabel() {
  return new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeNav, setActiveNav] = useState("Overview");
  const [filter, setFilter] = useState("All");
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Study");
  const [newPriority, setNewPriority] = useState<Task["priority"]>("Medium");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kivora-tasks-v1");
      if (saved) setTasks(JSON.parse(saved) as Task[]);
    } catch { /* Keep the starter plan if stored data is invalid. */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("kivora-tasks-v1", JSON.stringify(tasks));
  }, [tasks, loaded]);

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

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Kivora home"><span className="brand-mark">k</span><span>kivora</span></a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(([icon, label]) => (
            <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => setActiveNav(label)}>
              <span className="nav-icon">{icon}</span>{label}
              {label === "My plans" && <span className="nav-count">{tasks.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon">✦</span>
            <p className="tip-title">Make room for focus.</p>
            <p className="tip-copy">A clear plan makes the next step easier to see.</p>
          </div>
          <button className="profile-button"><span className="avatar">K</span><span><b>My workspace</b><small>Personal planner</small></span><span className="dots">···</span></button>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <b>{activeNav}</b></div>
          <div className="top-actions"><span className="date-chip">{dateLabel()}</span><button className="icon-button" aria-label="Notifications">♧</button><span className="avatar small-avatar">K</span></div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div><p className="eyebrow">YOUR PLANNING SPACE</p><h1>Plan with intent<span>.</span></h1><p className="subheading">A little structure turns a busy day into a clear one.</p></div>
            <button className="primary-button" onClick={() => setShowAdd(true)}><span>＋</span> Add a task</button>
          </section>

          {activeNav === "Overview" && <>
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
              <p className="metric-caption">Areas in your workspace</p><div className="category-pills"><span>Study</span><span>Project</span><span>Personal</span></div>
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
                  <div className="schedule-item"><span className="schedule-time">09:00</span><span className="timeline-dot active-dot"></span><div><b>Deep work</b><small>Study · 60 minutes</small></div><span className="schedule-status">Planned</span></div>
                  <div className="schedule-item"><span className="schedule-time">11:30</span><span className="timeline-dot violet-dot"></span><div><b>Project session</b><small>Kivora · 45 minutes</small></div><span className="schedule-status">Planned</span></div>
                  <div className="schedule-item"><span className="schedule-time">14:00</span><span className="timeline-dot mint-dot"></span><div><b>Revision block</b><small>Study · 30 minutes</small></div><span className="schedule-status complete-status">Done</span></div>
                  <div className="schedule-item"><span className="schedule-time">18:00</span><span className="timeline-dot amber-dot"></span><div><b>Daily reset</b><small>Personal · 15 minutes</small></div><span className="schedule-status">Planned</span></div>
                </div>
                <button className="schedule-link" onClick={() => setActiveNav("Schedule")}>Open schedule <span>↗</span></button>
              </article>
              <article className="assistant-card">
                <div className="assistant-head"><span className="sparkle">✦</span><span>PLANNING NOTE</span><span className="beta">BETA</span></div>
                <h3>Make the next step obvious.</h3>
                <p>Choose one high-priority task and give it a defined time block. Keep the rest of the plan flexible.</p>
                <button onClick={() => setActiveNav("My plans")}>Review my priorities <span>→</span></button>
              </article>
            </aside>
          </section>

          <section className="bottom-grid">
            <article className="panel week-panel"><div className="panel-heading compact"><div><p className="eyebrow">LOOK AHEAD</p><h2>This week</h2></div><span className="week-label">WEEKLY OVERVIEW</span></div><div className="week-days">{[["M","08"],["T","09"],["W","10"],["T","11"],["F","12"],["S","13"],["S","14"]].map(([day,num],i)=><div className={i===1?"day-cell today":"day-cell"} key={day+num}><span>{day}</span><b>{num}</b><i className={i===1?"day-mark current-mark":i===3||i===5?"day-mark":""}></i></div>)}</div></article>
            <article className="panel focus-panel"><div><p className="eyebrow">FOCUS WINDOW</p><h2>25:00</h2><p>One task. One focused session.</p></div><button className="focus-button" onClick={() => setActiveNav("Schedule")}>Set up focus <span>→</span></button></article>
          </section>

          </>}

          {activeNav === "My plans" && <section className="panel section-workspace">
            <div className="panel-heading"><div><p className="eyebrow">PLAN MANAGEMENT</p><h2>All your plans</h2></div><button className="primary-button" onClick={() => setShowAdd(true)}>＋ Add a task</button></div>
            <p className="section-intro">Manage every commitment in one place. Filter, complete, and remove tasks as your plan changes.</p>
            <div className="task-toolbar"><div className="filter-tabs">{["All","Open","Done"].map(item=><button key={item} className={filter===item?"filter-tab selected":"filter-tab"} onClick={()=>setFilter(item)}>{item}</button>)}</div><span className="task-count">{visibleTasks.length} TASKS</span></div>
            <div className="task-list plan-list">{visibleTasks.map(task=><div className={task.done?"task-row is-done":"task-row"} key={task.id}><button className={task.done?"task-check checked":"task-check"} onClick={()=>toggleTask(task.id)} aria-label="Toggle task">{task.done?"✓":""}</button><div className="task-main"><strong>{task.title}</strong><div className="task-meta"><span className="category-tag">{task.category}</span><span className={`priority-dot ${task.priority.toLowerCase()}`}>{task.priority} priority</span></div></div><span className="task-due">{task.due}</span><button className="remove-task" onClick={()=>removeTask(task.id)} aria-label="Delete task">×</button></div>)}{visibleTasks.length===0&&<div className="empty-state">No tasks match this filter.</div>}</div>
          </section>}

          {activeNav === "Schedule" && <section className="panel section-workspace">
            <div className="panel-heading"><div><p className="eyebrow">TIME MANAGEMENT</p><h2>Schedule planner</h2></div><span className="week-label">{dateLabel()}</span></div>
            <p className="section-intro">Assign a time to each task. Changes are saved with your plan on this device.</p>
            <div className="schedule-editor">{tasks.map(task=><div className="schedule-editor-row" key={task.id}><span className={task.done?"schedule-editor-dot done":"schedule-editor-dot"}></span><div className="task-main"><strong>{task.title}</strong><small>{task.category} · {task.priority} priority</small></div><label className="time-edit-label">TIME<input aria-label={`Time for ${task.title}`} type="time" value={/^([01]\\d|2[0-3]):[0-5]\\d$/.test(task.due)?task.due:""} onChange={e=>setTasks(current=>current.map(t=>t.id===task.id?{...t,due:e.target.value||"Anytime"}:t))}/></label></div>)}{tasks.length===0&&<div className="empty-state">Add tasks to start building your schedule.</div>}</div>
            <div className="schedule-summary"><b>{tasks.filter(t=>!t.done).length} open tasks</b><span>{tasks.filter(t=>t.due!=="Anytime").length} with a scheduled time</span></div>
          </section>}

          {activeNav === "Insights" && <section className="section-workspace insights-workspace">
            <div className="panel-heading"><div><p className="eyebrow">YOUR PLANNING DATA</p><h2>Plan insights</h2></div><span className="week-label">LIVE FROM YOUR TASKS</span></div>
            <div className="insight-metrics"><article className="summary-card"><span className="card-label">COMPLETION RATE</span><div className="metric-number">{progress}%</div><p className="metric-caption">{completed} of {tasks.length} tasks completed</p></article><article className="summary-card"><span className="card-label">OPEN TASKS</span><div className="metric-number">{tasks.filter(t=>!t.done).length}</div><p className="metric-caption">Still in your plan</p></article><article className="summary-card"><span className="card-label">HIGH PRIORITY</span><div className="metric-number">{tasks.filter(t=>!t.done&&t.priority==="High").length}</div><p className="metric-caption">Need attention first</p></article><article className="summary-card"><span className="card-label">CATEGORIES</span><div className="metric-number">{new Set(tasks.map(t=>t.category)).size}</div><p className="metric-caption">Areas represented</p></article></div>
            <div className="panel insight-breakdown"><h2>Workload by category</h2>{Array.from(new Set(tasks.map(t=>t.category))).map(category=>{const count=tasks.filter(t=>t.category===category).length;return <div className="breakdown-row" key={category}><div><b>{category}</b><span>{count} {count===1?"task":"tasks"}</span></div><div className="breakdown-track"><span style={{width:`${tasks.length?count/tasks.length*100:0}%`}}/></div></div>})}{tasks.length===0&&<div className="empty-state">Add tasks to generate planning insights.</div>}</div>
          </section>}
          <footer className="footer-note">KIVORA <span>·</span> MAKE SPACE FOR WHAT MATTERS</footer>
        </div>
      </section>

      {showAdd && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowAdd(false); }}><form className="task-modal" onSubmit={addTask}><div className="modal-head"><div><p className="eyebrow">BUILD YOUR PLAN</p><h2>Add a task</h2></div><button type="button" className="close-modal" onClick={() => setShowAdd(false)}>×</button></div><label>Task name<input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="What needs to get done?" required maxLength={100}/></label><div className="form-row"><label>Category<select value={newCategory} onChange={e => setNewCategory(e.target.value)}><option>Study</option><option>Project</option><option>Personal</option><option>Work</option></select></label><label>Priority<select value={newPriority} onChange={e => setNewPriority(e.target.value as Task["priority"])}><option>High</option><option>Medium</option><option>Low</option></select></label></div><div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowAdd(false)}>Cancel</button><button className="primary-button" type="submit">Add to plan</button></div></form></div>}
    </main>
  );
}