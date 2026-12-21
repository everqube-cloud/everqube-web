PRAGMA foreign_keys = ON;
CREATE TABLE qa_pass_orders (
  order_id TEXT PRIMARY KEY NOT NULL,
  account TEXT NOT NULL CHECK(length(account)>0),
  plan TEXT NOT NULL CHECK(plan IN ('planner-in30-v1','planner-in90-v1','planner-us30-v1','planner-us90-v1')),
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','active','refunded','review','expired','cancelled')),
  payment TEXT UNIQUE,
  started INTEGER,
  CHECK(state!='active' OR (payment IS NOT NULL AND started IS NOT NULL))
) STRICT;
CREATE UNIQUE INDEX qa_pass_open ON qa_pass_orders(account) WHERE state IN ('pending','active','review');
CREATE TABLE qa_pass_exports (
  order_id TEXT NOT NULL REFERENCES qa_pass_orders(order_id),
  digest TEXT NOT NULL CHECK(length(digest)=64),
  PRIMARY KEY(order_id,digest)
) STRICT;
CREATE TABLE qa_pass_limits (bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, until_time INTEGER NOT NULL) STRICT;
