/**
 * GET /api/health
 * Health check endpoint for Cloud Run and monitoring.
 */
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'aai-meal-companion',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
}
