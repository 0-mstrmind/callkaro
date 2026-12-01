# CallKaro

CallKaro is a full-stack real estate lead enquiry and automated AI voice calling application built with Bun, React, Express, MongoDB, and CallKaro AI.

## Architecture Flow

![CallKaro Architecture Flow](docs/architecture-flow.png)

## What Was Built

1. **Lead Enquiry Form (`/enquiry`)**
   - Collects `name`, `phone` (fixed `+91` country code), `project_name`, `city`, `budget`, and `calling_window` (IST slots).

2. **Enquiry Ingestion & Outbound AI Calling**
   - `POST /api/v1/enquiry` validates incoming leads with Zod, checks for duplicate phone numbers, generates a unique `lead_id`, and stores the lead in MongoDB.
   - Automatically triggers an outbound call through CallKaro's `/call/outbound` API (`X-API-KEY` auth):
     - Inside the IST calling window: triggers an immediate call (`dialing`).
     - Outside the IST calling window: queues the call with `min_trigger_time`, `max_trigger_time`, and `carry_over: true` (`scheduled`).

3. **Webhook Processing & Callback Scheduling**
   - Captures CallKaro webhook events at `POST /api/webhook/` and `POST /api/webhook/:event` (such as `/api/webhook/call-webhook`), storing raw payloads in `WebhookLog`.
   - Handles nested CallKaro `call_ended` payloads with `callSid` idempotency and phone-number fallback matching, saving `call_duration`, `hangup_reason`, `recording_url`, `transcription`, `disposition_reason`, `conversion_status`, `call_link`, and `post_call_detail`.
   - Automatically schedules a follow-up outbound call (`schedule_at`) when `post_call.callback_time` is returned by the agent.

4. **Password-Protected Admin Panel (`/admin`)**
   - Protected by `ADMIN_PASSWORD` (default `callkaro@123`).
   - Displays total leads received, site-visit confirmations, active/completed call counts, search and status filters, and a detail view with call recording playback, transcript, and post-call summary.
   - Supports deleting enquiries (`DELETE /api/v1/enquiry/admin/:id`), which also cleans up associated webhook logs.

## Tech Stack

- **Frontend**: Bun, React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Zod, Axios
- **Backend**: Bun, Express 5, TypeScript, MongoDB, Mongoose, Zod, Axios, Winston, Helmet, CORS
- **Containerization**: Docker, Docker Compose (`mongo`, `backend`, `frontend`)

## Project Structure

```text
callKaro/
├── backend/
│   ├── src/
│   │   ├── core/          # Env validation, DB connection, logger, middlewares
│   │   ├── modules/
│   │   │   ├── calls/     # Outbound call builder, CallKaro client, callback scheduler
│   │   │   ├── enquiry/   # Enquiry model, validation, service, controller, routes
│   │   │   └── webhook/   # Webhook log model, service, controller, routes
│   │   ├── routes/        # API v1 router
│   │   ├── app.ts         # Express app setup (CORS, Helmet, rate limit, routes)
│   │   └── server.ts      # Server entry point
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/     # Modular admin dashboard components
│   │   │   └── ui/        # shadcn/ui primitives
│   │   ├── lib/           # Central Axios client and env config
│   │   ├── pages/         # EnquiryPage and AdminPage
│   │   └── index.ts       # Bun.serve static/HMR server
│   └── Dockerfile
├── compose.yaml
└── package.json
```

## Quick Start (Local)

1. Install dependencies from the repository root:

   ```bash
   bun install
   ```

2. Configure environment files:
   - Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`, `CALLKARO_API_KEY`, `CALLKARO_AGENT_ID`, and `CORS_ALLOWED_ORIGINS`.
   - Copy `frontend/.env.example` to `frontend/.env` and set `API_BASE_URL` and `SAMPLE_PHONE`.

3. Start frontend and backend in development mode:

   ```bash
   bun dev
   ```

   - Frontend: `http://localhost:3000` (`/enquiry`, `/admin`)
   - Backend API: `http://localhost:4000`

## Quick Start (Docker)

1. Copy `.env.example` to `.env` and fill in your environment values.
2. Build and start all services:

   ```bash
   docker compose up --build -d
   ```

## Main API Endpoints

- `POST /api/v1/enquiry` - Create an enquiry and trigger an outbound CallKaro call
- `GET /api/v1/enquiry/admin` - Fetch admin summary, enquiries, and webhook logs (`x-admin-password` header)
- `DELETE /api/v1/enquiry/admin/:id` - Delete an enquiry and its webhook logs (`x-admin-password` header)
- `POST /api/webhook/` & `POST /api/webhook/:event` - Receive CallKaro call lifecycle webhooks
- `GET /api/webhook/logs` - Inspect recent captured webhook logs
