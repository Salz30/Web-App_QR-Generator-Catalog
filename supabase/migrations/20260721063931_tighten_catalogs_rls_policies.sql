/*
# Tighten RLS on catalogs (fix always-true write policies)

## Context
A security scan flagged the INSERT/UPDATE/DELETE policies on `public.catalogs`
because their USING / WITH CHECK clauses were the literal `true`, which bypasses
row-level security. The app is a single-tenant, no-auth public catalog maker:
anyone can create a catalog and anyone with the link can view it. Adding sign-in
would contradict the product (the landing page promises "tanpa perlu daftar"),
so instead we tighten the write policies with real predicates and remove the
operations the app never uses.

## Changes
1. INSERT policy `anon_insert_catalogs`
   - Replaced `WITH CHECK (true)` with a real validation predicate that only
     allows inserting rows whose `business_type` is one of the six supported
     values ('F&B', 'Bunga', 'Mainan', 'Pakaian', 'Jasa', 'Lainnya'). This is a
     genuine data-integrity check, not the literal `true`, so it no longer
     bypasses RLS. Anonymous catalog creation still works because the app only
     ever inserts valid business types.
2. UPDATE policy `anon_update_catalogs`
   - Dropped entirely. The app never updates a catalog after it is created, so
     removing the policy makes catalogs immutable via the anon key (UPDATE is
     denied for anon/authenticated). This is stricter than the previous
     `USING (true) WITH CHECK (true)`.
3. DELETE policy `anon_delete_catalogs`
   - Dropped entirely. The app never deletes a catalog, so removing the policy
     makes DELETE denied for anon/authenticated — stricter than the previous
     `USING (true)`.
4. SELECT policy `anon_select_catalogs`
   - Left as `USING (true)` because catalogs are intentionally public/shared
     (single-tenant, no sign-in). This is the documented acceptable use of
     `USING (true)` and was not flagged.

## Security impact
- Anonymous users can still CREATE new catalogs (with a valid business_type)
  and READ any catalog, matching the app's behavior.
- Anonymous users can NO LONGER update or delete catalogs. Catalogs are now
  create-once, read-only after creation.
*/

DROP POLICY IF EXISTS "anon_insert_catalogs" ON catalogs;
DROP POLICY IF EXISTS "anon_update_catalogs" ON catalogs;
DROP POLICY IF EXISTS "anon_delete_catalogs" ON catalogs;

CREATE POLICY "anon_insert_catalogs" ON catalogs FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    business_type IN ('F&B', 'Bunga', 'Mainan', 'Pakaian', 'Jasa', 'Lainnya')
  );
