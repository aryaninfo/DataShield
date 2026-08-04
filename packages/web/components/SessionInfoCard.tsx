"use client";

import { useEffect, useState, ReactNode } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Globe, MapPin, Wifi, ShieldCheck } from "lucide-react";

interface SessionInfo {
  ip?: string;
  city?: string;
  region?: string;
  country_name?: string;
  org?: string;
  timezone?: string;
}

interface SessionInfoCardProps {
  title?: string;
  value?: number;
  icon?: ReactNode;
}

export default function SessionInfoCard({ title, value, icon }: SessionInfoCardProps) {
  const [info, setInfo] = useState<SessionInfo | null>(null);

  useEffect(() => {
    if (!title) {
      const fetchSessionInfo = async () => {
        try {
          // Try to get IP info from external API first (works in production)
          const timestamp = Date.now();
          const externalRes = await fetch(`https://api.ipify.org?format=json&t=${timestamp}`, {
            headers: { 'Cache-Control': 'no-cache' }
          });

          if (externalRes.ok) {
            const ipData = await externalRes.json();
            // Get location data for the IP
            const locationRes = await fetch(`https://ipapi.co/${ipData.ip}/json/?t=${timestamp}`, {
              headers: { 'Cache-Control': 'no-cache' }
            });

            if (locationRes.ok) {
              const locationData = await locationRes.json();
              setInfo(locationData);
              return;
            }
          }
        } catch (externalErr) {
          console.log("External API failed, trying server-side API");
        }

        // Fallback to server-side API
        try {
          const timestamp = Date.now();
          const res = await fetch(`/api/session-info?t=${timestamp}`, {
            method: 'GET',
            headers: {
              'Accept': 'application/json',
              'Cache-Control': 'no-cache'
            }
          });

          if (res.ok) {
            const data = await res.json();
            if (data.ip && data.ip !== '::1' && data.ip !== '127.0.0.1') {
              setInfo(data);
            } else {
              // In development, server sees localhost, so use mock data
              setInfo({
                ip: "192.168.1.100", // Mock IP for development
                city: "Vadodara",
                region: "Gujarat",
                country_name: "India",
                org: "GTPL Broadband Pvt Ltd",
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
              });
            }
          }
        } catch (serverErr) {
          console.error("Server API also failed:", serverErr);
          // Final fallback
          setInfo({
            ip: "Unable to detect",
            city: "Unknown",
            region: "Unknown",
            country_name: "Unknown",
            org: "Unknown ISP",
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
          });
        }
      };
      fetchSessionInfo();

      // Update session info every 20 seconds
      const interval = setInterval(fetchSessionInfo, 20000);
      return () => clearInterval(interval);
    }
  }, [title]);

  if (title) {
    // Render as stats card
    return (
      <Card className="bg-card border-border animate-scale-in hover:scale-105 hover:shadow-lg hover:border-primary/50 transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            {icon}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value}</div>
        </CardContent>
      </Card>
    );
  }

  // Render as session info card
  return (
    <Card className="bg-card border-border animate-scale-in hover:scale-105 hover:shadow-lg hover:border-primary/50 transition-all duration-300">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Globe className="w-5 h-5 text-primary" />
          Session Information
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 text-sm">
        {info ? (
          <>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Location</span>
              <span className="font-medium">
                {info.city}, {info.region}, {info.country_name}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">IP Address</span>
              <span className="font-medium">{info.ip}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">ISP</span>
              <span className="font-medium">{info.org}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Timezone</span>
              <span className="font-medium">{info.timezone}</span>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground text-sm">Fetching session data...</p>
        )}

        <hr className="my-2 opacity-30" />

        <div className="space-y-2">
          <p className="text-sm font-medium flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-safe" /> IP tracking active
          </p>
          <p className="text-sm font-medium flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary" /> Location monitoring
          </p>
          <p className="text-sm font-medium flex items-center gap-2">
            <Wifi className="w-4 h-4 text-warning" /> Session protection
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
