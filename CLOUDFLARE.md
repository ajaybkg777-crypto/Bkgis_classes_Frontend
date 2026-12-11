# Cloudflare Pages frontend

Connect Bkgis_classes_Frontend in Workers & Pages → Pages → Import Git repository.
Production branch: main. Framework: Vite. Root: repository root. Build: npm run build. Output: dist. Node version: 24 (NODE_VERSION=24).

Use Git integration so the advanced-mode dist/_worker.js is deployed with the assets. Do not upload only static files through a dashboard drag-and-drop workflow that omits Functions.

The checked-in public/_worker.js proxies only /api and /media to the fixed Hostinger backend. Production API requests remain same-origin; no VITE API variable or backend secrets are needed. public/_routes.json limits Function invocation to API/media paths. Static pages use Pages SPA fallback; do not add a top-level 404.html. public/_headers supplies browser security and cache policies. Dynamic responses are explicitly no-store in the worker.

Before using a pages.dev preview, add its exact HTTPS origin to Hostinger CLIENT_ORIGINS. Do not wildcard all pages.dev origins. Production bkgclasses.in is already allowed. Admin remains on Vercel.

Test the pages.dev deployment before changing domain DNS: homepage and direct /talent-search/login refresh; /api/v1/ready JSON; registration, checkout and private student access; no-store responses; CSP/Razorpay; email and password change. Configure bkgclasses.in through Pages Custom domains, then follow the dashboard DNS instructions. Keep Vercel until checks pass. Razorpay webhooks continue directly to Hostinger.

Functions have separate request limits; API routes must fail closed rather than falling back to static content if the Functions quota is exhausted. Select that behavior in the dashboard. Review current limits for your plan.

References: https://developers.cloudflare.com/pages/functions/advanced-mode/ and https://developers.cloudflare.com/pages/functions/routing/
