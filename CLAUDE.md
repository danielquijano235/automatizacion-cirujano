# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

This repo automates email triage for a surgeon's practice ("Consultorio Cirujano"). It has three parts that form one pipeline:

1. **`n8n/workflow-clasificacion-correos.json`** — an n8n workflow (import into n8n, not run as code here). Flow: `Gmail Trigger` → `Extraer datos del correo` (decodes the full MIME body, not just the snippet) → `Buscar en Supabase` → `¿Ya existe?` (IF: dedup by `gmail_message_id`; existing → `Ya procesado, omitir` NoOp, new → classify) → `Clasificar correo (AI Agent)` (OpenAI Chat Model + Structured Output Parser) → `Preparar registro para Supabase` → `Guardar en Supabase` → `¿Es urgente?` (IF) → `Avisar urgencia (Telegram)`. It reads incoming Gmail messages, classifies them with an LLM into one of six fixed categories, inserts one row per email into Supabase, and sends a Telegram alert for urgent ones. The OpenAI and Supabase-insert nodes have `retryOnFail`, and the workflow's `errorWorkflow` setting points at `n8n/workflow-error-notificacion.json` (a small `Error Trigger` → Telegram workflow that alerts on failures). Credential IDs, the Telegram chat ID, and the error-workflow ID are `REPLACE_WITH_*` placeholders to fill in after import.
2. **`supabase/schema.sql`** — defines the `emails_clasificados` table the workflow writes to and the dashboard reads from. RLS is enabled: `anon` gets read-only SELECT, `service_role` (used by n8n) gets INSERT. Categories are enforced via a `check` constraint — the six values here, `dashboard/lib/types.ts`'s `Categoria` union, and the classifier's structured-output schema in the n8n workflow must all be kept in sync if categories ever change.
3. **`dashboard/`** — a Next.js app that reads `emails_clasificados` from Supabase (anon key, read-only) and displays/filters classified emails.

Data flows one way: Gmail → n8n → Supabase → dashboard. There is no write path from the dashboard.

## Dashboard (`dashboard/`)

Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + `@supabase/supabase-js`, TypeScript.

Commands (run from `dashboard/`):
```bash
npm run dev      # start dev server (http://localhost:3000)
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint
```
There is no test suite configured.

Env setup: copy `dashboard/.env.local.example` to `dashboard/.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`. If these are missing, `lib/supabase.ts` sets `isSupabaseConfigured = false` and `supabase = null`, and `app/page.tsx` renders a config-error message instead of the dashboard rather than throwing — preserve this fallback pattern if touching that code.

Architecture:
- `app/page.tsx` — server component; fetches all rows from `emails_clasificados` (ordered by `fecha_recibido` desc) and passes them to `Dashboard`. Handles both the missing-env-var case and the Supabase-error case with an inline `ConfigMessage`.
- `components/dashboard.tsx` — single client component (`"use client"`) holding all dashboard state and logic: search query, category filter, "urgent only" toggle, and the derived counts/filtering (all via `useMemo`). No separate state management library.
- `lib/types.ts` — `Categoria` union and `EmailClasificado` interface, mirroring the Supabase schema.
- `lib/categorias.ts` — the ordered list of categories (`CATEGORIAS`) and their Tailwind color styles (`CATEGORIA_STYLE`), keyed by `Categoria`. Adding/renaming a category means updating this, `lib/types.ts`, `supabase/schema.sql`'s check constraint, and the n8n classifier's output schema together.
- `lib/format.ts` — Spanish (`es` locale) relative/absolute date formatting helpers used throughout the dashboard.

UI text and copy in this app is in Spanish (matches the practice's locale) — keep new UI strings consistent with that.

Per `dashboard/AGENTS.md`: this project pins a Next.js version that may include breaking changes not reflected in training data — check `dashboard/node_modules/next/dist/docs/` for the relevant guide before writing Next.js code that relies on API/convention assumptions.

## Supabase (`supabase/`)

`schema.sql` is applied manually (e.g. via the Supabase SQL editor or CLI) — there's no migration tool wired up in this repo. When changing the schema, update this file and re-apply it manually; there's no automatic sync to the dashboard's TypeScript types, so update `dashboard/lib/types.ts` in tandem.

## n8n workflow (`n8n/`)

`workflow-clasificacion-correos.json` is exported/imported directly in the n8n UI — it isn't executed or tested from this repo. Changes to node logic (e.g. the classification prompt/schema, or the Supabase insert mapping) should be made by editing the JSON directly or re-exporting from n8n after editing there, and reviewed for how they affect the shared category list described above.
