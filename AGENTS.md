<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the project’s public URL and publishable key explicitly defined in vite.config.ts for browser builds; deployment environments may omit VITE_* values. Never define private credentials there.
- Google Maps rendering uses only the connector's public browser key; Places search uses authenticated server functions and server-only connector credentials because the managed browser key does not authorize Places.
