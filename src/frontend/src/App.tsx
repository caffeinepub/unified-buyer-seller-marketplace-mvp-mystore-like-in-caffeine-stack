import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import LandingPage from './pages/LandingPage';
import MarketplacePage from './pages/buyer/MarketplacePage';
import ProductDetailPage from './pages/buyer/ProductDetailPage';
import CartPage from './pages/buyer/CartPage';
import CheckoutPage from './pages/buyer/CheckoutPage';
import OrderConfirmationPage from './pages/buyer/OrderConfirmationPage';
import SellerConsoleHome from './pages/seller/SellerConsoleHome';
import StoreProfilePage from './pages/seller/StoreProfilePage';
import ProductsPage from './pages/seller/ProductsPage';
import EditProductPage from './pages/seller/EditProductPage';
import CreateProductPage from './pages/seller/CreateProductPage';
import OrdersListPage from './pages/orders/OrdersListPage';
import OrderDetailPage from './pages/orders/OrderDetailPage';
import AppShell from './components/layout/AppShell';
import ProfileSetupDialog from './components/profile/ProfileSetupDialog';
import { useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';

function AuthenticatedLayout() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    }
  }, [identity, navigate]);

  if (!identity) {
    return null;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

function RootLayout() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  return (
    <>
      <Outlet />
      {showProfileSetup && <ProfileSetupDialog />}
      <Toaster />
    </>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  component: AuthenticatedLayout,
});

const marketplaceRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/marketplace',
  component: MarketplacePage,
});

const productDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/product/$productId',
  component: ProductDetailPage,
});

const cartRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/cart',
  component: CartPage,
});

const checkoutRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/checkout',
  component: CheckoutPage,
});

const orderConfirmationRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/order-confirmation/$orderId',
  component: OrderConfirmationPage,
});

const sellerConsoleRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/seller',
  component: SellerConsoleHome,
});

const storeProfileRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/seller/store',
  component: StoreProfilePage,
});

const productsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/seller/products',
  component: ProductsPage,
});

const editProductRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/seller/products/$productId',
  component: EditProductPage,
});

const createProductRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/seller/products/new',
  component: CreateProductPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/orders',
  component: OrdersListPage,
});

const orderDetailRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/orders/$orderId',
  component: OrderDetailPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  authenticatedRoute.addChildren([
    marketplaceRoute,
    productDetailRoute,
    cartRoute,
    checkoutRoute,
    orderConfirmationRoute,
    sellerConsoleRoute,
    storeProfileRoute,
    productsRoute,
    editProductRoute,
    createProductRoute,
    ordersRoute,
    orderDetailRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
