ALTER TABLE workspaces ADD COLUMN mode TEXT NOT NULL DEFAULT 'demo';
--> statement-breakpoint
ALTER TABLE sessions ADD COLUMN account_id TEXT;
--> statement-breakpoint
ALTER TABLE sessions ADD COLUMN department TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
CREATE TABLE accounts (
 id TEXT PRIMARY KEY, workspace_id TEXT NOT NULL REFERENCES workspaces(id),
 email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL,
 actor TEXT NOT NULL, department TEXT NOT NULL DEFAULT '', enabled INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE account_companies (
 account_id TEXT NOT NULL REFERENCES accounts(id), company_id TEXT NOT NULL REFERENCES companies(id),
 PRIMARY KEY(account_id,company_id)
);
--> statement-breakpoint
CREATE TABLE rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX sessions_expiry ON sessions(expires_at);
--> statement-breakpoint
CREATE INDEX workspace_mode ON workspaces(mode,created_at);
