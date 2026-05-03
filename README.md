# Mazigle Frontend

Next.js frontend for Mazigle estimation UI.

## Local run

```bash
npm install
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000 npm run dev
```

## Railway variables

- `NEXT_PUBLIC_API_BASE_URL=https://<backend-domain>`

`NEXT_PUBLIC_API_BASE_URL` is embedded at build time, so redeploy the frontend after changing it.
