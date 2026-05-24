import { useState } from "react";
import { useApp } from "../../App";

const C = { accent:"#4f6ef7", border:"#e5e7eb", bg:"#f9fafb", text:"#1f2937", sub:"#6b7280" };

export default function PaymentManager() {
  const { data, updateData } = useApp();
  const [filter, setFilter] = useState("pending");

  const transactions = (data.transactions||[]).filter(t=>t.type==="deposit"&&(filter==="all"||t.status===filter));
  const pendingCount = (data.transactions||[]).filter(t=>t.type==="deposit"&&t.status==="pending").length;

  function approve(txId) {
    const tx=(data.transactions||[]).find(t=>t.id===txId);
    if(!tx) return;
    const updTx=data.transactions.map(t=>t.id===txId?{...t,status:"approved"}:t);
    const updM=data.members.map(m=>{
      if(m.id!==tx.memberId) return m;
      const nb=m.balance+tx.amount;
      return {...m, balance:nb, mealActive:nb>=data.settings.depositRequired||m.mealActive};
    });
    updateData({...data, transactions:updTx, members:updM});
  }

  function reject(txId) {
    updateData({...data, transactions:data.transactions.map(t=>t.id===txId?{...t,status:"rejected"}:t)});
  }

  return (
    <div style={{ fontFamily:"'Noto Sans Bengali', sans-serif" }}>
      <div style={{ display:"flex", gap:8, marginBottom:"1rem", flexWrap:"wrap" }}>
        {[["pending",`Pending (${pendingCount})`],["approved","Approved"],["rejected","Rejected"],["all","সব"]].map(([v,l])=>(
          <button key={v} onClick={()=>setFilter(v)} style={{
            padding:"7px 16px", borderRadius:8, cursor:"pointer", fontSize:13,
            border:`1px solid ${filter===v?C.accent:C.border}`,
            background: filter===v?"#eff6ff":"#fff",
            color: filter===v?C.accent:C.sub,
            fontWeight: filter===v?600:400,
            fontFamily:"'Noto Sans Bengali', sans-serif"
          }}>{l}</button>
        ))}
      </div>

      {transactions.length===0&&<div style={{ background:"#fff", borderRadius:12, padding:"3rem", textAlign:"center", border:`1px solid ${C.border}` }}><p style={{ color:C.sub }}>কোনো পেমেন্ট request নেই</p></div>}

      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {transactions.map(tx=>{
          const member=(data.members||[]).find(m=>m.id===tx.memberId);
          return (
            <div key={tx.id} style={{ background:"#fff", borderRadius:12, padding:"1rem 1.25rem", border:`1px solid ${C.border}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                <div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                    <div style={{ width:36,height:36,borderRadius:8,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:700,fontSize:14 }}>{member?.name?.[0]}</div>
                    <div>
                      <p style={{ margin:0, fontSize:14, fontWeight:600, color:C.text }}>{member?.name}</p>
                      <p style={{ margin:0, fontSize:11, color:C.sub }}>{tx.date} · {tx.method} · TxID: {tx.txId}</p>
                    </div>
                  </div>
                  <p style={{ margin:"4px 0 0 46px", fontSize:13, color:C.sub }}>{tx.note}</p>
                </div>
                <div style={{ textAlign:"right" }}>
                  <p style={{ margin:"0 0 6px", fontSize:22, fontWeight:700, color:"#10b981" }}>৳{tx.amount?.toLocaleString()}</p>
                  <span style={{ fontSize:11, padding:"3px 8px", borderRadius:6, background: tx.status==="pending"?"#fef3c7":tx.status==="approved"?"#dcfce7":"#fee2e2", color: tx.status==="pending"?"#92400e":tx.status==="approved"?"#166534":"#dc2626" }}>
                    {tx.status==="pending"?"Pending":tx.status==="approved"?"Approved":"Rejected"}
                  </span>
                </div>
              </div>
              {tx.status==="pending"&&(
                <div style={{ display:"flex", gap:8, marginTop:"0.875rem", paddingTop:"0.875rem", borderTop:`1px solid ${C.border}` }}>
                  <button onClick={()=>approve(tx.id)} style={{ flex:1, padding:"8px", borderRadius:8, border:"none", background:"#10b981", color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>✓ Approve</button>
                  <button onClick={()=>reject(tx.id)} style={{ flex:1, padding:"8px", borderRadius:8, border:`1px solid #fecaca`, background:"transparent", color:"#dc2626", fontSize:13, cursor:"pointer", fontFamily:"'Noto Sans Bengali', sans-serif" }}>✗ Reject</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
