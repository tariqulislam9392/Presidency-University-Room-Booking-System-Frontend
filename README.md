# Presidency University Room Booking System

A responsive React single-page application for booking and administering university rooms. Users can discover room availability and submit booking requests; administrators can manage rooms, images, and booking decisions.

Backend repository: [Presidency University Room Booking System](https://github.com/tariqulislam9392/Presidency_University_Room_Booking_System)

## Features

- Separate user and administrator dashboards with role-based frontend routes.
- Registration, login, session restoration, and logout.
- Browse and filter rooms, inspect details and images, and view booked times.
- Submit booking requests, review personal bookings, and cancel eligible requests.
- Update profile information, profile image, and password.
- Administer room details and availability, replace room cover images, manage galleries, and approve or reject pending bookings.

The backend owns authentication, authorization, booking conflict checks, and data validation. The frontend only calls documented backend endpoints; it does not provide password reset or client-side role selection.

## Technologies

- React 19 and JavaScript (JSX)
- Vite 8
- Tailwind CSS 4
- React Router DOM 7
- Axios
- Lucide React

## Requirements

- Node.js `^20.19.0` or `>=22.12.0`
- npm
- Access to a compatible Room Booking System backend

## Local setup

From the `Frontend` directory:

```sh
npm ci
```

Copy `.env.example` to `.env` and set the backend base URL:

```env
VITE_API_BASE_URL=https://your-backend.example.com
```

Use the backend origin only (no `/docs` or `/openapi.json` suffix). `VITE_` variables are included in the browser bundle, so never put credentials, private keys, or other secrets in them. The `.env` file is ignored by Git.

Start the development server:

```sh
npm run dev
```

## Checks and production build

```sh
npm run lint
npm run build
npm run preview
```

The production files are written to `dist/`.

## Deployment

1. Configure `VITE_API_BASE_URL` in the deployment platform's build environment, using the backend origin.
2. Run `npm ci` and `npm run build` in the `Frontend` directory.
3. Publish the generated `dist/` directory as the static site.
4. Configure the static host to serve `index.html` for SPA routes that do not match a static file. This is required for direct navigation and refreshes on paths such as `/user/bookings` and `/admin/rooms`.
5. Serve the site over HTTPS and configure the backend CORS policy to allow the deployed frontend origin.

Environment values are compiled into the client bundle at build time. Rebuild after changing them. Do not deploy secrets in frontend environment variables.
