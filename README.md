# Gearshare — Equipment Rental Platform

Gearshare is a role-based equipment rental marketplace. Equipment owners can publish equipment for rent, customers can discover and book approved listings, and administrators can manage users, equipment approvals, and rental activity.

> **Live application:** `ADD_YOUR_DEPLOYED_CLIENT_URL`
>
> **Backend API:** `ADD_YOUR_DEPLOYED_API_URL`
>
> Replace these placeholders with the real deployment URLs before submitting the project.

## Key Features

### Public Marketplace
- Responsive landing page with featured approved equipment, categories, platform benefits, and customer testimonials.
- Browse approved equipment listings.
- Search equipment by name, location, or category.
- Filter by category, rental type, price range, and availability.
- Sort equipment by price (low-to-high / high-to-low) or recently added.

### Authentication and Authorization
- Email and password registration and login using Better Auth.
- Google social login.
- JWT access tokens for authenticated API requests.
- Role-based access for **Customer**, **Owner**, and **Admin**.
- Protected dashboard pages and server-side API authorization.

### Customer Dashboard
- View personal rental bookings and their payment/booking statuses.
- Add equipment to Favorites and remove saved items.
- View and update profile information.
- Book equipment with rental dates, quantity, contact number, delivery address, and additional notes.
- Stripe Checkout payment flow is present in the current codebase; payment confirmation is checked on the backend before payment records are marked as paid.

### Owner Dashboard
- Add, update, view, and delete equipment listings.
- View equipment rental requests and customer/rental information.
- View owner analytics, including listed equipment, completed rentals, total earnings, and monthly earnings.

### Admin Dashboard
- View users and update user roles.
- Manage user accounts.
- Review equipment listings and approve, reject, update, or delete them.
- Monitor rental records and platform analytics.

## Technology Stack

### Frontend
- Next.js App Router
- React and TypeScript
- Tailwind CSS v4
- shadcn/ui components
- Lucide React icons
- Framer Motion animations
- Recharts for dashboard analytics
- Better Auth with MongoDB adapter

### Backend
- Node.js and Express.js
- MongoDB
- JWT verification with `jose`
- Stripe Checkout integration

## Main NPM Packages

**Client:** `next`, `react`, `react-dom`, `typescript`, `better-auth`, `@better-auth/mongo-adapter`, `mongodb`, `framer-motion`, `lucide-react`, `recharts`, `stripe`, `@stripe/stripe-js`, `tailwindcss`, `shadcn`, `@base-ui/react`, `date-fns`, `class-variance-authority`.

**Server:** `express`, `cors`, `dotenv`, `mongodb`, `jose`, `stripe`.

## Project Structure

```text
Gearshare/
├── README.md
├── client/
│   ├── app/                  # Next.js routes and layouts
│   ├── src/
│   │   ├── components/       # Home, dashboard, equipment, layout and UI components
│   │   └── lib/              # Authentication and API helpers
│   ├── package.json
│   └── .env.local            # Create locally; do not commit
└── server/
    ├── index.js              # Express API, MongoDB and API middleware
    ├── package.json
    └── .env                  # Create locally; do not commit
```

## Environment Variables

Create the environment files locally. Do not commit `.env`, `.env.local`, or any file containing real credentials.

### `client/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=replace_with_a_long_random_secret
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/?retryWrites=true&w=majority
DB_NAME=gearshare
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
STRIPE_SECRET_KEY=sk_test_replace_with_your_test_secret
```

### `server/.env`

```env
PORT=8000
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/?retryWrites=true&w=majority
DB_NAME=gearshare
BETTER_AUTH_URL=http://localhost:3000
CLIENT_URL=http://localhost:3000
STRIPE_SECRET_KEY=sk_test_replace_with_your_test_secret
```

Use the same MongoDB database URI and database name for the client-side Better Auth configuration and the Express API. For deployment, replace local URLs with the actual deployed frontend and backend URLs. Keep all secret values private. `NEXT_PUBLIC_API_URL` is public because it is exposed to the browser; do not put secrets in variables beginning with `NEXT_PUBLIC_`.

## Run Locally

You need Node.js, npm, and a reachable MongoDB database.

### 1. Start the backend

Open a terminal:

```bash
cd server
npm install
npm run dev
```

The API uses port `8000` by default. You can check the server at:

- `http://localhost:8000/`
- `http://localhost:8000/api/health`

### 2. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Useful Scripts

### Client (`client/`)

```bash
npm run dev       # Start Next.js development server
npm run lint      # Run ESLint
npx tsc --noEmit  # Run TypeScript type checking
npm run build     # Create a production build
npm run start     # Start the production server after building
```

### Server (`server/`)

```bash
npm run dev       # Start Express with Node watch mode
npm run check     # Check server JavaScript syntax
npm start         # Start the Express API
```

## Database Collections

The backend uses these MongoDB collections:

- `user`
- `equipment`
- `bookings`
- `favorites`
- `payments`

## Deployment Notes

- Deploy the Next.js client and Express API, then set their production URLs in the environment variables.
- Set `NEXT_PUBLIC_API_URL` to the deployed Express API URL.
- Set `BETTER_AUTH_URL` to the deployed frontend URL in both environments so the backend can verify Better Auth JWTs through the JWKS endpoint.
- Configure Google OAuth callback/origin settings for the deployed frontend URL.
- Configure Stripe keys and the required checkout settings for the intended Stripe account and deployment country.
- Ensure MongoDB network access and database credentials are configured for the deployed services.
- Test public pages, protected routes after refresh, role restrictions, equipment CRUD, booking, and payment confirmation on the deployed URLs.

