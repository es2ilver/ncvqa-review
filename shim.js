(() => {
  const API = "__API_URL__", KEY = "hcv2_gh_uid", AK = "hcv2_gh_admin";
  let id = null; try { id = localStorage.getItem(KEY); } catch(e){}
  if (!id) { id = "b_" + Math.random().toString(36).slice(2) + Date.now().toString(36); try { localStorage.setItem(KEY, id); } catch(e){} }
  try { const a = new URLSearchParams(location.search).get("admin"); if (a) localStorage.setItem(AK, a); } catch(e){}
  let adm = ""; try { adm = localStorage.getItem(AK) || ""; } catch(e){}
  const j = async (r) => { if (!r.ok) throw new Error("HTTP " + r.status); const o = await r.json(); if (o.error) throw new Error(o.error); return o; };
  const G = q => fetch(API + "?" + new URLSearchParams(q), {cache: "no-store"}).then(j);
  const snap = (p, v) => ({id: p.split("/").pop(), exists: v !== null && v !== undefined, data: () => v});
  const db = {
    doc: p => ({
      get: async () => snap(p, (await G({op: "get", path: p})).data),
      set: async v => { await fetch(API, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify({path: p, data: v})}).then(j); }
    }),
    collection: c => ({ get: async () => ({docs: (await G({op: "col"})).docs.map(d => snap(d.path, d.data))}) })
  };
  const user = { id: async () => id, canEdit: async () => { try { return !!adm && (await G({op: "admin", t: adm})).ok; } catch(e){ return false; } } };
  window.claude = { use: async n => n === "db" ? db : n === "user" ? user : null };
})();
