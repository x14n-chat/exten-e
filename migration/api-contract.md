# Minera API v1
Base HTTPS: /api/minera/v1. All protected endpoints require Authorization: Bearer <short-lived user token>. Never trust userId, workspaceId, plan or score supplied by client. Resolve identity, workspace membership and active entitlement server-side each request. Return JSON {ok:true,data:...} or {ok:false,error:{code,message}}. 401 invalid session, 403 entitlement, 413 size, 429 quota, 503 unavailable. No local premium fallback.
 
| Method | Path | Contract |
|---|---|---|
| GET | /health | liveness only, no internals |
| POST | /auth/exchange | exchange existing Snipzap login via approved one-time code/PKCE; no password forwarding |
| GET | /me | user, workspace, entitlement, quotas |
| POST | /analyze | {ads:[normalized public ads],scope}; batch <= 200; returns {items:[{id,score,prices,niche,checkout,groupKey,tier,days}],analysisVersion} |
| POST | /model | {ad,product,mode}; returns {prompt}; validate entitlement, ignore client score |
| POST | /searches | {scope,ads,completionReason}; idempotency key; distinguish incomplete observations |
| GET | /history | workspace-scoped comparable observations |
| GET/POST | /projects | workspace-scoped collections |
| PATCH/DELETE | /projects/:id | ownership checks |
| GET/PUT | /profile | optional product, audience, price |
| POST | /funnels/drafts | draft only; explicit confirmation before publishing |
| POST | /auth/logout | revoke session |
 
Ad allowlist: id,pid,pagina,texto,titulo,cta,ctaTipo,fmt,link,ini,fim,ativo,vars,thumb,video. Never collect cookies, Meta session tokens or private account info. Cap strings, arrays, payload and request rate; don't fetch submitted URLs server-side without SSRF defenses. Prices are mentions, not verified offers. Longevity is not sales. Compare only equivalent country, query, status, media, collection target and completion.
