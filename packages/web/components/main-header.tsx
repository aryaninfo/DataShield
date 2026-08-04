"use client";

import { Button } from "@/components/ui/button";
import { LoginButton } from "@/components/auth/login-button";
import { cn } from "@/lib/utils";
import { Poppins } from "next/font/google";

const font = Poppins({
  subsets: ["latin"],
  weight: ["600"],
});

export const MainHeader = () => {
  return (
    <header className="border-b border-primary/20 bg-black/30 backdrop-blur-sm sticky top-0 z-50">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          {/* Placeholder for Datashield.Ai Logo */}
          <div className="text-3xl font-bold text-white font-orbitron glitch-text">Datashield.Ai</div>
          <p className="text-sm text-muted-foreground">
            Your Guardian Against Digital Threats
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <LoginButton>
            <Button variant="neon" size="lg" className="cyber-button">
              Login / Signup
            </Button>
          </LoginButton>
        </div>
      </div>
    </header>
  );
};