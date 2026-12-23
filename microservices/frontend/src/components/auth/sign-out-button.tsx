'use client';

import { Loader2, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/signout-user';
import { useUser } from '@/contexts/user-context';
import { BRAND_CONFIG } from '@config/brand-config';

export function SignOutButton() {
  const router = useRouter();
  const { clearUser } = useUser();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const colors = BRAND_CONFIG.brand.colors;

  const handleSignOut = async () => {
    setIsSigningOut(true);

    clearUser();

    router.push('/');

    logout().catch(() => {
    });

    router.refresh();
  };

  return (
    <Button
      className="w-full justify-start px-2 py-1.5 font-medium text-sm"
      disabled={isSigningOut}
      onClick={handleSignOut}
      variant="ghost"
      style={{ color: colors.error }}
    >
      {isSigningOut ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Signing out...
        </>
      ) : (
        <>
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </>
      )}
    </Button>
  );
}
