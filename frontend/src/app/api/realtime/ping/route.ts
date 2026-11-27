import { NextResponse } from 'next/server';
import { getBackendOrigin } from '@/config/env';
import { realtimeHub } from '@/lib/realtime-hub';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const deviceId = body.deviceId;

    if (!deviceId) {
      return NextResponse.json({ error: 'deviceId is required' }, { status: 400 });
    }

    const count = realtimeHub.ping(deviceId);

    const backendUrl = getBackendOrigin();
    fetch(`${backendUrl}/api/v1/analytics/realtime/ping`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceId }),
    }).catch(() => {
      // Ignored
    });

    return NextResponse.json({
      activeVisitors: count,
      timestamp: Date.now(),
    });
  } catch {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
