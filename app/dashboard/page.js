"use client";
import { useEffect, useMemo, useState } from "react";

async function postJSON(path, body) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text }; }
  if (!res.ok) throw new Error(json?.error || json?.detail || text || `HTTP ${res.status}`);
  return json;
}

export default function Dashboard(){
  const [subs, setSubs] = useState([]);
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const json = await postJSON("/api/ocs/list-subscribers", { accountId: 3771 });
      setRaw(json);
      setSubs(json?.listSubscriber?.subscriberList || []);
    } catch (e) {
      setError(String(e));
    } finally { setLoading(false); }
  };

  useEffect(()=> { load(); }, []);

  return (
    <div>
      <h1>OCS Dashboard</h1>
      <button onClick={load} disabled={loading} style={{ padding:'8px 14px', borderRadius:8 }}>
        {loading ? "Loading…" : "Refresh"}
      </button>

      {error && <div style={{ marginTop:12, color:'#ffb3b3' }}>API error: {error}</div>}

      <div style={{ marginTop:16, background:'#151a2e', padding:12, borderRadius:12, color:'#cfd8ff' }}>
        <div style={{ fontWeight:700, marginBottom:8 }}>Raw response</div>
        <pre style={{ margin:0, whiteSpace:'pre-wrap' }}>{JSON.stringify(raw ?? {}, null, 2)}</pre>
      </div>

      <table style={{ marginTop:20, width:'100%', borderCollapse:'collapse' }}>
        <thead>
          <tr>
            <th style={{ textAlign:'left', borderBottom:'1px solid #2a3356', padding:8 }}>Subscriber ID</th>
            <th style={{ textAlign:'left', borderBottom:'1px solid #2a3356', padding:8 }}>ICCID</th>
            <th style={{ textAlign:'left', borderBottom:'1px solid #2a3356', padding:8 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {subs.map((s, i) => (
            <tr key={i}>
              <td style={{ padding:8 }}>{s?.subscriberId ?? ""}</td>
              <td style={{ padding:8 }}>{(s?.imsiList && s.imsiList[0]?.iccid) || ""}</td>
              <td style={{ padding:8 }}>{s?.status ?? ""}</td>
            </tr>
          ))}
          {subs.length === 0 && <tr><td colSpan="3" style={{ padding:8, opacity:0.8 }}>No data.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}