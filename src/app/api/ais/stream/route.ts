/**
 * GET /api/ais/stream
 * Server-Sent Events endpoint for live AIS vessel positions.
 * In MVP, sends simulated vessel data. In production, proxies from aisstream.io WebSocket.
 */
export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send simulated AIS data every 5 seconds
      const interval = setInterval(() => {
        const vessel = {
          mmsi: `${Math.floor(200000000 + Math.random() * 100000000)}`,
          name: `VESSEL-${Math.floor(Math.random() * 9999)}`,
          latitude: -60 + Math.random() * 120,
          longitude: -180 + Math.random() * 360,
          speed: Math.round(Math.random() * 20 * 10) / 10,
          course: Math.round(Math.random() * 360),
          heading: Math.round(Math.random() * 360),
          vesselType: ['cargo', 'tanker', 'fishing', 'passenger'][
            Math.floor(Math.random() * 4)
          ],
          destination: 'SIMULATED',
          navigationStatus: 'under way',
          timestamp: new Date().toISOString(),
        };

        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(vessel)}\n\n`)
          );
        } catch {
          clearInterval(interval);
        }
      }, 5000);

      // Clean up on close
      setTimeout(() => {
        clearInterval(interval);
        controller.close();
      }, 5 * 60 * 1000); // Close after 5 minutes
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
