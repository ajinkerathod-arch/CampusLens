CREATE TABLE IF NOT EXISTS users (
 user_id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', branch TEXT NOT NULL DEFAULT '',
 year INTEGER, interests TEXT NOT NULL DEFAULT '[]', skills TEXT NOT NULL DEFAULT '',
 college TEXT NOT NULL DEFAULT 'JNTU Hyderabad', onboarding_completed INTEGER NOT NULL DEFAULT 0,
 notification_new INTEGER NOT NULL DEFAULT 1, notification_deadline INTEGER NOT NULL DEFAULT 1,
 notification_digest INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, last_active TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS opportunities (
 opp_id TEXT PRIMARY KEY, title TEXT NOT NULL, type TEXT NOT NULL, company TEXT NOT NULL,
 description TEXT NOT NULL, eligibility TEXT NOT NULL, deadline TEXT NOT NULL, stipend TEXT NOT NULL,
 branches TEXT NOT NULL, years TEXT NOT NULL, tags TEXT NOT NULL, location TEXT NOT NULL, duration TEXT NOT NULL,
 apply_url TEXT NOT NULL, source_url TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT 0,
 is_demo INTEGER NOT NULL DEFAULT 0, archived INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS saved_opportunities (
 user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE, opp_id TEXT NOT NULL REFERENCES opportunities(opp_id) ON DELETE CASCADE,
 saved_at TEXT NOT NULL, reminder INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(user_id,opp_id)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS events (
 event_id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE, name TEXT NOT NULL,
 opp_id TEXT, created_at TEXT NOT NULL, metadata TEXT NOT NULL DEFAULT '{}'
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS notifications (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE, opp_id TEXT NOT NULL REFERENCES opportunities(opp_id) ON DELETE CASCADE,
 kind TEXT NOT NULL, title TEXT NOT NULL, created_at TEXT NOT NULL, read_at TEXT, UNIQUE(user_id,opp_id,kind)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_opp_deadline ON opportunities(deadline);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_event_user_time ON events(user_id,created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id,created_at);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS idx_event_name_time ON events(name,created_at);
