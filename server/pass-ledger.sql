-- Server-only schema for a future pass service. No client or payment endpoint writes here yet.
PRAGMA foreign_keys = ON;
CREATE TABLE planner_orders (
  order_id TEXT PRIMARY KEY NOT NULL,
  account TEXT NOT NULL CHECK(length(account)>0),
  plan TEXT NOT NULL CHECK(plan IN ('planner-in30-v1','planner-in90-v1')),
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','active','refunded','review','expired','cancelled')),
  payment TEXT UNIQUE,
  started INTEGER,
  CHECK(state!='active' OR (payment IS NOT NULL AND started IS NOT NULL))
) STRICT;
CREATE UNIQUE INDEX one_open_pass ON planner_orders(account) WHERE state IN ('pending','active','review');
CREATE TABLE planner_exports (
  order_id TEXT NOT NULL REFERENCES planner_orders(order_id),
  digest TEXT NOT NULL CHECK(length(digest)=64),
  PRIMARY KEY(order_id,digest)
) STRICT;
