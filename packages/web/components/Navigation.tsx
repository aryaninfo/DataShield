import React from 'react';
import { LogOut, Shield, User, FileText, Home, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoginButton } from '@/components/auth/login-button';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

interface NavigationProps {
  isAuthenticated: boolean;
  onNavigate?: (view: "dashboard" | "profile" | "history" | "pricing") => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  isAuthenticated,
  onNavigate,
}) => {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <header className="border-b border-primary/20 bg-black/30 backdrop-blur-sm sticky top-0 z-50">
      <div className="flex h-16 items-center justify-between px-6">
        <div
          className="flex items-center space-x-4 cursor-pointer"
          onClick={() => onNavigate?.("dashboard")}
        >
          <img src="/avatars/DataShield.Ai-removebg-preview.png" alt="DataShield Logo" style={{ width: 390, height: 220, objectFit: 'contain' }} />
        </div>

        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <>
              {/* Welcome Message and Profile Card */}
              <div className="flex items-center space-x-2">
                {session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt="Profile"
                    width={32}
                    height={32}
                    className="rounded-full"
                  />
                ) : (
                  <User className="h-8 w-8 text-primary" />
                )}
                <div>
                  <p className="text-sm font-medium text-white">
                    Welcome, {session?.user?.name || session?.user?.email}!
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="default" onClick={() => router.push('/')}>
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </Button>
                <Button variant="default" onClick={() => onNavigate?.("history")}>
                  <FileText className="h-4 w-4 mr-2" />
                  Scan History
                </Button>
                <Button variant="default" onClick={() => onNavigate?.("profile")}>
                  <User className="h-4 w-4 mr-2" />
                  Update Profile
                </Button>
                <Button variant="default" onClick={() => onNavigate?.("pricing")}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Pricing
                </Button>
                {/* Logout Button */}
                <Button variant="destructive" onClick={() => signOut({ callbackUrl: "/auth/login" })}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <LoginButton>
              <Button variant="default" size="sm">Login</Button>
            </LoginButton>
          )}
        </div>
      </div>
    </header>
  );
};
