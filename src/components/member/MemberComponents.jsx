import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };
const inp = { width:"100%", padding:"10px 12px", borderRadius:8, border:`1px solid ${C.border}`, background:"#fff", color:C.text, fontSize:14, boxSizing:"border-box", outline:"none", fontFamily:"'Noto Sans Bengali', sans-serif" };
const card = { background:"#fff", borderRadius:12, padding:"1.25rem", border:`1px solid ${C.border}`, marginBottom:"1rem" };

export function MealOrder() {
  const { data, updateData, currentUser } = useApp();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [msg, setMsg] = useState("");
  const member = (data.members||[]).find(m=>m.id===currentUser.id);
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const isToday = selectedDate===todayStr;
  const canLunch = !isToday || now.getHours()<10;
  const canDinner = !isToday || now.getHours()<19;
  const existingOrders = (data.mealOrders||[]).filter(o=>o.memberId===currentUser.id&&o.date===selectedDate);
  const hasLunch = existingOrders.some(o=>o.meal==="lunch"&&!o.isGuest);
  const hasDinner = existingOrders.some(o=>o.meal==="dinner"&&!o.isGuest);

  function toggleMeal(meal) {
    if(!member?.mealActive){alert(`Meal চালু নেই। ৳${data.settings.depositRequired} deposit করুন।`);return;}
    const canOrder = meal==="lunch"?canLunch:canDinner;
    const hasOrder = meal==="lunch"?hasLunch:hasDinner;
    if(hasOrder) {
      const order = existingOrders.find(o=>o.meal===meal&&!o.isGuest);
      const refund = data.settings.mealPrice;
      const updM = data.members.map(m=>m.id===currentUser.id?{...m,balance:m.balance+refund}:m);
      const tx = {id:Date.now(),memberId:currentUser.id,type:"refund",amount:refund,note:`Meal cancel (${meal})`,status:"auto",method:"auto",date:todayStr};
      updateData({...data,mealOrders:(data.mealOrders||[]).filter(o=>o.id!==order?.id),members:updM,transactions:[...(data.transactions||[]),tx]});
      setMsg("Meal cancel হয়েছে ✓");
    } else {
      if(!canOrder){alert(meal==="lunch"?"সকাল ১০টার পরে দুপুরের meal দেওয়া যায় না।":"সন্ধ্যা ৭টার পরে রাতের meal দেওয়া যায় না।");return;}
      if(member.balance<data.settings.mealPrice){alert("ব্যালেন্স কম! টাকা add করুন।");return;}
      const newOrder = {id:Date.now(),memberId:currentUser.id,date:selectedDate,meal,isGuest:false};
      const tx = {id:Date.now()+1,memberId:currentUser.id,type:"meal",amount:-data.settings.mealPrice,note:`${meal==="lunch"?"দুপুর":"রাত"} meal`,status:"auto",method:"auto",date:selectedDate};
      const updM = data.members.map(m=>m.id===currentUser.id?{...m,balance:m.balance-data.settings.mealPrice}:m);
      updateData({...data,mealOrders:[...(data.mealOrders||[]),newOrder],transactions:[...(data.transactions||[]),tx],members:updM});
      setMsg("Meal order দেওয়া হয়েছে ✓");
    }
    setTimeout(()=>setMsg(""),2000);
  }

  const weekDates = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d.toISOString().split("T")[0];});

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      {msg&&<div style={{ background:"#f0fdf4", border:"1px solid #86efac", borderRadius:10, padding:"10px 14px", marginBottom:"1rem", fontSize:13, color:"#166534" }}>{msg}</div>}
      {!member?.mealActive&&<div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:10, padding:"10px 14px", marginBottom:"1rem", fontSize:13, color:"#dc2626" }}>Meal বন্ধ আছে। ৳{data.settings.depositRequired} deposit করলে চালু হবে।</div>}

      <div style={{ display:"flex", gap:8, marginBottom:"1.5rem", overflowX:"auto", paddingBottom:4 }}>
        {weekDates.map(d=>{
          const dayName = new Date(d).toLocaleDateString("bn-BD",{weekday:"short"});
          const dayNum = new Date(d).getDate();
          const isSelected = d===selectedDate;
          const hasAny = (data.mealOrders||[]).some(o=>o.memberId===currentUser.id&&o.date===d);
          return (
            <button key={d} onClick={()=>setSelectedDate(d)} style={{
              minWidth:56, padding:"8px 6px", borderRadius:10, cursor:"pointer",
              border:`1px solid ${isSelected?C.accent:C.border}`,
              background: isSelected?"#eff6ff":"#fff",
              color: isSelected?C.accent:C.sub,
              fontSize:11, fontFamily:"'Noto Sans Bengali', sans-serif",
              position:"relative"
            }}>
              <div>{dayName}</div>
              <div style={{ fontSize:18, fontWeight:700, marginTop:2 }}>{dayNum}</div>
              {hasAny&&<div style={{ width:5,height:5,borderRadius:"50%",background:"#10b981",position:"absolute",top:4,right:4 }} />}
            </button>
          );
        })}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
        {[
          {meal:"lunch",label:"দুপুরের খাবার",icon:"☀️",time:"১০:০০ এর আগে",has:hasLunch,can:canLunch},
          {meal:"dinner",label:"রাতের খাবার",icon:"🌙",time:"৭:০০ এর আগে",has:hasDinner,can:canDinner},
        ].map(m=>(
          <div key={m.meal} onClick={()=>toggleMeal(m.meal)} style={{
            background:"#fff", borderRadius:14, padding:"1.5rem", cursor:"pointer",
            border:`2px solid ${m.has?"#86efac":C.border}`,
            borderTop:`4px solid ${m.has?"#10b981":C.accent}`,
            opacity:(!m.can&&!m.has&&isToday)?0.6:1, transition:"all 0.2s"
          }}>
            <div style={{ fontSize:32, marginBottom:10 }}>{m.icon}</div>
            <p style={{ margin:"0 0 4px", fontSize:15, fontWeight:600, color:C.text }}>{m.label}</p>
            <p style={{ margin:"0 0 12px", fontSize:12, color:C.sub }}>{m.time} deadline</p>
            <div style={{ padding:"8px 14px", borderRadius:20, fontSize:12, fontWeight:600, textAlign:"center", display:"inline-block", background: m.has?"#dcfce7":(!m.can&&isToday?"#f3f4f6":"#eff6ff"), color: m.has?"#166534":(!m.can&&isToday?"#9ca3af":"#1d4ed8") }}>
              {m.has?"✓ নেওয়া হয়েছে":(!m.can&&isToday?"সময় শেষ":`নিন (৳${data.settings.mealPrice})`)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MemberBalance() {
  const { data, currentUser } = useApp();
  const myTx = (data.transactions||[]).filter(t=>t.memberId===currentUser.id);
  const member = (data.members||[]).find(m=>m.id===currentUser.id);
  const totalDeposit = myTx.filter(t=>t.type==="deposit"&&t.status==="approved").reduce((s,t)=>s+t.amount,0);
  const totalSpent = myTx.filter(t=>t.amount<0).reduce((s,t)=>s+Math.abs(t.amount),0);

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:"1.25rem" }}>
        {[
          ["বর্তমান ব্যালেন্স",`৳${member?.balance?.toLocaleString()}`,member?.balance<500?"#dc2626":"#059669"],
          ["মোট জমা",`৳${totalDeposit.toLocaleString()}`,"#4f6ef7"],
          ["মোট খরচ",`৳${totalSpent.toLocaleString()}`,"#f59e0b"],
        ].map(([l,v,c])=>(
          <div key={l} style={{ background:"#fff", borderRadius:10, padding:"1rem", border:`1px solid ${C.border}`, borderTop:`3px solid ${c}` }}>
            <p style={{ margin:0, fontSize:20, fontWeight:700, color:c }}>{v}</p>
            <p style={{ margin:"3px 0 0", fontSize:11, color:C.sub }}>{l}</p>
          </div>
        ))}
      </div>
      <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <div style={{ padding:"1rem", borderBottom:`1px solid ${C.border}`, background:C.bg }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:600, color:C.text }}>লেনদেনের ইতিহাস</h3>
        </div>
        {myTx.length===0&&<p style={{ textAlign:"center", padding:"2rem", color:C.sub }}>কোনো লেনদেন নেই</p>}
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["বিবরণ","তারিখ","Method","পরিমাণ"].map(h=><th key={h} style={{ padding:"9px 14px", textAlign:"left", color:C.sub, fontWeight:500, borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {[...myTx].reverse().map(t=>(
              <tr key={t.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"10px 14px", color:C.text }}>{t.note}</td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{t.date}</td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{t.method||"-"}</td>
                <td style={{ padding:"10px 14px", fontWeight:600, color:t.amount>0?"#059669":"#dc2626" }}>
                  {t.amount>0?"+":""}৳{Math.abs(t.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PaymentRequest() {
  const { data, updateData, currentUser } = useApp();
  const [method, setMethod] = useState("bkash");
  const [amount, setAmount] = useState("");
  const [txId, setTxId] = useState("");
  const [msg, setMsg] = useState("");

  function submit(e) {
    e.preventDefault();
    if(!amount||!txId) return;
    const tx = {id:Date.now(),memberId:currentUser.id,type:"deposit",amount:parseInt(amount),note:`${method==="bkash"?"bKash":"Nagad"} payment request`,txId,status:"pending",method:method==="bkash"?"bKash":"Nagad",date:new Date().toISOString().split("T")[0]};
    updateData({...data,transactions:[...(data.transactions||[]),tx]});
    setMsg("✓ Request submit হয়েছে! Admin approve করলে balance add হবে।");
    setAmount(""); setTxId("");
    setTimeout(()=>setMsg(""),4000);
  }

  const myPayments = (data.transactions||[]).filter(t=>t.memberId===currentUser.id&&t.type==="deposit");

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ background:"#fff", borderRadius:12, padding:"1.25rem", marginBottom:"1rem", border:`1px solid ${C.border}` }}>
        <h3 style={{ margin:"0 0 12px", fontSize:14, fontWeight:600, color:C.text }}>টাকা পাঠানোর নম্বর</h3>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {[["bKash",data.settings?.bkashNumber,"#e91e8c"],["Nagad",data.settings?.nagadNumber,"#f7941d"]].map(([name,num,color])=>(
            <div key={name} style={{ background:C.bg, borderRadius:10, padding:"1rem", border:`1px solid ${C.border}` }}>
              <p style={{ margin:"0 0 4px", fontSize:14, fontWeight:700, color }}>{name}</p>
              <p style={{ margin:0, fontSize:16, fontWeight:600, color:C.text }}>{num}</p>
            </div>
          ))}
        </div>
      </div>

      {msg&&<div style={{ background:"#f0fdf4", border:"1px solid #86efac", borderRadius:10, padding:"10px 14px", marginBottom:"1rem", fontSize:13, color:"#166534" }}>{msg}</div>}

      <form onSubmit={submit} style={{ background:"#fff", borderRadius:12, padding:"1.25rem", border:`1px solid ${C.border}`, marginBottom:"1rem" }}>
        <h3 style={{ margin:"0 0 1rem", fontSize:14, fontWeight:600, color:C.text }}>Payment Request</h3>
        <div style={{ display:"flex", gap:10, marginBottom:"1rem" }}>
          {[["bkash","bKash","#e91e8c"],["nagad","Nagad","#f7941d"]].map(([v,l,c])=>(
            <button key={v} type="button" onClick={()=>setMethod(v)} style={{
              flex:1, padding:"10px", borderRadius:8, cursor:"pointer", fontSize:14, fontWeight:600,
              border:`2px solid ${method===v?c:C.border}`,
              background: method===v?`${c}15`:"#fff",
              color: method===v?c:C.sub,
              fontFamily:"'Noto Sans Bengali', sans-serif"
            }}>{l}</button>
          ))}
        </div>
        <div style={{ marginBottom:"1rem" }}>
          <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:5 }}>পরিমাণ (৳)</label>
          <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="টাকার পরিমাণ" required style={inp} />
        </div>
        <div style={{ marginBottom:"1rem" }}>
          <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:5 }}>Transaction ID</label>
          <input value={txId} onChange={e=>setTxId(e.target.value)} placeholder="Transaction ID দিন" required style={inp} />
        </div>
        <button type="submit" style={{ width:"100%", padding:"12px", borderRadius:10, border:"none", background:C.accent, color:"#fff", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>Submit করুন</button>
      </form>

      <div style={{ background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, overflow:"hidden" }}>
        <div style={{ padding:"1rem", borderBottom:`1px solid ${C.border}`, background:C.bg }}>
          <h3 style={{ margin:0, fontSize:14, fontWeight:600, color:C.text }}>Payment History</h3>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
          <thead><tr style={{ background:C.bg }}>
            {["পরিমাণ","Method","TxID","তারিখ","Status"].map(h=><th key={h} style={{ padding:"9px 14px", textAlign:"left", color:C.sub, fontWeight:500, borderBottom:`1px solid ${C.border}` }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {[...myPayments].reverse().map(t=>(
              <tr key={t.id} style={{ borderBottom:`1px solid ${C.border}` }}>
                <td style={{ padding:"10px 14px", fontWeight:600, color:"#059669" }}>৳{t.amount}</td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{t.method}</td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{t.txId}</td>
                <td style={{ padding:"10px 14px", color:C.sub }}>{t.date}</td>
                <td style={{ padding:"10px 14px" }}>
                  <span style={{ fontSize:11, padding:"3px 8px", borderRadius:6, background: t.status==="pending"?"#fef3c7":t.status==="approved"?"#dcfce7":"#fee2e2", color: t.status==="pending"?"#92400e":t.status==="approved"?"#166534":"#dc2626" }}>
                    {t.status==="pending"?"Pending":t.status==="approved"?"Approved":"Rejected"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {myPayments.length===0&&<p style={{ textAlign:"center", padding:"1.5rem", color:C.sub }}>কোনো payment history নেই</p>}
      </div>
    </div>
  );
}

export function MemberNotice() {
  const { data } = useApp();
  const sorted = [...(data.notices||[])].sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0));
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      {sorted.map(n=>(
        <div key={n.id} style={{ background:"#fff", borderRadius:12, padding:"1rem", marginBottom:10, border:`1px solid ${C.border}`, borderLeft:`4px solid ${n.category==="জরুরি"?"#dc2626":C.accent}` }}>
          <div style={{ display:"flex", gap:6, marginBottom:6 }}>
            {n.pinned&&<span style={{ fontSize:10, background:"#fef3c7", color:"#92400e", padding:"2px 6px", borderRadius:4 }}>📌 পিন</span>}
            <span style={{ fontSize:10, background:n.category==="জরুরি"?"#fef2f2":"#eff6ff", color:n.category==="জরুরি"?"#dc2626":"#1d4ed8", padding:"2px 6px", borderRadius:4 }}>{n.category}</span>
          </div>
          <h3 style={{ margin:"0 0 6px", fontSize:15, color:C.text }}>{n.title}</h3>
          <p style={{ margin:"0 0 8px", fontSize:13, color:C.sub, lineHeight:1.6 }}>{n.body}</p>
          <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>{n.date} · {n.author}</p>
        </div>
      ))}
      {(data.notices||[]).length===0&&<p style={{ textAlign:"center", padding:"2rem", color:C.sub }}>কোনো নোটিশ নেই</p>}
    </div>
  );
}

export function GroupChat() {
  const { data, updateData, currentUser } = useApp();
  const [msg, setMsg] = useState("");
  const member = (data.members||[]).find(m=>m.id===currentUser.id);
  const messages = data.chatMessages||[];

  function send(e) {
    e.preventDefault();
    if(!msg.trim()) return;
    const nm = {id:Date.now(),memberId:currentUser.id,name:member?.name,text:msg.trim(),time:new Date().toLocaleTimeString("bn-BD",{hour:"2-digit",minute:"2-digit"})};
    updateData({...data,chatMessages:[...messages,nm]});
    setMsg("");
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif", display:"flex", flexDirection:"column", height:"calc(100vh - 180px)" }}>
      <div style={{ flex:1, background:"#fff", borderRadius:12, border:`1px solid ${C.border}`, padding:"1rem", overflowY:"auto", marginBottom:10 }}>
        {messages.length===0&&<p style={{ textAlign:"center", color:C.sub, fontSize:13, marginTop:60 }}>এখনো কোনো message নেই</p>}
        {messages.map(m=>{
          const isMe=m.memberId===currentUser.id;
          return (
            <div key={m.id} style={{ display:"flex", justifyContent:isMe?"flex-end":"flex-start", marginBottom:10 }}>
              <div style={{ maxWidth:"70%", background:isMe?C.accent:"#f3f4f6", borderRadius:isMe?"12px 12px 2px 12px":"12px 12px 12px 2px", padding:"8px 14px" }}>
                {!isMe&&<p style={{ margin:"0 0 2px", fontSize:11, color:C.sub }}>{m.name}</p>}
                <p style={{ margin:0, fontSize:13, color:isMe?"#fff":C.text }}>{m.text}</p>
                <p style={{ margin:"2px 0 0", fontSize:10, color:isMe?"rgba(255,255,255,0.6)":C.sub, textAlign:"right" }}>{m.time}</p>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={send} style={{ display:"flex", gap:8 }}>
        <input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Message লিখুন..." style={{ flex:1, ...inp }} />
        <button type="submit" style={{ padding:"10px 20px", borderRadius:10, border:"none", background:C.accent, color:"#fff", fontSize:14, cursor:"pointer" }}>↑</button>
      </form>
    </div>
  );
}

export function MemberComplaints() {
  const { data, updateData, currentUser } = useApp();
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [msg, setMsg] = useState("");
  const myComplaints = (data.complaints||[]).filter(c=>c.memberId===currentUser.id);

  function submit(e) {
    e.preventDefault();
    const c={id:Date.now(),memberId:currentUser.id,title,body,status:"pending",date:new Date().toISOString().split("T")[0],reply:""};
    updateData({...data,complaints:[...(data.complaints||[]),c]});
    setMsg("✓ অভিযোগ submit হয়েছে!");setTitle("");setBody("");
    setTimeout(()=>setMsg(""),2000);
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <form onSubmit={submit} style={{ background:"#fff", borderRadius:12, padding:"1.25rem", marginBottom:"1rem", border:`1px solid ${C.border}` }}>
        <h3 style={{ margin:"0 0 1rem", fontSize:14, fontWeight:600, color:C.text }}>অভিযোগ দিন</h3>
        {msg&&<div style={{ background:"#f0fdf4", border:"1px solid #86efac", borderRadius:8, padding:"8px 12px", marginBottom:10, fontSize:13, color:"#166534" }}>{msg}</div>}
        <div style={{ marginBottom:"0.875rem" }}>
          <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>সমস্যার শিরোনাম</label>
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="সমস্যার শিরোনাম" required style={inp} />
        </div>
        <div style={{ marginBottom:"0.875rem" }}>
          <label style={{ display:"block", color:C.sub, fontSize:12, marginBottom:4 }}>বিস্তারিত</label>
          <textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="বিস্তারিত লিখুন..." rows={3} required style={{ ...inp, resize:"vertical" }} />
        </div>
        <button type="submit" style={{ padding:"10px 24px", borderRadius:8, border:"none", background:"#f59e0b", color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>Submit করুন</button>
      </form>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {myComplaints.map(c=>(
          <div key={c.id} style={{ background:"#fff", borderRadius:10, padding:"1rem", border:`1px solid ${C.border}`, borderLeft:`4px solid ${c.status==="pending"?"#f59e0b":"#10b981"}` }}>
            <div style={{ display:"flex", justifyContent:"space-between" }}>
              <p style={{ margin:"0 0 4px", fontSize:14, color:C.text, fontWeight:500 }}>{c.title}</p>
              <span style={{ fontSize:11, padding:"2px 8px", borderRadius:6, background:c.status==="pending"?"#fef3c7":"#dcfce7", color:c.status==="pending"?"#92400e":"#166534" }}>
                {c.status==="pending"?"Pending":"Resolved"}
              </span>
            </div>
            <p style={{ margin:"0 0 4px", fontSize:12, color:C.sub }}>{c.body}</p>
            {c.reply&&<div style={{ marginTop:6, padding:"6px 10px", background:"#f0fdf4", borderRadius:6, fontSize:12, color:"#166534" }}>Admin reply: {c.reply}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function MemberMenu() {
  const { data } = useApp();
  const todayIdx = new Date().getDay();
  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
        {(data.weeklyMenu||[]).map((m,i)=>(
          <div key={i} style={{ background:"#fff", borderRadius:12, padding:"1rem", border:`1px solid ${i===todayIdx?"#86efac":C.border}`, borderTop:`3px solid ${i===todayIdx?"#10b981":C.accent}` }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
              <p style={{ margin:0, fontSize:14, fontWeight:600, color:i===todayIdx?"#059669":C.text }}>{m.day}</p>
              {i===todayIdx&&<span style={{ fontSize:10, background:"#dcfce7", color:"#166534", padding:"2px 8px", borderRadius:10 }}>আজ</span>}
            </div>
            <p style={{ margin:"0 0 4px", fontSize:13, color:C.sub }}>☀️ {m.lunch}</p>
            <p style={{ margin:0, fontSize:13, color:C.sub }}>🌙 {m.dinner}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
