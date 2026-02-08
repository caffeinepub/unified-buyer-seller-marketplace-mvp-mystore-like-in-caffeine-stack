import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Home, ShoppingCart, Package, Store, List } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MobileNav() {
  const navigate = useNavigate();
  const { data: userProfile } = useGetCallerUserProfile();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  if (!userProfile) return null;

  const isBuyer = userProfile.activeRole === 'Buyer';

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t">
      <div className="flex items-center justify-around h-16 px-2">
        {isBuyer ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/marketplace' })}
              className={`flex flex-col items-center gap-1 h-auto py-2 ${currentPath === '/marketplace' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <Home className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/cart' })}
              className={`flex flex-col items-center gap-1 h-auto py-2 ${currentPath === '/cart' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="text-xs">Cart</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/orders' })}
              className={`flex flex-col items-center gap-1 h-auto py-2 ${currentPath === '/orders' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <List className="h-5 w-5" />
              <span className="text-xs">Orders</span>
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/seller' })}
              className={`flex flex-col items-center gap-1 h-auto py-2 ${currentPath === '/seller' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <Store className="h-5 w-5" />
              <span className="text-xs">Console</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/seller/products' })}
              className={`flex flex-col items-center gap-1 h-auto py-2 ${currentPath.startsWith('/seller/products') ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <Package className="h-5 w-5" />
              <span className="text-xs">Products</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate({ to: '/orders' })}
              className={`flex flex-col items-center gap-1 h-auto py-2 ${currentPath === '/orders' ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <List className="h-5 w-5" />
              <span className="text-xs">Orders</span>
            </Button>
          </>
        )}
      </div>
    </nav>
  );
}
