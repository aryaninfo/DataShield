// routes.ts
export const DEFAULT_LOGIN_REDIRECT = "/dashboard"; // Changed to /dashboard
export const apiAuthPrefix = "/api/auth";
export const authRoutes = ["/auth/login", "/auth/register","/auth/error"];
export const publicRoutes = [ "/", "/auth/new-verification", "/terms-and-conditions"];

export const apiScanHistoryPrefix = "/api/scan-history";