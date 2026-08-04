'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, CheckCircle, Loader2, ShieldQuestion } from 'lucide-react';

interface ScanResult {
  prediction: 'Safe' | 'Unsafe' | 'Error';
  confidence: number; // Probability of Unsafe
  safe_percentage?: number;
  unsafe_percentage?: number;
  ip_address?: string;
  asn?: string;
  hosting_provider?: string;
  location?: string;
  error?: string;
  domainAgeDays?: number | null;
  domainStatus?: string | string[] | null;
  country_code?: string | null;
}

interface UserLocation {
  city: string;
  country: string;
  isp: string;
  timezone: string;
}

const formatDomainAge = (days: number | null | undefined) => {
  if (days === null || days === undefined) return 'N/A';
  const years = Math.floor(days / 365);
  const remainingDays = days % 365;
  return years > 0 ? `${years}y ${remainingDays}d` : `${days}d`;
};

export const URLScanner = () => {
  const [url, setUrl] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);

  // Fetch user's location on component mount
  useEffect(() => {
    const fetchUserLocation = async () => {
      try {
        const response = await fetch('http://ip-api.com/json/?fields=status,country,city,isp,timezone');
        if (response.ok) {
          const data = await response.json();
          if (data.status === 'success') {
            setUserLocation({
              city: data.city || 'N/A',
              country: data.country || 'N/A',
              isp: data.isp || 'N/A',
              timezone: data.timezone || 'N/A'
            });
          }
        }
      } catch (error) {
        console.error('Error fetching user location:', error);
      }
    };

    fetchUserLocation();
  }, []);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to get a prediction.');
      }

      setResult(data);

      // Save the scan to the database
      try {
        await fetch('/api/save-scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: url.trim(),
            redirectedUrl: data.redirectedUrl || url.trim(),
            status: data.prediction,
            safe_percentage: data.safe_percentage,
            unsafe_percentage: data.unsafe_percentage,
            ip_address: data.ip_address,
            asn: data.asn,
            location: data.location,
            country_code: data.country_code,
          }),
        });
      } catch (saveError) {
        console.error('Failed to save scan:', saveError);
        // Don't throw error here as the scan result is still valid
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      setResult({ prediction: 'Error', confidence: 0, error: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const getResultColor = () => {
    if (!result) return 'text-white';
    switch (result.prediction) {
      case 'Safe': return 'text-green-400';
      case 'Unsafe': return 'text-red-400';
      case 'Error': return 'text-yellow-400';
      default: return 'text-white';
    }
  };

  return (
    <Card className="cyber-card bg-neutral-900">
      <CardHeader>
        <CardTitle className="text-2xl font-bold glitch-text font-orbitron mb-1 neon-text">
          Manual URL Scan
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Input
            type="text"
            placeholder="Enter URL to scan (e.g., https://google.com)"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !isLoading && url.trim()) {
                e.preventDefault();
                handleScan(e as any);
              }
            }}
            className="flex-grow bg-black/50 border-primary/30 text-white placeholder:text-muted-foreground focus:ring-primary"
            disabled={isLoading}
          />
          <Button
            onClick={(e) => handleScan(e as any)}
            variant="neon"
            className="cyber-button"
            disabled={!url || isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Scan URL'}
          </Button>
        </div>

        {result && (
          <div className="mt-6 p-4 border border-primary/30 rounded-lg bg-black/30">
            <h4 className="font-semibold text-lg mb-2 neon-white-blue-glow">Scan Result:</h4>
            
            <div className={`flex items-center gap-2 text-xl font-bold ${getResultColor()}`}>
              {result.prediction === 'Safe' && <CheckCircle size={24} />}
              {result.prediction === 'Unsafe' && <AlertTriangle size={24} />}
              {result.prediction === 'Error' && <ShieldQuestion size={24} />}
              <span>{result.prediction}</span>
            </div>

            {result.prediction !== 'Error' && (
              <>
                <p className="text-sm text-muted-foreground mt-1">
                  Confidence Score (Unsafe): {(result.unsafe_percentage ?? (result.confidence * 100)).toFixed(2)}%
                </p>

                {/* Safe vs Unsafe progress bar */}
                <div className="w-full h-4 bg-green-500 rounded-full mt-2 overflow-hidden">
                  <div
                    className="h-full bg-red-500"
                    style={{ width: `${(result.unsafe_percentage ?? (result.confidence * 100)).toFixed(2)}%` }}
                  />
                </div>


                {/* Website network info */}
                <div className="mt-4">
                  <h5 className="font-semibold text-sm mb-2 neon-white-blue-glow">Website Information:</h5>
                  {result.ip_address && <p className="text-sm mt-1 text-white neon-white-blue-glow">IP Address: {result.ip_address}</p>}
                  {result.asn && <p className="text-sm mt-1 text-white neon-white-blue-glow">ASN: {result.asn}</p>}
                  {result.hosting_provider && <p className="text-sm mt-1 text-white neon-white-blue-glow">Hosting Provider: {result.hosting_provider}</p>}
                  {result.location && (
                    <p className="text-sm mt-1 text-white neon-white-blue-glow">
                      Location: {result.location} {result.country_code}
                    </p>
                  )}
                  {result.domainAgeDays != null && (
                    <p className="text-sm mt-1 text-white neon-white-blue-glow">Domain Age: {formatDomainAge(result.domainAgeDays)}</p>
                  )}
                  {result.domainStatus && (
                    <p className="text-sm mt-1 text-white neon-white-blue-glow">
                      Domain Status:{' '}
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${!Array.isArray(result.domainStatus) && result.domainStatus.toLowerCase().includes('active') ? 'bg-green-900 text-orange-400' : 'bg-gray-900 text-orange-300'}`}>
                        {Array.isArray(result.domainStatus) ? result.domainStatus.join(', ') : result.domainStatus}
                      </span>
                    </p>
                  )}
                </div>

                {/* User's session info */}
                <div className="mt-4">
                  <h5 className="font-semibold text-sm mb-2 neon-white-blue-glow">📍 Session Information:</h5>
                  <p className="text-sm mt-1 text-white neon-white-blue-glow">Country / Region: {userLocation?.country || 'Loading...'}</p>
                  <p className="text-sm mt-1 text-white neon-white-blue-glow">City: {userLocation?.city || 'Loading...'}</p>
                  <p className="text-sm mt-1 text-white neon-white-blue-glow">ISP: {userLocation?.isp || 'Loading...'}</p>
                  <p className="text-sm mt-1 text-white neon-white-blue-glow">Timezone: {userLocation?.timezone || 'Loading...'}</p>
                </div>
              </>
            )}



            {result.error && (
              <p className="text-sm text-red-400 mt-1">
                Error: {result.error}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
