CREATE TABLE workspaces (id TEXT PRIMARY KEY, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE companies (id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), name TEXT NOT NULL, segment TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX companies_workspace ON companies(workspace_id);
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), company_id TEXT NOT NULL REFERENCES companies(id), role TEXT NOT NULL, actor TEXT NOT NULL, expires_at INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX sessions_actor ON sessions(workspace_id,company_id,actor);
--> statement-breakpoint
CREATE TABLE records (id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id), company_id TEXT NOT NULL REFERENCES companies(id), kind TEXT NOT NULL, data TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL, unique_key TEXT, UNIQUE(workspace_id,company_id,unique_key));
--> statement-breakpoint
CREATE INDEX records_scope ON records(workspace_id,company_id,kind,updated_at);
--> statement-breakpoint
CREATE TABLE audit (id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL, company_id TEXT NOT NULL, actor TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX audit_scope ON audit(workspace_id,company_id,created_at);
