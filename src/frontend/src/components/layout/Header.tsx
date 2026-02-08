import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import RoleSwitcher from '../profile/RoleSwitcher';
import { ShoppingCart, Store } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

export default function Header() {
  const navigate = useNavigate();
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      navigate({ to: '/' });
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <button
            onClick={() => navigate({ to: isAuthenticated ? '/marketplace' : '/' })}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <img src="/assets/generated/mystore-logo.dim_512x512.png" alt="MyStore" className="h-8 w-8" />
            <span className="font-bold text-xl hidden sm:inline">MyStore</span>
          </button>
          {isAuthenticated && userProfile && (
            <RoleSwitcher />
          )}
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated && userProfile && (
            <>
              <span className="text-sm text-muted-foreground hidden md:inline">
                {userProfile.name}
              </span>
              {userProfile.activeRole === 'Buyer' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate({ to: '/cart' })}
                  className="relative"
                >
                  <ShoppingCart className="h-5 w-5" />
                </Button>
              )}
              {userProfile.activeRole === 'Seller' && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate({ to: '/seller' })}
                >
                  <Store className="h-5 w-5" />
                </Button>
              )}
            </>
          )}
          <Button
            onClick={handleAuth}
            disabled={disabled}
            variant={isAuthenticated ? 'outline' : 'default'}
          >
            {loginStatus === 'logging-in' ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Login'}
          </Button>
        </div>
      </div>
    </header>
  );
}
