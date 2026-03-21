# TrustLens Cloudflare Proxy

This worker keeps the real `GROQ_API_KEY` on Cloudflare instead of in the public frontend.

## Required GitHub Secrets

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `GROQ_API_KEY`

## Deploy Flow

1. Add the three GitHub secrets above to the repository.
2. Push to `main` or run the `Deploy Cloudflare Proxy` workflow manually.
3. Copy the resulting `*.workers.dev` URL.
4. Open the TrustLens app and paste that URL into **Cloud Setup -> Secure proxy URL**.
5. Leave the browser-side Groq key blank for the public demo.

## Notes

- The worker accepts `POST` requests with `model`, `content`, and `heuristics`.
- CORS is restricted to `https://rohan5commit.github.io` by default via `ALLOWED_ORIGIN` in `wrangler.toml`.
- If you want a different Pages origin, update `ALLOWED_ORIGIN` before deploying.
