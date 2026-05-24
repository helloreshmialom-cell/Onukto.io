import { useState } from "react";
import { useApp } from "../App";
import MemberManager, { PasswordManager } from "../components/admin/MemberManager";
import MealControl from "../components/admin/MealControl";
import PaymentManager from "../components/admin/PaymentManager";
import { BazarTracker, NoticeBoard, WeeklyMenuAdmin, ReportPanel, SettingsPanel, ComplaintManager } from "../components/admin/AdminComponents";

const TABS = [
  { id:"dashboard", label:"ড্যাশবোর্ড", icon:"📊" },
  { id:"members", label:"মেম্বার", icon:"👥" },
  { id:"meals", label:"খাবার", icon:"🍽️" },
  { id:"payments", label:"পেমেন্ট", icon:"💰" },
  { id:"bazar", label:"বাজার", icon:"🛒" },
  { id:"menu", label:"মেনু", icon:"📋" },
  { id:"notice", label:"নোটিশ", icon:"📢" },
  { id:"complaints", label:"অভিযোগ", icon:"⚠️" },
  { id:"reports", label:"রিপোর্ট", icon:"📈" },
  { id:"settings", label:"সেটিংস", icon:"⚙️" },
];

const C = {
  sidebar: "#2d3561",
  sidebarDark: "#1a1f2e",
  accent: "#4f6ef7",
  bg: "#f0f2f5",
  white: "#ffffff",
  text: "#1f2937",
  textSub: "#6b7280",
  border: "#e5e7eb",
};

export default function AdminDashboard() {
  const { data, currentUser, logout } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  const today = new Date().toISOString().split("T")[0];
  const todayOrders = (data.mealOrders||[]).filter(o => o.date===today);
  const members = (data.members||[]).filter(m => m.role==="member");
  const pendingPayments = (data.transactions||[]).filter(t => t.type==="deposit" && t.status==="pending").length;
  const pendingComplaints = (data.complaints||[]).filter(c => c.status==="pending").length;

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.bg, fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      {/* Sidebar */}
      <div style={{ width:collapsed?64:220, background:C.sidebar, display:"flex", flexDirection:"column", transition:"width 0.3s", flexShrink:0, position:"fixed", top:0, left:0, bottom:0, zIndex:100 }}>
        <div style={{ padding:"1.25rem 1rem", borderBottom:`1px solid rgba(255,255,255,0.1)`, display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:22, flexShrink:0 }}>🍽️</span>
          {!collapsed && <div>
            <p style={{ margin:0, fontSize:13, fontWeight:700, color:"#fff" }}>{data.settings?.messName}</p>
            <p style={{ margin:0, fontSize:10, color:"rgba(255,255,255,0.5)" }}>Management System</p>
          </div>}
        </div>

        <nav style={{ flex:1, padding:"0.5rem", overflowY:"auto" }}>
          {TABS.map(t => (
            <div key={t.id} onClick={() => setActiveTab(t.id)} style={{
              display:"flex", alignItems:"center", gap:10, padding:"10px 12px",
              borderRadius:8, cursor:"pointer", marginBottom:2,
              background: activeTab===t.id ? "rgba(255,255,255,0.15)" : "transparent",
              borderLeft: activeTab===t.id ? `3px solid ${C.accent}` : "3px solid transparent",
              color: activeTab===t.id ? "#fff" : "rgba(255,255,255,0.65)",
              fontSize:13, fontWeight: activeTab===t.id ? 600 : 400,
              transition:"all 0.15s", whiteSpace:"nowrap", overflow:"hidden",
              fontFamily:"'Noto Sans Bengali', sans-serif"
            }}>
              <span style={{ fontSize:16, flexShrink:0, width:20, textAlign:"center" }}>{t.icon}</span>
              {!collapsed && <span style={{ flex:1 }}>{t.label}</span>}
              {!collapsed && t.id==="payments" && pendingPayments>0 && <span style={{ background:"#ef4444", color:"#fff", borderRadius:10, fontSize:10, padding:"1px 6px", flexShrink:0 }}>{pendingPayments}</span>}
              {!collapsed && t.id==="complaints" && pendingComplaints>0 && <span style={{ background:"#f59e0b", color:"#fff", borderRadius:10, fontSize:10, padding:"1px 6px", flexShrink:0 }}>{pendingComplaints}</span>}
            </div>
          ))}
        </nav>

        {!collapsed && <div style={{ padding:"1rem", borderTop:`1px solid rgba(255,255,255,0.1)` }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:"0.75rem" }}>
            <div style={{ width:34, height:34, borderRadius:8, background:C.accent, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, color:"#fff", fontSize:14, flexShrink:0 }}>A</div>
            <div>
              <p style={{ margin:0, fontSize:13, fontWeight:600, color:"#fff" }}>Forhad</p>
              <p style={{ margin:0, fontSize:10, color:"rgba(255,255,255,0.5)" }}>Mess Admin</p>
            </div>
          </div>
          <button onClick={logout} style={{ width:"100%", padding:"7px", borderRadius:7, border:"1px solid rgba(255,255,255,0.2)", background:"transparent", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>লগআউট</button>
        </div>}
      </div>

      {/* Main */}
      <div style={{ flex:1, marginLeft:collapsed?64:220, display:"flex", flexDirection:"column", transition:"margin-left 0.3s" }}>
        {/* Header */}
        <div style={{ background:C.white, borderBottom:`1px solid ${C.border}`, padding:"0 1.5rem", height:60, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:50 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button onClick={() => setCollapsed(!collapsed)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:18, color:C.textSub, padding:4 }}>☰</button>
            <h2 style={{ margin:0, fontSize:16, fontWeight:600, color:C.text }}>{TABS.find(t=>t.id===activeTab)?.icon} {TABS.find(t=>t.id===activeTab)?.label}</h2>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:13, color:C.textSub }}>{new Date().toLocaleDateString("bn-BD", { weekday:"long", month:"long", day:"numeric" })}</span>
            <div style={{ width:34, height:34, borderRadius:8, background:C.accent, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:14 }}>F</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex:1, padding:"1.5rem", overflowY:"auto" }}>
          {activeTab==="dashboard" && <AdminHome data={data} members={members} todayOrders={todayOrders} pendingPayments={pendingPayments} pendingComplaints={pendingComplaints} />}
          {activeTab==="members" && <div><MemberManager /><PasswordManager /></div>}
          {activeTab==="meals" && <MealControl />}
          {activeTab==="payments" && <PaymentManager />}
          {activeTab==="bazar" && <BazarTracker />}
          {activeTab==="menu" && <WeeklyMenuAdmin />}
          {activeTab==="notice" && <NoticeBoard isAdmin />}
          {activeTab==="complaints" && <ComplaintManager />}
          {activeTab==="reports" && <ReportPanel />}
          {activeTab==="settings" && <SettingsPanel />}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div style={{ background:"#fff", borderRadius:12, padding:"1.25rem", border:"1px solid #e5e7eb", borderTop:`3px solid ${color}` }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <p style={{ margin:"0 0 6px", fontSize:13, color:"#6b7280", fontFamily:"'Noto Sans Bengali', sans-serif" }}>{label}</p>
          <p style={{ margin:0, fontSize:24, fontWeight:700, color:"#1f2937", fontFamily:"'Noto Sans Bengali', sans-serif" }}>{value}</p>
          {sub && <p style={{ margin:"4px 0 0", fontSize:12, color:"#9ca3af", fontFamily:"'Noto Sans Bengali', sans-serif" }}>{sub}</p>}
        </div>
        <div style={{ width:44, height:44, borderRadius:10, background:`${color}15`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20 }}>{icon}</div>
      </div>
    </div>
  );
}

function AdminHome({ data, members, todayOrders, pendingPayments, pendingComplaints }) {
  const totalBalance = members.reduce((s,m) => s+m.balance, 0);
  const lowBalance = members.filter(m => m.balance < 500);
  const todayLunch = todayOrders.filter(o=>o.meal==="lunch").length;
  const todayDinner = todayOrders.filter(o=>o.meal==="dinner").length;
  const activeMembers = members.filter(m=>m.mealActive).length;

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:14, marginBottom:"1.5rem" }}>
        <StatCard label="মোট মেম্বার" value={`${members.length} জন`} icon="👥" color="#4f6ef7" sub={`${activeMembers} জন active`} />
        <StatCard label="মোট ব্যালেন্স" value={`৳${totalBalance.toLocaleString()}`} icon="💰" color="#10b981" />
        <StatCard label="আজ দুপুর" value={`${todayLunch} জন`} icon="☀️" color="#f59e0b" />
        <StatCard label="আজ রাত" value={`${todayDinner} জন`} icon="🌙" color="#8b5cf6" />
        <StatCard label="Pending পেমেন্ট" value={`${pendingPayments}টি`} icon="⏳" color="#ef4444" />
        <StatCard label="নতুন অভিযোগ" value={`${pendingComplaints}টি`} icon="⚠️" color="#f59e0b" />
      </div>

      {lowBalance.length > 0 && (
        <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:12, padding:"1rem", marginBottom:"1.5rem" }}>
          <h3 style={{ margin:"0 0 10px", color:"#dc2626", fontSize:14, fontWeight:600, fontFamily:"'Noto Sans Bengali', sans-serif" }}>⚠️ কম ব্যালেন্স সতর্কতা ({lowBalance.length} জন)</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:8 }}>
            {lowBalance.map(m => (
              <div key={m.id} style={{ display:"flex", justifyContent:"space-between", background:"#fff", borderRadius:8, padding:"8px 12px", border:"1px solid #fecaca" }}>
                <span style={{ fontSize:13, color:"#374151", fontFamily:"'Noto Sans Bengali', sans-serif" }}>{m.name}</span>
                <span style={{ fontSize:13, fontWeight:600, color:"#dc2626" }}>৳{m.balance}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sylhet & Mess Images */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginTop:"1.5rem", marginBottom:"1.5rem" }}>
        <div style={{ borderRadius:14, overflow:"hidden", position:"relative", height:180, boxShadow:"0 4px 20px rgba(0,0,0,0.1)" }}>
          <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80" alt="Sylhet" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
          <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"linear-gradient(transparent, rgba(0,0,0,0.7))", padding:"1rem" }}>
            <p style={{ margin:0, color:"#fff", fontSize:14, fontWeight:600, fontFamily:"'Noto Sans Bengali', sans-serif" }}>📍 সিলেট, পাঠানটুলা</p>
            <p style={{ margin:0, color:"rgba(255,255,255,0.8)", fontSize:12, fontFamily:"'Noto Sans Bengali', sans-serif" }}>শহীদুল্লাহ রোড ১০ নম্বর লেন</p>
          </div>
        </div>
        <div style={{ borderRadius:14, overflow:"hidden", position:"relative", height:180, boxShadow:"0 4px 20px rgba(0,0,0,0.1)" }}>
          <img src="https://images.unsplash.com/photo-1567521464027-f127ff144326?w=600&q=80" alt="Mess Food" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
          <div style={{ position:"absolute", bottom:0, left:0, right:0, background:"linear-gradient(transparent, rgba(0,0,0,0.7))", padding:"1rem" }}>
            <p style={{ margin:0, color:"#fff", fontSize:14, fontWeight:600, fontFamily:"'Noto Sans Bengali', sans-serif" }}>🍽️ অনুক্ত মেস</p>
            <p style={{ margin:0, color:"rgba(255,255,255,0.8)", fontSize:12, fontFamily:"'Noto Sans Bengali', sans-serif" }}>প্রতিদিন সুস্বাদু খাবার</p>
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={{ background:"#fff", borderRadius:12, padding:"1rem", border:"1px solid #e5e7eb" }}>
          <h3 style={{ margin:"0 0 12px", fontSize:14, fontWeight:600, color:"#374151", fontFamily:"'Noto Sans Bengali', sans-serif" }}>সাম্প্রতিক লেনদেন</h3>
          {(data.transactions||[]).slice(-5).reverse().map(t => {
            const m = (data.members||[]).find(mb=>mb.id===t.memberId);
            return (
              <div key={t.id} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid #f3f4f6", alignItems:"center" }}>
                <div>
                  <p style={{ margin:0, fontSize:13, color:"#1f2937", fontFamily:"'Noto Sans Bengali', sans-serif" }}>{m?.name}</p>
                  <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>{t.date}</p>
                </div>
                <span style={{ fontSize:13, fontWeight:600, color: t.amount>0?"#10b981":"#ef4444" }}>
                  {t.amount>0?"+":""}৳{Math.abs(t.amount)}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ background:"#fff", borderRadius:12, padding:"1rem", border:"1px solid #e5e7eb" }}>
          <h3 style={{ margin:"0 0 12px", fontSize:14, fontWeight:600, color:"#374151", fontFamily:"'Noto Sans Bengali', sans-serif" }}>সাম্প্রতিক নোটিশ</h3>
          {(data.notices||[]).slice(0,4).map(n => (
            <div key={n.id} style={{ padding:"8px 0", borderBottom:"1px solid #f3f4f6" }}>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}>
                {n.pinned && <span style={{ fontSize:10, background:"#fef3c7", color:"#92400e", padding:"1px 5px", borderRadius:4 }}>📌 পিন</span>}
                <span style={{ fontSize:10, background: n.category==="জরুরি"?"#fef2f2":"#f0fdf4", color: n.category==="জরুরি"?"#dc2626":"#166534", padding:"1px 5px", borderRadius:4 }}>{n.category}</span>
              </div>
              <p style={{ margin:"3px 0 1px", fontSize:13, color:"#1f2937", fontWeight:500, fontFamily:"'Noto Sans Bengali', sans-serif" }}>{n.title}</p>
              <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>{n.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
