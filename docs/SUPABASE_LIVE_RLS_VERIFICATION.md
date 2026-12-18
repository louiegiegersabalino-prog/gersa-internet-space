# GERSA live Supabase RLS verification

This is a read-only verification guide. It does not change tables, policies, rows, users, or storage objects.

## 1. Inventory the live RLS configuration

Open the Supabase project SQL Editor and run:

```sql
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced,
  count(p.policyname) as policy_count
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p
  on p.schemaname = n.nspname
 and p.tablename = c.relname
where n.nspname in ('public', 'storage')
  and c.relkind in ('r', 'p')
  and (n.nspname <> 'storage' or c.relname = 'objects')
group by n.nspname, c.relname, c.relrowsecurity, c.relforcerowsecurity
order by n.nspname, c.relname;
```

Every user-owned table should have `rls_enabled = true`. Review any table with RLS disabled or with no policies. A policy count alone does not prove the policy is correct.

## 2. Inspect policy definitions

```sql
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual as using_expression,
  with_check
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;
```

Check that user-owned records are scoped to `auth.uid()`, and that insert/update policies have appropriate `WITH CHECK` expressions. Storage policies should scope objects to the signed-in member's own storage path.

## 3. Optional cross-account read test

Use two existing test accounts, Account A and Account B. Do not use a real member's private content as test data. Get the two user UUIDs from Supabase Authentication, and create a harmless test conversation under Account A. Copy that conversation UUID.

Replace the three placeholders below with test values, then run the query as one transaction in SQL Editor:

```sql
begin;
set local role authenticated;
select set_config('request.jwt.claim.sub', '<ACCOUNT_B_USER_UUID>', true);

select count(*) as rows_visible_to_account_b
from public.ai_conversations
where id = '<ACCOUNT_A_CONVERSATION_UUID>';

rollback;
```

Expected result: `rows_visible_to_account_b = 0`. Repeat with other user-owned tables and known Account A record IDs where practical. This simulates the authenticated database role; it is not a substitute for testing the real application requests with two signed-in browser sessions.

## Important limitations

- These queries inspect the live database catalog and read access only.
- They do not test writes, storage upload/download/delete, RPC functions, service-role access, or every possible policy edge case.
- A passing catalog inventory does not prove that every application route enforces ownership.
- Do not paste service-role keys, passwords, access tokens, or private user data into chat.
- Save the SQL results privately. Share only the table names, RLS flags, policy counts, and any policy definitions needed for review; redact user IDs and private data.
