# Private server handoff
IMPORTANT: this repository is PUBLIC. Do not commit server implementation, production host credentials, tokens or .env here. Existing snip.js logic is already public; moving it cannot make old versions secret. Copy its existing rules into a NEW PRIVATE repository or existing private Snipzap backend, then improve proprietary rules there.
 
Proposed standalone adapter: Node HTTP service behind existing HTTPS reverse proxy, or implement native routes in the existing Snipzap stack after inspecting it. Prefer reuse of existing identity, entitlement, database and tenancy rather than introducing a second billing system. Bind internal port to 127.0.0.1; no public database or service port. Use non-root process, resource limits, structured redacted logs, backups and health checks. If Docker is already used, use existing compose network and proxy rather than starting another proxy.
 
Deployment sequence:
1. Create private backend repo; copy current snip.js from this branch to private service as initial regression baseline. Do not deploy the extension repository as a web root.
2. Implement authorization middleware and all endpoints in api-contract.md. Add migrations for searches, observations, projects and quotas with workspace scope. Review existing payment webhooks; never accept entitlement changes from extension.
3. Configure secrets via VPS secret store or chmod 600 environment file. Set upstream identity issuer/audience, database connection, entitlement provider, rate limits and allowed origin policy. No hardcoded shared secret in extension.
4. Deploy staging, HTTPS, health and integration tests. Verify 401, 403, cross-tenant denial, expired/revoked tokens and quota.
5. Wire client to staged endpoint. Remove snip.js and all premium local rules from distributable package only after full UI migration. Never use local fallback. Keep legacy version separate.
6. Release signed store package after tests. Chrome MV3 requires code bundled locally; API returns data, not executable JS. Rollback only to prior secured build, not insecure legacy.
 
No claim of full protection: a clone may reproduce public features independently; service authorization protects paid service access. Existing public code/history cannot be recalled.
