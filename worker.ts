/**
 * Lilypad EV Fleet Rental — Cloudflare Worker API
 * ---------------------------------------------------------------------------
 * Runs completely on Web Standard APIs (Fetch, Web Crypto, Request/Response).
 * Strict isolation from previous projects.
 */

import { SEED_VEHICLES } from './src/data/seedVehicles';

export interface WorkerEnv {
  FIREBASE_PROJECT_ID?: string;
  FIREBASE_DATABASE_ID?: string;
  STORE_ORIGIN?: string;
  ALLOWED_ORIGINS?: string;
  RESEND_FROM_EMAIL?: string;
  RESEND_API_KEY?: string;
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
}

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

function corsHeaders(request: Request, env: WorkerEnv): HeadersInit {
  const origin = request.headers.get('Origin') || '*';
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim());

  let allowOrigin = '*';
  if (allowed.includes(origin)) {
    allowOrigin = origin;
  } else if (allowed.length > 0 && allowed[0]) {
    allowOrigin = allowed[0];
  }

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    'Access-Control-Max-Age': '86400',
  };
}

function jsonResponse(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv, _ctx: ExecutionContext): Promise<Response> {
    const cors = corsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // 1. Health check
      if (path === '/api/health') {
        return jsonResponse(
          {
            status: 'ok',
            service: 'Lilypad EV Fleet Worker',
            environment: env.FIREBASE_PROJECT_ID || 'greenfield',
            timestamp: new Date().toISOString(),
          },
          200,
          cors
        );
      }

      // 2. Vehicles catalog
      if (path === '/api/vehicles' && request.method === 'GET') {
        return jsonResponse(
          {
            success: true,
            count: SEED_VEHICLES.length,
            vehicles: SEED_VEHICLES,
          },
          200,
          cors
        );
      }

      // 3. Rental calculation estimate
      if (path === '/api/bookings/estimate' && request.method === 'POST') {
        const body = (await request.json()) as {
          vehicleId: string;
          startDate: string;
          endDate: string;
        };

        const vehicle = SEED_VEHICLES.find((v) => v.id === body.vehicleId) || SEED_VEHICLES[0];
        const start = new Date(body.startDate);
        const end = new Date(body.endDate);
        const diffMs = end.getTime() - start.getTime();
        const durationDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));

        const weeks = Math.floor(durationDays / 7);
        const extraDays = durationDays % 7;
        const rentalFare = weeks * vehicle.weeklyRateInr + extraDays * vehicle.dailyRateInr;
        const gstInr = Math.round(rentalFare * 0.18);
        const depositInr = vehicle.depositInr;
        const totalAmountInr = rentalFare + gstInr + depositInr;

        return jsonResponse(
          {
            success: true,
            estimate: {
              vehicleId: vehicle.id,
              vehicleName: vehicle.name,
              totalDays: durationDays,
              durationDays,
              quantity: 1,
              weeks,
              extraDays,
              dailyRateApplied: vehicle.dailyRateInr,
              weeklyRateApplied: vehicle.weeklyRateInr,
              subtotalInr: rentalFare,
              taxInr: gstInr,
              depositInr,
              totalInr: totalAmountInr,
              rentalFare,
              gstInr,
              totalAmountInr,
            },
          },
          200,
          cors
        );

      }

      // 4. Contact inquiry submission
      if (path === '/api/contact' && request.method === 'POST') {
        const body = (await request.json()) as Record<string, string>;
        return jsonResponse(
          {
            success: true,
            message: 'Inquiry received. A fleet manager will respond shortly.',
            receivedAt: new Date().toISOString(),
            data: body,
          },
          200,
          cors
        );
      }

      // Route not found
      return jsonResponse(
        { error: 'Endpoint not found', path },
        404,
        cors
      );
    } catch (err: any) {
      return jsonResponse(
        { error: err?.message || 'Internal Worker Error' },
        500,
        cors
      );
    }
  },
};
