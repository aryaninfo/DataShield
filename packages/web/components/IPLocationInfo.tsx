import { useState, useEffect } from "react";
import { MapPin, Globe } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface IPLocationInfoProps {
  showTitle?: boolean;
}

const IPLocationInfo = ({ showTitle = false }: IPLocationInfoProps) => {
  const [ipInfo, setIpInfo] = useState<{
    ip: string;
    city: string;
    country: string;
    region: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIPInfo = async () => {
      try {
        const response = await fetch("https://ipapi.co/json/");
        const data = await response.json();
        setIpInfo({
          ip: data.ip,
          city: data.city,
          country: data.country_name,
          region: data.region,
        });
      } catch (error) {
        console.error("Failed to fetch IP info:", error);
        setIpInfo({
          ip: "Unknown",
          city: "Unknown",
          country: "Unknown",
          region: "Unknown",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchIPInfo();
  }, []);

  if (loading) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        {showTitle && (
          <CardHeader>
            <CardTitle className="text-lg">Location Information</CardTitle>
          </CardHeader>
        )}
        <CardContent>
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      {showTitle && (
        <CardHeader>
          <CardTitle className="text-lg">Location Information</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <span>IP: {ipInfo?.ip}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <span>
              {ipInfo?.city}, {ipInfo?.region}, {ipInfo?.country}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default IPLocationInfo;
