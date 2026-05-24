import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };
const inp = { width:"100%", padding:"9px 12px", borderRadius:8, border:`1px solid ${C.border}`, background:"#fff", color:C.text, fontSize:13, boxSizing:"border-box", outline:"none", fontFamily:"'Noto Sans Bengali', sans-serif" };
const card = { background:"#fff", borderRadius:12, padding:"1.25rem", border:`1px solid ${C.border}`, marginBottom:"1rem" };

export function BazarTracker() {
  const { data, updateData } = useApp();
  const [item, setItem] = useState(""); const [amount, setAmount] = useState("");

  function add() {
    if (!item||!amount) return;
    const e = { id:Date.now(), date:new Date().toISOString().split("T")[0], item, amount:parseInt(amount), addedBy:"Admin" };
    updateData({ ...data, bazarCosts:[...(data.bazarCosts||[]), e] });
    setItem(""); setAmount("");
  }

  const total = (data.bazarCosts||[]).reduce((s,b)=>s+b.amount,0);
  const today = new Date().toISOString().split("T")[0];
  const todayTotal = (data.bazarCosts||[]).filter(b=>b.date===today).reduce((s,b)=>s+b.amount,0);

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:"1rem" }}>
        {[["মোট বাজার খরচ",`৳${total.toLocaleString()}`,"#4f6ef7"],["আজকের বাজার",`৳${todayTotal.toLocaleString()}`,"#f59e0b"]].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:10, padding:"1rem", border:`1px solid ${C.border}`, borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0, fontSize:22, fontWeight:700, color:C.text }}>{v}</p>
            <p style={{ margin:"3px 0 0", fontSize:12, color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={card}>
        <h3 style={{ margin:"0 0 12px", fontSize:14, color:C.text }}>নতুন বাজার খরচ যোগ করুন</h3>
        <div style={{ display:"flex", gap:8 }}>
          <input value={item} onChange={e=>setItem(e.target.value)} placeholder="item (যেমন: মুরগি ২ কেজি)" style={{ ...inp, flex:2 }} />
          <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="টাকা" style={{ ...inp, width:100 }} />
          <button onClick={add} style={{ padding:"9px 18px", borderRadius:8, border:"none", background:C.accent, color:"#fff", fontSize:13, cursor:"pointer" }}>Add</button>
        </div>
      </div>
      <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["তারিখ","Item","পরিমাণ"].map(h=><th key={h} style={{ padding:"10px 14px", textAlign:"left", color:C.sub, fontWeight:500, borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {[...(data.bazarCosts||[])].reverse().map(b=>(
              <tr key={b.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"10px 14px", color:C.sub }}>{b.date}</td>
                <td style={{ padding:"10px 14px", color:C.text }}>{b.item}</td>
                <td style={{ padding:"10px 14px", color:"#dc2626", fontWeight:600 }}>৳{b.amount.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function NoticeBoard({ isAdmin }) {
  const { data, updateData } = useApp();
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [category, setCategory] = useState("সাধারণ"); const [pinned, setPinned] = useState(false);

  function add() {
    if (!title||!body) return;
    const n = { id:Date.now(), title, body, date:new Date().toISOString().split("T")[0], author:"Admin", category, pinned, status:"active" };
    updateData({ ...data, notices:[...(data.notices||[]), n] });
    setTitle(""); setBody(""); setPinned(false);
  }
  function del(id) { updateData({ ...data, notices:(data.notices||[]).filter(n=>n.id!==id) }); }

  const sorted = [...(data.notices||[])].sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0));

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      {isAdmin && (
        <div style={card}>
          <h3 style={{ margin:"0 0 12px", fontSize:14, color:C.text }}>নতুন নোটিশ দিন</h3>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
            <div>
              <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>শিরোনাম</label>
              <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="নোটিশের শিরোনাম" style={inp} />
            </div>
            <div>
              <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>Category</label>
              <select value={category} onChange={e=>setCategory(e.target.value)} style={inp}>
                <option>সাধারণ</option><option>জরুরি</option><option>বিল সংক্রান্ত</option><option>মিল সংক্রান্ত</option>
              </select>
            </div>
          </div>
          <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="নোটিশের বিস্তারিত..." rows={3} style={{ ...inp, resize:"vertical" }} />
          <div style={{ display:"flex", gap:12, marginTop:10, alignItems:"center" }}>
            <label style={{ display:"flex", alignItems:"center", gap:6, cursor:"pointer", fontSize:13, color:C.text }}>
              <input type="checkbox" checked={pinned} onChange={e=>setPinned(e.target.checked)} /> 📌 Pin করুন
            </label>
            <button onClick={add} style={{ padding:"8px 20px", borderRadius:8, border:"none", background:C.accent, color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer" }}>পোস্ট করুন</button>
          </div>
        </div>
      )}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {sorted.map(n=>(
          <div key={n.id} style={{ background:"#fff", borderRadius:12, padding:"1rem", border:`1px solid ${C.border}`, borderLeft:`4px solid ${n.category==="জরুরি"?"#dc2626":C.accent}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", gap:6, marginBottom:4, flexWrap:"wrap" }}>
                  {n.pinned&&<span style={{ fontSize:10, background:"#fef3c7", color:"#92400e", padding:"2px 6px", borderRadius:4 }}>📌 পিন</span>}
                  <span style={{ fontSize:10, background: n.category==="জরুরি"?"#fef2f2":"#eff6ff", color: n.category==="জরুরি"?"#dc2626":"#1d4ed8", padding:"2px 6px", borderRadius:4 }}>{n.category}</span>
                </div>
                <h3 style={{ margin:"0 0 6px", fontSize:15, color:C.text }}>{n.title}</h3>
                <p style={{ margin:"0 0 8px", fontSize:13, color:C.sub, lineHeight:1.6 }}>{n.body}</p>
                <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>{n.date} · {n.author}</p>
              </div>
              {isAdmin&&<button onClick={()=>del(n.id)} style={{ background:"none", border:"none", color:"#dc2626", cursor:"pointer", fontSize:18, marginLeft:10 }}>×</button>}
            </div>
          </div>
        ))}
        {(data.notices||[]).length===0&&<p style={{ textAlign:"center", padding:"2rem", color:C.sub }}>কোনো নোটিশ নেই</p>}
      </div>
    </div>
  );
}

export function WeeklyMenuAdmin() {
  const { data, updateData } = useApp();
  const [menu, setMenu] = useState(data.weeklyMenu||[]);
  function update(idx,field,val) {
    const nm = menu.map((m,i)=>i===idx?{...m,[field]:val}:m);
    setMenu(nm); updateData({...data,weeklyMenu:nm});
  }
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        {menu.map((m,i)=>(
          <div key={i} style={{ background:"#fff", borderRadius:12, padding:"1rem", border:`1px solid ${C.border}` }}>
            <p style={{ margin:"0 0 10px", fontSize:14, fontWeight:600, color:C.text }}>{m.day}</p>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <div>
                <label style={{ display:"block", color:C.sub, fontSize:11, marginBottom:3 }}>☀️ দুপুর</label>
                <input value={m.lunch} onChange={e=>update(i,"lunch",e.target.value)} style={inp} />
              </div>
              <div>
                <label style={{ display:"block", color:C.sub, fontSize:11, marginBottom:3 }}>🌙 রাত</label>
                <input value={m.dinner} onChange={e=>update(i,"dinner",e.target.value)} style={inp} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportPanel() {
  const { data } = useApp();
  const members = (data.members||[]).filter(m=>m.role==="member");
  const today = new Date();
  const monthStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}`;
  const monthTx = (data.transactions||[]).filter(t=>t.date?.startsWith(monthStr));
  const totalIncome = monthTx.filter(t=>t.type==="deposit"&&t.status==="approved").reduce((s,t)=>s+t.amount,0);
  const totalMeals = (data.mealOrders||[]).filter(o=>o.date?.startsWith(monthStr)).length;

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12, marginBottom:"1.5rem" }}>
        {[
          ["এই মাসে Income",`৳${totalIncome.toLocaleString()}`,"#10b981"],
          ["মোট Meal",`${totalMeals}টি`,"#4f6ef7"],
          ["মোট মেম্বার",`${members.length} জন`,"#8b5cf6"],
          ["মোট ব্যালেন্স",`৳${members.reduce((s,m)=>s+m.balance,0).toLocaleString()}`,"#f59e0b"],
        ].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:10, padding:"1rem", border:`1px solid ${C.border}`, borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0, fontSize:20, fontWeight:700, color:C.text }}>{v}</p>
            <p style={{ margin:"3px 0 0", fontSize:12, color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <div style={{ padding:"1rem", borderBottom:`1px solid ${C.border}` }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:600, color:C.text }}>মেম্বার ব্যালেন্স রিপোর্ট</h3>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["নাম","ব্যালেন্স","Meal","রুম","যোগদান"].map(h=><th key={h} style={{ padding:"10px 14px", textAlign:"left", color:C.sub, fontWeight:500, borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {members.map(m=>(
              <tr key={m.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"10px 14px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:30,height:30,borderRadius:6,background:"#4f6ef7",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:12 }}>{m.name[0]}</div>
                    <span style={{ color:C.text }}>{m.name}</span>
                  </div>
                </td>
                <td style={{ padding:"10px 14px", fontWeight:600, color:m.balance<500?"#dc2626":"#059669" }}>৳{m.balance?.toLocaleString()}</td>
                <td style={{ padding:"10px 14px" }}><span style={{ fontSize:11, padding:"2px 8px", borderRadius:10, background:m.mealActive?"#dcfce7":"#fee2e2", color:m.mealActive?"#166534":"#dc2626" }}>{m.mealActive?"চালু":"বন্ধ"}</span></td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{m.room}</td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{m.joinDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function SettingsPanel() {
  const { data, updateData } = useApp();
  const [settings, setSettings] = useState(data.settings);
  const [saved, setSaved] = useState(false);
  function save() { updateData({...data,settings}); setSaved(true); setTimeout(()=>setSaved(false),2000); }
  const fields = [
    ["মেসের নাম","messName","text"],["প্রতি Meal দাম (৳)","mealPrice","number"],
    ["মাসিক Charge (৳)","monthlyCharge","number"],["Deposit Required (৳)","depositRequired","number"],
    ["দুপুর Deadline","lunchDeadline","time"],["রাত Deadline","dinnerDeadline","time"],
    ["bKash নম্বর","bkashNumber","text"],["Nagad নম্বর","nagadNumber","text"],
  ];
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ background:"#fff", borderRadius:12, padding:"1.5rem", border:`1px solid ${C.border}`, maxWidth:600 }}>
        <h3 style={{ margin:"0 0 1.25rem", fontSize:15, color:C.text }}>মেস সেটিংস</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {fields.map(([label,key,type])=>(
            <div key={key}>
              <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:5 }}>{label}</label>
              <input type={type} value={settings[key]||""} onChange={e=>setSettings({...settings,[key]:type==="number"?parseInt(e.target.value):e.target.value})} style={inp} />
            </div>
          ))}
        </div>
        <button onClick={save} style={{ marginTop:"1.25rem", padding:"10px 28px", borderRadius:8, border:"none", background:saved?"#10b981":C.accent, color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer", transition:"background 0.2s", fontFamily:"'Noto Sans Bengali', sans-serif" }}>
          {saved?"✓ সেভ হয়েছে!":"সেভ করুন"}
        </button>
      </div>
    </div>
  );
}

export function ComplaintManager() {
  const { data, updateData } = useApp();
  const [reply, setReply] = useState({});

  function resolve(id) { updateData({...data, complaints:(data.complaints||[]).map(c=>c.id===id?{...c,status:"resolved",reply:reply[id]||""}:c)}); }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      {(data.complaints||[]).length===0&&<p style={{ textAlign:"center",padding:"2rem",color:C.sub }}>কোনো অভিযোগ নেই</p>}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {(data.complaints||[]).map(c=>{
          const m=(data.members||[]).find(mb=>mb.id===c.memberId);
          return (
            <div key={c.id} style={{ background:"#fff", borderRadius:12, padding:"1rem", border:`1px solid ${C.border}`, borderLeft:`4px solid ${c.status==="pending"?"#f59e0b":"#10b981"}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div style={{ flex:1 }}>
                  <h3 style={{ margin:"0 0 4px", fontSize:15, color:C.text }}>{c.title}</h3>
                  <p style={{ margin:"0 0 6px", fontSize:13, color:C.sub }}>{c.body}</p>
                  <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>{m?.name} · {c.date}</p>
                </div>
                <span style={{ fontSize:11, padding:"3px 8px", borderRadius:6, background:c.status==="pending"?"#fef3c7":"#dcfce7", color:c.status==="pending"?"#92400e":"#166534", flexShrink:0 }}>
                  {c.status==="pending"?"Pending":"Resolved"}
                </span>
              </div>
              {c.status==="pending"&&(
                <div style={{ marginTop:"0.75rem", paddingTop:"0.75rem", borderTop:`1px solid ${C.border}` }}>
                  <input value={reply[c.id]||""} onChange={e=>setReply({...reply,[c.id]:e.target.value})} placeholder="Reply লিখুন (optional)" style={{ ...inp, marginBottom:8 }} />
                  <button onClick={()=>resolve(c.id)} style={{ padding:"7px 16px", borderRadius:8, border:"none", background:"#10b981", color:"#fff", fontSize:12, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>✓ Resolved</button>
                </div>
              )}
              {c.reply&&<div style={{ marginTop:8, padding:"8px 10px", background:"#f0fdf4", borderRadius:8, fontSize:13, color:"#166534" }}>Reply: {c.reply}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default BazarTracker;
