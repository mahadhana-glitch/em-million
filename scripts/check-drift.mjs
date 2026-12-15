// Is the live database what supabase/migrations says it should be?
//
//   npm run check:drift
//
// `supabase db diff` needs Docker to build a shadow database; this is the
// read-only equivalent. It reads the migrations in order and works out the
// expected public schema (functions with their exact bodies, tables and
// columns, constraints, indexes, triggers, row-level security, policies,
// grants, the realtime publication and the cron job), reads the live catalog
// through the Supabase CLI (logged in, read-only queries), and reports every
// difference. It also checks that the SQL recorded in the live migration
// history matches each file, so an edited migration can't hide.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';

const REF = 'gzdbwtskncjaqkivkild';
const CLI = process.env.SUPABASE_CLI || `${process.env.HOME}/.local/bin/supabase`;
const DIR = process.env.MIGRATIONS_DIR ? new URL(`file://${process.env.MIGRATIONS_DIR.replace(/\/?$/, '/')}`) : new URL('../supabase/migrations/', import.meta.url);
const ROLES = ['anon', 'authenticated'];

function query(sql) {
  const out = execFileSync(CLI, ['db', 'query', `--remote=${REF}`, '--read-only', sql], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });
  return JSON.parse(out).rows;
}

const problems = [];
const bad = (what, msg) => problems.push(`${what}: ${msg}`);
const ws = (s) => s.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').trim();
const squash = (s) => ws(s).replace(/\s*([(),;=<>+*/|:-])\s*/g, '$1').toLowerCase();

// ---------- the migrations ----------
const files = readdirSync(DIR).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();
const text = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(f, DIR), 'utf8')]));

// split into statements, keeping $$ bodies whole
function statements(sql) {
  const out = [];
  let cur = '';
  let inBody = false;
  for (const line of sql.split('\n')) {
    const l = line.replace(/--(?![^$]*\$\$).*$/, (m) => (inBody ? m : ''));
    cur += `${l}\n`;
    const marks = (l.match(/\$\$/g) || []).length;
    if (marks % 2) inBody = !inBody;
    if (!inBody && /;\s*$/.test(l)) { out.push(cur.trim()); cur = ''; }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

const exp = {
  functions: new Map(), // name -> { args, body, secdef, path, grants:Set }
  tables: new Map(), // name -> { cols: Map(name -> type), checks, fks, uniques, pk, rls, grants: { role: Set }, colGrants: { role: Set } }
  indexes: new Set(),
  triggers: new Set(),
  policies: new Map(), // schema.table|name -> { cmd, roles }
  publication: new Set(),
  cron: new Map(),
};
const ALL_TABLE = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'];
const fnName = (s) => s.replace(/^public\./, '').replace(/\s*\(.*$/s, '').trim();
const splitTop = (s) => {
  const out = []; let depth = 0; let cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
};
const roleList = (s) => s.split(',').map((r) => r.trim().toLowerCase()).filter(Boolean);
// function lists like "public.a(text), public.b(text, int)"
const fnList = (s) => splitTop(s).map((x) => fnName(x));

for (const f of files) {
  for (const st of statements(text[f])) {
    const s = ws(st).replace(/;\s*$/, "");
    let m;
    if ((m = s.match(/^create or replace function public\.(\w+)\s*\((.*?)\)\s*returns (.+?) language (\w+)(.*?) as \$\$/is))) {
      const body = st.slice(st.indexOf('$$') + 2, st.lastIndexOf('$$'));
      const prev = exp.functions.get(m[1]);
      exp.functions.set(m[1], {
        args: m[2], body, secdef: /security definer/i.test(m[5]), path: (m[5].match(/set search_path\s*=\s*('[^']*'|\S+)/i) || [])[1] || null,
        grants: prev ? prev.grants : new Set(['public', ...ROLES]), file: f,
      });
    } else if ((m = s.match(/^create table if not exists public\.(\w+)\s*\((.*)\)$/is))) {
      const t = { cols: new Map(), checks: 0, fks: 0, uniques: 0, pk: 0, rls: false, grants: {}, colGrants: {} };
      for (const r of ROLES) { t.grants[r] = new Set(ALL_TABLE); t.colGrants[r] = new Set(); }
      for (const part of splitTop(m[2])) {
        const p = part.trim();
        const lc = p.toLowerCase();
        if (/^(primary key|foreign key|unique|check|constraint)\b/.test(lc)) {
          if (lc.startsWith('primary key')) t.pk++;
          if (lc.startsWith('foreign key')) t.fks++;
          if (lc.startsWith('unique')) t.uniques++;
          if (lc.startsWith('check')) t.checks++;
          continue;
        }
        const [name, ...rest] = p.split(/\s+/);
        t.cols.set(name, rest.join(' ').toLowerCase());
        if (/\bprimary key\b/.test(lc)) t.pk++;
        if (/\breferences\b/.test(lc)) t.fks++;
        if (/\bunique\b/.test(lc)) t.uniques++;
        t.checks += (lc.match(/\bcheck\s*\(/g) || []).length;
      }
      exp.tables.set(m[1], t);
    } else if ((m = s.match(/^create (unique )?index if not exists (\w+) on public\.(\w+)/i))) {
      exp.indexes.add(m[2]);
    } else if ((m = s.match(/^alter table public\.(\w+) enable row level security/i))) {
      exp.tables.get(m[1]).rls = true;
    } else if ((m = s.match(/^create trigger (\w+) .* on public\.(\w+)/i))) {
      exp.triggers.add(`${m[2]}.${m[1]}`);
    } else if ((m = s.match(/^drop trigger if exists (\w+) on public\.(\w+)/i))) {
      exp.triggers.delete(`${m[2]}.${m[1]}`);
    } else if ((m = s.match(/^create policy "([^"]+)" on (\w+)\.(\w+)(?: as \w+)?(?: for (\w+))?(?: to ([\w, ]+?))?(?: using| with check|;|$)/i))) {
      exp.policies.set(`${m[2]}.${m[3]}|${m[1]}`, { cmd: (m[4] || 'all').toUpperCase(), roles: (m[5] ? roleList(m[5]) : ['public']).sort().join(',') });
    } else if ((m = s.match(/^drop policy if exists "([^"]+)" on (\w+)\.(\w+)/i))) {
      exp.policies.delete(`${m[2]}.${m[3]}|${m[1]}`);
    } else if ((m = s.match(/cron\.schedule\('([^']+)',\s*'([^']+)',\s*'((?:[^']|'')*)'\)/i))) {
      exp.cron.set(m[1], { schedule: m[2], command: m[3].replace(/''/g, "'") });
    } else if ((m = s.match(/^(grant|revoke) execute on function (.+?) (to|from) ([\w, ]+?);?$/i))) {
      for (const name of fnList(m[2])) {
        const fn = exp.functions.get(name);
        if (!fn) { bad('migrations', `${m[1]} on unknown function ${name} (${f})`); continue; }
        for (const r of roleList(m[4])) (m[1].toLowerCase() === 'grant' ? fn.grants.add(r) : fn.grants.delete(r));
      }
    } else if ((m = s.match(/^(grant|revoke) (.+?) on (public\.[\w., ]+?) (to|from) ([\w, ]+?);?$/i))) {
      const privs = m[2].replace(/^\w+/, (w) => w.toUpperCase());
      for (const tn of m[3].split(',').map((x) => x.trim().replace(/^public\./, ''))) {
        const t = exp.tables.get(tn);
        if (!t) { bad('migrations', `${m[1]} on unknown table ${tn} (${f})`); continue; }
        for (const r of roleList(m[5]).filter((x) => ROLES.includes(x))) {
          const col = privs.match(/^(\w+)\s*\((.+)\)$/);
          if (col) { for (const c of col[2].split(',')) t.colGrants[r].add(`${col[1]}:${c.trim()}`); continue; }
          const list = privs === 'ALL' ? ALL_TABLE : privs.split(',').map((x) => x.trim().toUpperCase());
          for (const p of list) (m[1].toLowerCase() === 'grant' ? t.grants[r].add(p) : t.grants[r].delete(p));
          if (m[1].toLowerCase() === 'revoke' && privs === 'ALL') t.colGrants[r].clear();
        }
      }
    }
  }
}

// tables added to the realtime publication (also inside do $$ ... $$ blocks)
for (const f of files) for (const m of text[f].matchAll(/alter publication supabase_realtime add table ([\w.,\s]+?);/gi)) {
  for (const t of m[1].split(',')) exp.publication.add(t.trim().replace(/^public\./, ''));
}

// ---------- 1. history vs files ----------
const history = query('select version, name, statements from supabase_migrations.schema_migrations order by version');
const flat = (s) => squash(s).replace(/;/g, '');
for (const h of history) {
  const f = files.find((x) => x.startsWith(`${h.version}_`));
  if (!f) { bad('history', `${h.version}_${h.name} is applied live but has no file`); continue; }
  if (flat((h.statements || []).join(';\n')) !== flat(text[f])) bad('history', `${f} was changed after it was applied (live history has different SQL)`);
}
for (const f of files) if (!history.some((h) => f.startsWith(`${h.version}_`))) bad('history', `${f} is not applied live`);

// ---------- 2. functions ----------
const liveFns = query(`select p.proname as name, pg_get_function_identity_arguments(p.oid) as args, p.prosrc as body, p.prosecdef as secdef,
  array_to_string(p.proconfig, ',') as config,
  has_function_privilege('anon', p.oid, 'execute') as anon, has_function_privilege('authenticated', p.oid, 'execute') as authenticated,
  exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') as public
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prokind = 'f'`);
const argTypes = (a) => splitTop(a).map((x) => x.trim().split(/\s+/).slice(-1)[0] === 'default' ? x : x).map((x) => x.replace(/\s+default\s+.*$/i, '').trim().split(/\s+/).pop().toLowerCase())
  .map((t) => ({ int: 'integer', int4: 'integer', bool: 'boolean', 'text[]': 'text[]' })[t] || t).join(',');
for (const lf of liveFns) {
  const e = exp.functions.get(lf.name);
  if (!e) { bad(`function ${lf.name}`, 'exists live but not in the migrations'); continue; }
  if (ws(lf.body) !== ws(e.body)) bad(`function ${lf.name}`, `live body differs from ${e.file}`);
  const liveArgs = lf.args.split(',').map((x) => x.trim().split(/\s+/).pop().toLowerCase()).filter(Boolean).join(',');
  if (liveArgs !== argTypes(e.args)) bad(`function ${lf.name}`, `arguments live (${liveArgs}) vs migrations (${argTypes(e.args)})`);
  if (lf.secdef !== e.secdef) bad(`function ${lf.name}`, `security definer live=${lf.secdef} vs migrations=${e.secdef}`);
  const livePath = (lf.config || '').match(/search_path=(.*)$/)?.[1] ?? null;
  const wantPath = e.path === null ? null : e.path.replace(/^'(.*)'$/, '$1') === '' ? '""' : e.path.replace(/^'(.*)'$/, '$1');
  if ((livePath || null) !== wantPath) bad(`function ${lf.name}`, `search_path live=${livePath} vs migrations=${wantPath}`);
  for (const r of ROLES) {
    const want = e.grants.has(r) || e.grants.has('public');
    if (lf[r] !== want) bad(`function ${lf.name}`, `${r} can execute: live=${lf[r]} vs migrations=${want}`);
  }
  if (lf.public !== e.grants.has('public')) bad(`function ${lf.name}`, `PUBLIC execute: live=${lf.public} vs migrations=${e.grants.has('public')}`);
}
for (const name of exp.functions.keys()) if (!liveFns.some((f) => f.name === name)) bad(`function ${name}`, 'in the migrations but missing live');

// ---------- 3. tables, columns, constraints, RLS, grants ----------
const liveTables = query(`select c.relname as name, c.relrowsecurity as rls from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'`);
const liveCols = query(`select table_name as t, column_name as c, data_type as type, is_nullable as nullable from information_schema.columns where table_schema = 'public'`);
const liveCons = query(`select conrelid::regclass::text as t, contype as k, count(*)::int as n from pg_constraint where connamespace = 'public'::regnamespace and conrelid <> 0 group by 1, 2`);
// (read the ACLs directly: information_schema hides grants from the read-only role)
const liveGrants = query(`select c.relname as t, x.grantee::regrole::text as r, x.privilege_type as p
  from pg_class c join pg_namespace n on n.oid = c.relnamespace, aclexplode(coalesce(c.relacl, acldefault('r', c.relowner))) x
  where n.nspname = 'public' and c.relkind = 'r' and x.grantee in ('anon'::regrole, 'authenticated'::regrole)`);
const liveColGrants = query(`select c.relname as t, a.attname as col, x.grantee::regrole::text as r, x.privilege_type as p
  from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace, aclexplode(a.attacl) x
  where n.nspname = 'public' and a.attacl is not null and x.grantee in ('anon'::regrole, 'authenticated'::regrole)`);
const typeOk = (decl, live) => {
  const d = decl.split(/\s+/)[0].replace(/,$/, '');
  const map = { text: 'text', int: 'integer', integer: 'integer', bigint: 'bigint', smallint: 'smallint', uuid: 'uuid', jsonb: 'jsonb', boolean: 'boolean', bool: 'boolean', timestamptz: 'timestamp with time zone', 'text[]': 'ARRAY', date: 'date' };
  return (map[d] || d) === live;
};
for (const lt of liveTables) {
  const e = exp.tables.get(lt.name);
  if (!e) { bad(`table ${lt.name}`, 'exists live but not in the migrations'); continue; }
  if (lt.rls !== e.rls) bad(`table ${lt.name}`, `row level security live=${lt.rls} vs migrations=${e.rls}`);
  const cols = liveCols.filter((c) => c.t === lt.name);
  for (const c of cols) {
    if (!e.cols.has(c.c)) bad(`table ${lt.name}`, `column ${c.c} exists live but not in the migrations`);
    else {
      if (!typeOk(e.cols.get(c.c), c.type)) bad(`table ${lt.name}`, `column ${c.c} type live=${c.type} vs migrations=${e.cols.get(c.c)}`);
      const notNull = /\bnot null\b|\bprimary key\b/.test(e.cols.get(c.c));
      if ((c.nullable === 'NO') !== notNull) bad(`table ${lt.name}`, `column ${c.c} not null live=${c.nullable === 'NO'} vs migrations=${notNull}`);
    }
  }
  for (const c of e.cols.keys()) if (!cols.some((x) => x.c === c)) bad(`table ${lt.name}`, `column ${c} in the migrations but missing live`);
  const n = (k) => liveCons.find((x) => x.t.replace(/^public\./, '') === lt.name && x.k === k)?.n || 0;
  for (const [k, want, label] of [['p', e.pk, 'primary keys'], ['f', e.fks, 'foreign keys'], ['u', e.uniques, 'unique constraints'], ['c', e.checks, 'check constraints']]) {
    if (n(k) !== want) bad(`table ${lt.name}`, `${label} live=${n(k)} vs migrations=${want}`);
  }
  for (const r of ROLES) {
    const live = new Set(liveGrants.filter((g) => g.t === lt.name && g.r === r).map((g) => g.p));
    const want = e.grants[r];
    const extra = [...live].filter((p) => !want.has(p) && p !== 'MAINTAIN');
    const missing = [...want].filter((p) => !live.has(p));
    if (extra.length || missing.length) bad(`table ${lt.name}`, `${r} table rights differ (live extra: ${extra.join(' ') || '-'}; missing: ${missing.join(' ') || '-'})`);
    const liveCol = new Set(liveColGrants.filter((g) => g.t === lt.name && g.r === r && !live.has(g.p)).map((g) => `${g.p}:${g.col}`));
    const wantCol = e.colGrants[r];
    const cx = [...liveCol].filter((p) => !wantCol.has(p));
    const cm = [...wantCol].filter((p) => !liveCol.has(p));
    if (cx.length || cm.length) bad(`table ${lt.name}`, `${r} column rights differ (live extra: ${cx.join(' ') || '-'}; missing: ${cm.join(' ') || '-'})`);
  }
}
for (const t of exp.tables.keys()) if (!liveTables.some((x) => x.name === t)) bad(`table ${t}`, 'in the migrations but missing live');

// ---------- 4. indexes, triggers ----------
const liveIdx = query(`select i.relname as name, exists (select 1 from pg_constraint k where k.conindid = i.oid) as constraint_index
  from pg_index x join pg_class i on i.oid = x.indexrelid join pg_namespace n on n.oid = i.relnamespace where n.nspname = 'public'`);
for (const i of liveIdx) if (!i.constraint_index && !exp.indexes.has(i.name)) bad(`index ${i.name}`, 'exists live but not in the migrations');
for (const name of exp.indexes) if (!liveIdx.some((i) => i.name === name)) bad(`index ${name}`, 'in the migrations but missing live');
const liveTrig = query(`select c.relname as t, g.tgname as name from pg_trigger g join pg_class c on c.oid = g.tgrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and not g.tgisinternal`);
for (const t of liveTrig) if (!exp.triggers.has(`${t.t}.${t.name}`)) bad(`trigger ${t.t}.${t.name}`, 'exists live but not in the migrations');
for (const t of exp.triggers) if (!liveTrig.some((x) => `${x.t}.${x.name}` === t)) bad(`trigger ${t}`, 'in the migrations but missing live');

// ---------- 5. policies (public tables and realtime.messages) ----------
const livePol = query(`select schemaname as s, tablename as t, policyname as name, cmd, array_to_string(roles, ',') as roles from pg_policies where schemaname = 'public' or (schemaname = 'realtime' and tablename = 'messages')`);
for (const p of livePol) {
  const key = `${p.s}.${p.t}|${p.name}`;
  const e = exp.policies.get(key);
  if (!e) { bad(`policy "${p.name}"`, `exists live on ${p.s}.${p.t} but not in the migrations`); continue; }
  const roles = p.roles.split(',').sort().join(',');
  if (p.cmd !== e.cmd || roles !== e.roles) bad(`policy "${p.name}"`, `live ${p.cmd} to ${roles} vs migrations ${e.cmd} to ${e.roles}`);
}
for (const key of exp.policies.keys()) if (!livePol.some((p) => `${p.s}.${p.t}|${p.name}` === key)) bad(`policy ${key}`, 'in the migrations but missing live');

// ---------- 6. realtime publication, cron ----------
const livePub = query(`select tablename as t from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public'`);
for (const p of livePub) if (!exp.publication.has(p.t)) bad('realtime', `${p.t} is published live but not in the migrations`);
for (const t of exp.publication) if (!livePub.some((p) => p.t === t)) bad('realtime', `${t} should be published but isn't`);
const liveCron = query('select jobname as name, schedule, command, active from cron.job');
for (const j of liveCron) {
  const e = exp.cron.get(j.name);
  if (!e) bad(`cron ${j.name}`, 'exists live but not in the migrations');
  else if (e.schedule !== j.schedule || ws(e.command) !== ws(j.command) || !j.active) bad(`cron ${j.name}`, `live "${j.schedule}" ${j.command} (active=${j.active}) vs migrations "${e.schedule}" ${e.command}`);
}
for (const name of exp.cron.keys()) if (!liveCron.some((j) => j.name === name)) bad(`cron ${name}`, 'in the migrations but missing live');

const counts = `${history.length} migrations, ${liveFns.length} functions, ${liveTables.length} tables, ${liveIdx.length} indexes, ${liveTrig.length} triggers, ${livePol.length} policies, ${livePub.length} published tables, ${liveCron.length} cron job(s)`;
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\nDRIFT: ${problems.length} difference(s). Checked ${counts}.`);
  process.exit(1);
}
console.log(`No drift: the live database matches supabase/migrations (${counts}).`);
