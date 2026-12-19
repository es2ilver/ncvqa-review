(() => {
  const KEY = "hcv2_gh_uid", AK = "hcv2_gh_admin";
  let id = null; try { id = localStorage.getItem(KEY); } catch(e){}
  if (!id) { id = "b_" + Math.random().toString(36).slice(2) + Date.now().toString(36); try { localStorage.setItem(KEY, id); } catch(e){} }
  try { const a = new URLSearchParams(location.search).get("admin"); if (a) localStorage.setItem(AK, a); } catch(e){}
  let adm = ""; try { adm = localStorage.getItem(AK) || ""; } catch(e){}
  let base = null;
  const B = async () => base || (base = (await (await fetch("api.json", {cache: "no-store"})).json()).api.replace(/\/$/, ""));
  const j = async (r) => { if (!r.ok) throw new Error("HTTP " + r.status); const o = await r.json(); if (o.error) throw new Error(o.error); return o; };
  const GS = u => /script\.google\.com/.test(u);
  const G = async (path, q) => { const b = await B(); if (GS(b)) { q = Object.assign({op: {"/api/doc": "get", "/api/col": "col", "/api/admin": "admin"}[path]}, q); delete q.c; }  // Apps Script는 파라미터 c 를 400으로 거부
    return j(await fetch(GS(b) ? b + "?" + new URLSearchParams(q) : b + path + "?" + new URLSearchParams(q), {cache: "no-store"})); };
  const snap = (p, v) => ({id: p.split("/").pop(), exists: v !== null && v !== undefined, data: () => v});
  const db = {
    doc: p => ({
      get: async () => snap(p, (await G("/api/doc", {path: p})).data),
      set: async v => { const b = await B(), h = {"Content-Type": "text/plain;charset=utf-8"};
        await j(await (GS(b) ? fetch(b, {method: "POST", headers: h, body: JSON.stringify({path: p, data: v})})
                             : fetch(b + "/api/doc?" + new URLSearchParams({path: p}), {method: "POST", headers: h, body: JSON.stringify(v)}))); }
    }),
    collection: c => ({ get: async () => ({docs: (await G("/api/col", {c})).docs.map(d => snap(d.path, d.data))}) })
  };
  const user = { id: async () => id, canEdit: async () => { try { return !!adm && (await G("/api/admin", {t: adm})).ok; } catch(e){ return false; } } };
  window.claude = { use: async n => n === "db" ? db : n === "user" ? user : null };
})();
