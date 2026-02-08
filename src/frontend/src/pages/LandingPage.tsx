import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingBag, Store, Package, TrendingUp } from 'lucide-react';
import { useEffect } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/marketplace' });
    }
  }, [identity, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/assets/generated/mystore-logo.dim_512x512.png" alt="MyStore" className="h-8 w-8" />
            <span className="font-bold text-xl">MyStore</span>
          </div>
          <Button onClick={handleLogin} disabled={loginStatus === 'logging-in'}>
            {loginStatus === 'logging-in' ? 'Logging in...' : 'Get Started'}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <section className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Your Digital Commerce Platform
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Buy from local sellers or start your own online store. Join the open network for digital commerce.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" onClick={handleLogin} disabled={loginStatus === 'logging-in'}>
              Start Shopping
            </Button>
            <Button size="lg" variant="outline" onClick={handleLogin} disabled={loginStatus === 'logging-in'}>
              Become a Seller
            </Button>
          </div>
        </section>

        <section className="mb-16">
          <img 
            src="/assets/generated/landing-hero.dim_1600x900.png" 
            alt="Digital marketplace" 
            className="w-full max-w-4xl mx-auto rounded-lg shadow-2xl"
          />
        </section>

        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <ShoppingBag className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Shop Local</h3>
                <p className="text-sm text-muted-foreground">
                  Discover products from local sellers and small businesses
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Store className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Start Selling</h3>
                <p className="text-sm text-muted-foreground">
                  Set up your online store in minutes and reach more customers
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Easy Management</h3>
                <p className="text-sm text-muted-foreground">
                  Manage inventory, orders, and customers from one place
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="bg-primary/10 p-3 rounded-full">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold">Grow Together</h3>
                <p className="text-sm text-muted-foreground">
                  Join a thriving community of buyers and sellers
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-muted-foreground mb-6">
            Sign in with Internet Identity to start buying or selling today.
          </p>
          <Button size="lg" onClick={handleLogin} disabled={loginStatus === 'logging-in'}>
            {loginStatus === 'logging-in' ? 'Logging in...' : 'Sign In Now'}
          </Button>
        </section>
      </main>

      <footer className="border-t py-6 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2026. Built with ❤️ using{' '}
          <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}
