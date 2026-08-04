'use client';

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Shield, AlertTriangle, CheckCircle, Lock, Zap } from "lucide-react";

import UpdateProfilePage from "@/components/UpdateProfileForm";
import ScanHistoryPage from "@/components/ScanHistoryPage";
import PricingPage from "@/components/PricingPage";
import { ClientTime } from "@/components/ClientTime";
import { TrustScoreGauge } from "@/components/TrustScoreGauge";
import SessionInfoCard from "@/components/SessionInfoCard";
import { Navigation } from "@/components/Navigation";

/* ----------------------------- Interfaces ----------------------------- */
interface ScanResult {
  id: string;
  url: string;
  status: 'Safe' | 'Unsafe' | 'Error';
  safe_percentage?: number;
  unsafe_percentage?: number;
  ip_address?: string;
  asn?: string;
  location?: string;
  country_code?: string;
  createdAt: string;
  userId?: string; // Made optional to match API response if not always present
  trustScore: number; // For UI compatibility
  timestamp: Date;
  colorCode: string;
}

interface PredictionResult {
  prediction: 'Safe' | 'Unsafe' | 'Error';
  confidence: number;
  url?: string;
  ip_address?: string;
  asn?: string;
  hosting_provider?: string;
  location?: string;
  error?: string;
}

interface DashboardStats {
  totalScans: number;
  safeScans: number;
  unsafeScans: number;
  successRate: number;
  lastLoginIp: string | null;
  lastLoginDevice: string | null;
  networkTraffic?: number; // Added for network traffic data (in bytes)
  threatMonitoringStatus?: string; // Added for Threat Monitoring status
  firewallStatus?: string; // Added for Firewall Status
}

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const parseTrafficString = (trafficString: string | number | undefined): number | undefined => {
  if (typeof trafficString === 'number') {
    return trafficString;
  }
  if (typeof trafficString !== 'string') {
    return undefined;
  }

  const match = trafficString.match(/^(\d+(\.\d+)?)\s*(KB|MB|GB|TB)?$/i);
  if (!match) {
    return undefined;
  }

  const value = parseFloat(match[1]);
  const unit = match[3]?.toUpperCase();

  switch (unit) {
    case 'KB':
      return value * 1024;
    case 'MB':
      return value * 1024 * 1024;
    case 'GB':
      return value * 1024 * 1024 * 1024;
    case 'TB':
      return value * 1024 * 1024 * 1024 * 1024;
    default: // Assume Bytes if no unit or unknown unit
      return value;
  }
};

interface Scan {
  id: string;
  url: string;
  status: string;
  safe_percentage: number;
  unsafe_percentage: number;
  createdAt: string;
}

/* --------------------------- Dashboard Component --------------------------- */
const Dashboard = () => {
  const [urlToScan, setUrlToScan] = useState("");
  const [scanResult, setScanResult] = useState<PredictionResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]); // Using your more detailed ScanResult
  const [activeView, setActiveView] = useState<"dashboard" | "profile" | "history" | "pricing">("dashboard");

  const [stats, setStats] = useState<DashboardStats>({
    totalScans: 0,
    safeScans: 0,
    unsafeScans: 0,
    successRate: 0,
    lastLoginIp: null,
    lastLoginDevice: null,
    networkTraffic: 0,
    threatMonitoringStatus: 'ACTIVE',
    firewallStatus: 'SECURED'
  });

  const [realtimeStatus, setRealtimeStatus] = useState({
    threatMonitoring: { status: 'Active', threats: 0, lastUpdate: new Date() },
    firewallStatus: { status: 'Active', connections: 0, lastUpdate: new Date() },
    networkTraffic: { status: 'Normal', packets: 0, lastUpdate: new Date() }
  });

  /* ----------------------------- Effects ----------------------------- */
  useEffect(() => {
    fetchStatsAndRecentScans();

    // Real-time updates for security status cards only
    const interval = setInterval(() => {
      // Update real-time status
      setRealtimeStatus(prev => ({
        threatMonitoring: {
          ...prev.threatMonitoring,
          threats: Math.floor(Math.random() * 5),
          lastUpdate: new Date()
        },
        firewallStatus: {
          ...prev.firewallStatus,
          connections: Math.floor(Math.random() * 100) + 50,
          lastUpdate: new Date()
        },
        networkTraffic: {
          ...prev.networkTraffic,
          packets: Math.floor(Math.random() * 1000) + 500,
          lastUpdate: new Date()
        }
      }));
    }, 3000); // Update every 3 seconds for real-time feel

    return () => clearInterval(interval);
  }, []);

  const fetchStatsAndRecentScans = async () => {
    try {
      // Fetch dashboard stats
      const statsResponse = await fetch('/api/dashboard-stats');
      if (!statsResponse.ok) throw new Error('Failed to fetch dashboard stats');
      const statsData: DashboardStats = await statsResponse.json();

      // Fetch scan history
      const response = await fetch('/api/scan-history');
      if (!response.ok) throw new Error('Failed to fetch scan history');

      const data: ScanResult[] = await response.json();

      const recent = data
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
        .map(scan => ({
          ...scan,
          trustScore: scan.status === 'Safe' ? (scan.safe_percentage || 85) : (scan.unsafe_percentage ? 100 - scan.unsafe_percentage : 25),
          timestamp: new Date(scan.createdAt),
          colorCode: scan.status === 'Safe' ? 'green' : scan.status === 'Unsafe' ? 'red' : 'yellow'
        }));

      setRecentScans(recent);

      // Update stats with data from API
      setStats({
        ...statsData,
        networkTraffic: parseTrafficString(statsData.networkTraffic) || 0,
      });

    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  /* ----------------------------- Handlers ----------------------------- */
  const handleScan = async () => {
    if (!urlToScan) return alert("Please enter a URL to scan");
  
    setIsScanning(true);
    setScanResult(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToScan }),
      });
  
      const data: PredictionResult = await response.json();
      if (!response.ok) throw new Error(data.error || 'Prediction failed');
  
      // Save scan
      await fetch('/api/save-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: urlToScan,
          redirectedUrl: data.url || urlToScan,
          status: data.prediction,
          safe_percentage: data.prediction === 'Safe' ? (1 - data.confidence) * 100 : null,
          unsafe_percentage: data.prediction === 'Unsafe' ? data.confidence * 100 : null,
          ip_address: data.ip_address,
          asn: data.asn,
          location: data.location,
          country_code: null,
        }),
      });
  
      setScanResult(data);
      fetchStatsAndRecentScans();

    } catch (error) {
      setScanResult({ prediction: 'Error', confidence: 0, error: error instanceof Error ? error.message : 'Unknown error' });
    } finally {
      setIsScanning(false);
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) { // Kept your existing logic
      case "Safe": return <CheckCircle className="w-5 h-5 text-safe" />;
      case "Unsafe": return <Shield className="w-5 h-5 text-destructive" />;
      case "Error": return <AlertTriangle className="w-5 h-5 text-yellow-400" />; // Kept for consistency
      default: return null;
    }
  };

  const getStatusBadge = (status?: string) => {
    const variants: Record<string, "default" | "destructive" | "secondary"> = {
      Safe: "default",
      Unsafe: "destructive",
      Error: "secondary",
    };
    return status ? <Badge variant={variants[status]}>{status}</Badge> : null;
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const handleExportHistory = () => alert("Exporting scan history as PDF..."); // Kept your handler

  /* ----------------------------- UI ----------------------------- */
  return (
    <div className="min-h-screen bg-background relative">
      <Navigation isAuthenticated={true} onNavigate={(view) => setActiveView(view)} />

      <div className="container mx-auto px-4 py-8 relative z-10">
        {activeView === "profile" && <UpdateProfilePage onBack={() => setActiveView("dashboard")} />}
        {activeView === "history" && <ScanHistoryPage onBack={() => setActiveView("dashboard")} />}
        {activeView === "pricing" && <PricingPage onBack={() => setActiveView("dashboard")} />}
        {activeView === "dashboard" && (
          <>
            {/* Hero Section */}
            <section className="py-12 md:py-20">
              <div className="max-w-4xl mx-auto text-center animate-fade-in">
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-8">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Dashboard Overview</span>
                </div>

                <h1 className="text-3xl md:text-5xl font-bold mb-6 bg-gradient-cyber bg-clip-text text-transparent">
                  Your Security Command Center
                </h1>

                <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Monitor your scans, track threats, and stay protected with real-time AI-powered security insights.
                </p>
              </div>
            </section>

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan hover:border-primary/50 transition-all duration-300 animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Threat Monitoring
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status: {realtimeStatus.threatMonitoring.status}</span>
                    <span className="text-xs text-muted-foreground">Threats: {realtimeStatus.threatMonitoring.threats}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last update: <ClientTime>{realtimeStatus.threatMonitoring.lastUpdate.toLocaleTimeString()}</ClientTime>
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan hover:border-primary/50 transition-all duration-300 animate-fade-in" style={{ animationDelay: '100ms' }}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="w-5 h-5 text-primary" />
                    Firewall Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status: {realtimeStatus.firewallStatus.status}</span>
                    <span className="text-xs text-muted-foreground">Connections: {realtimeStatus.firewallStatus.connections}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last update: <ClientTime>{realtimeStatus.firewallStatus.lastUpdate.toLocaleTimeString()}</ClientTime>
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan hover:border-primary/50 transition-all duration-300 animate-fade-in" style={{ animationDelay: '200ms' }}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    Network Traffic
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status: {realtimeStatus.networkTraffic.status}</span>
                    <span className="text-xs text-muted-foreground">Packets: {realtimeStatus.networkTraffic.packets}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last update: <ClientTime>{realtimeStatus.networkTraffic.lastUpdate.toLocaleTimeString()}</ClientTime>
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow-cyan animate-fade-in" style={{ animationDelay: '300ms' }}>
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-primary">{stats.totalScans}</CardTitle>
                  <CardDescription>Total Scans</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">Updated <ClientTime>{new Date().toLocaleTimeString()}</ClientTime></p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow-cyan animate-fade-in" style={{ animationDelay: '400ms' }}>
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-destructive">{stats.unsafeScans}</CardTitle>
                  <CardDescription>Phishing Detected</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">Updated <ClientTime>{new Date().toLocaleTimeString()}</ClientTime></p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow-cyan animate-fade-in" style={{ animationDelay: '500ms' }}>
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-safe">{stats.safeScans}</CardTitle>
                  <CardDescription>Safe Sites</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">Updated <ClientTime>{new Date().toLocaleTimeString()}</ClientTime></p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border hover:border-primary/50 transition-all duration-300 hover:shadow-glow-cyan animate-fade-in" style={{ animationDelay: '600ms' }}>
                <CardHeader>
                  <CardTitle className="text-2xl font-bold text-primary">{stats.successRate.toFixed(1)}%</CardTitle>
                  <CardDescription>Success Rate</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">Updated <ClientTime>{new Date().toLocaleTimeString()}</ClientTime></p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {/* URL Scanner */}
                <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan animate-fade-in" style={{ animationDelay: '700ms' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="w-6 h-6 text-primary" />
                      URL Scanner
                    </CardTitle>
                    <CardDescription>Scan any URL for phishing threats in real-time with AI-powered analysis.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      placeholder="Enter URL to scan (e.g., https://example.com)"
                      value={urlToScan}
                      onChange={e => setUrlToScan(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleScan();
                        }
                      }}
                      className="border-primary/20 focus:border-primary"
                    />
                    <Button onClick={handleScan} disabled={isScanning} className="w-full md:w-auto">
                      {isScanning ? "Scanning..." : "Scan URL"}
                    </Button>
                    {scanResult && (
                      <div className="mt-4 p-4 bg-card/50 rounded-lg border border-primary/20">
                        <div className="flex items-center gap-2 mb-2">
                          {getStatusBadge(scanResult.prediction)}
                        </div>
                        <p className="text-sm text-muted-foreground">Safety Confidence: {scanResult.prediction === 'Safe' ? ((1 - scanResult.confidence) * 100).toFixed(2) : (scanResult.confidence * 100).toFixed(2)}%</p>
                        <p className="text-sm text-muted-foreground">Trust Score: {scanResult.prediction === 'Safe' ? Math.round((1 - scanResult.confidence) * 100) : Math.round(scanResult.confidence * 100)}</p>
                        {scanResult.error && <p className="text-red-500 text-sm mt-2">{scanResult.error}</p>}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Recent Scans */}
                <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan animate-fade-in" style={{ animationDelay: '800ms' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-6 h-6 text-primary" />
                      Recent Scans
                    </CardTitle>
                    <CardDescription>Your last 5 scans with trust scores and timestamps. <span className="text-xs text-muted-foreground">Updated <ClientTime>{new Date().toLocaleTimeString()}</ClientTime></span></CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {recentScans.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No scans yet. Start by scanning a URL above!</p>
                    ) : (
                      recentScans.map((scan, index) => (
                        <div key={scan.id} className="flex items-center justify-between p-4 bg-card/30 rounded-lg border border-border hover:border-primary/50 transition-all duration-300 animate-fade-in" style={{ animationDelay: `${900 + index * 100}ms` }}>
                          <div className="flex items-center gap-3">
                            {getStatusIcon(scan.status)}
                            <div>
                              <a href={scan.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">
                                {scan.url.length > 50 ? `${scan.url.substring(0, 50)}...` : scan.url}
                              </a>
                              <p className="text-xs text-muted-foreground">{scan.location || 'Unknown location'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <TrustScoreGauge score={scan.trustScore} size="sm" />
                            <ClientTime>
                              <span className="text-xs text-muted-foreground">{formatTimeAgo(scan.timestamp)}</span>
                            </ClientTime>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
              <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan animate-fade-in" style={{ animationDelay: '1000ms' }}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-primary" />
                    Protection Status
                  </CardTitle>
                </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-4 h-4 text-safe" />
                      <span className="text-sm font-medium">Active Protection</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Your browser extension is monitoring all web traffic</p>
                    {stats.lastLoginIp && (
                      <p className="text-xs text-muted-foreground mt-2">Last Login IP: {stats.lastLoginIp}</p>
                    )}
                    {stats.lastLoginDevice && (
                      <p className="text-xs text-muted-foreground">Device: {stats.lastLoginDevice}</p>
                    )}
                    {stats.networkTraffic && (
                      <p className="text-xs text-muted-foreground">Network Traffic: {formatBytes(stats.networkTraffic)}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">Updated <ClientTime>{new Date().toLocaleTimeString()}</ClientTime></p>
                  </CardContent>
              </Card>

                <SessionInfoCard />

                <Card className="bg-card/50 backdrop-blur border-primary/20 shadow-glow-cyan animate-fade-in" style={{ animationDelay: '1100ms' }}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-primary" />
                      Quick Actions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button onClick={handleExportHistory} className="w-full" variant="outline">
                      Export Scan History
                    </Button>
                    <Button className="w-full" variant="cyber">
                      Visit Security Dashboard
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Matrix Rain Background */}
      <div className="fixed inset-0 pointer-events-none opacity-5 z-0">
        <div className="matrix-bg h-full w-full" />
      </div>
    </div>
  );
};

export default Dashboard;
