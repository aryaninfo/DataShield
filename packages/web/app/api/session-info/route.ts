import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET() {
  try {
    // Get client IP from headers
    const headersList = await headers();
    const forwarded = headersList.get('x-forwarded-for');
    const realIp = headersList.get('x-real-ip');
    const clientIp = forwarded?.split(',')[0] || realIp || '127.0.0.1';

    // For server-side API, we can make external API calls
    const timestamp = Date.now();
    const response = await fetch(`https://ipapi.co/${clientIp}/json/?t=${timestamp}`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; SessionInfo/1.0)'
      }
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data);
    } else {
      // Fallback response
      return NextResponse.json({
        ip: clientIp,
        city: "Unknown",
        region: "Unknown",
        country_name: "Unknown",
        org: "Unknown ISP",
        timezone: "UTC"
      });
    }
  } catch (error) {
    console.error("[SESSION_INFO_GET]", error);
    return NextResponse.json(
      { error: "Failed to fetch session info" },
      { status: 500 }
    );
  }
}
