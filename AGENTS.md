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

- Public content lives in Lovable Cloud tables and is read through `src/lib/content.functions.ts` (public key, RLS-limited) and the query options in `src/lib/content.queries.ts`; pages never query the database directly. Why: SSR-safe, one cache.
- Site-wide settings (name, phones, hero media) come from `siteQuery`, loaded in the root route; never hard-code them in components. Why: staff edit them in the dashboard.
- The staff dashboard is config-driven: add an editable content type by adding an entry to `src/lib/admin-resources.ts`, not a new screen. Why: one generic editor.
- Dashboard writes go through the signed-in browser client so RLS decides access; roles live in `user_roles` and are granted from `staff_invites` by `claimStaffAccess`. Why: authorization stays in the database.
- Appointment requests are inserted only by the `submitAppointmentRequest` server function; no anon table access, no patient details in logs or emails. Why: patient privacy.
- Staff uploads go to the private `media` bucket via a signed upload slot and are served through `/api/public/media/*`. Why: public buckets are blocked.
- Scroll animation uses GSAP through `useScrollMotion` (`src/lib/motion.ts`) and the helpers in `src/components/motion.tsx`; animate `opacity`, never `autoAlpha`/visibility, and never run for reduced-motion visitors. Why: content must stay in the accessibility tree.
- Public-site colours come from tokens in `src/styles.css` (navy, teal, surface); use `cta()` for button-style links. Why: one visual system.
