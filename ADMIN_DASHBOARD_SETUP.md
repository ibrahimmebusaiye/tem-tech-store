# TEM-TECH Admin Dashboard - Phase 1

This patch adds the first administration foundation to the existing Next.js App Router frontend.

## Included

- Separate admin shell at `/admin` without the public website header/footer.
- Admin login at `/admin/login` connected to `POST /api/v1/auth/login`.
- Session verification through `GET /api/v1/auth/me`.
- SUPER_ADMIN-only access for this first overview release.
- Logout through `POST /api/v1/auth/logout`.
- Live overview through `GET /api/v1/super-admin/dashboard/overview`.
- Responsive TEM-TECH red, black and white navigation and dashboard layout.
- Clearly marked module placeholders for the next build stages.

## Apply the patch

Copy the files and folders in this patch into the root of your existing `tem-tech-store` folder, preserving the folder structure. Allow replacement of `app/layout.tsx`.

Do not copy `.env.example` over an existing `.env` file. Create or update `.env.local` instead:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Restart the Next.js development server after setting the environment variable.

## Run

```cmd
npm run dev
```

Open `http://localhost:3000/admin/login` and sign in with the SUPER_ADMIN email and password. The frontend stores the short-lived bearer token in `sessionStorage` for this initial integration because the current backend login returns a bearer token rather than setting an HttpOnly cookie. This is a transitional implementation; production hardening should move authentication to secure HttpOnly cookies and implement SUPER_ADMIN MFA.

## Backend requirements

The backend must be running at the configured API base URL and allow CORS requests from the frontend origin (normally `http://localhost:3000`). The following endpoints are used:

- `POST /auth/login`
- `GET /auth/me`
- `POST /auth/logout`
- `GET /super-admin/dashboard/overview`

The login response must include `access_token`, `token_type`, and `roles`.
