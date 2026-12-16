<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- All sample data lives in `src/lib/demo-data.ts`, generated from a fixed seed and a fixed reference time. Why: server and browser must render identical values, and demo data must stay in one place to swap for real sources later.
- Every panel, chart or table that shows sample data carries the `DemoTag` (default on `Panel` and `PageHeader`). Why: simulated events must never read as real security events.
- Severity colors come only from the `--sev-*` tokens via `SeverityBadge` / `SEVERITY_STYLES`. Why: one consistent severity scale on every screen.
- Table search, severity and status filters live in the URL via `tableSearchSchema` + `mergeSearch` + `filterRows` (`src/lib/table-filters.ts`), rendered with `FilterBar` and `DataTable`. Why: shareable filtered views and one filtering rule for all tables.
- `useSimulatedLoad` stands in for data requests; replace it with real queries per page when a backend is added. Why: keeps loading states exercised without a backend.
- No backend, auth or paid APIs in this stage, and the app is dark-only (`.dark` on `<html>`). Why: explicit constraints of the frontend foundation.
