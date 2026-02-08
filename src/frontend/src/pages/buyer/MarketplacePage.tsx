import { useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useSearchProducts, useAddToCart, useGetCart, useSetCartItemQuantity, useRemoveFromCart } from '../../hooks/useQueries';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Grid, List as ListIcon, ShoppingCart } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import CartQuantityControls from '../../components/cart/CartQuantityControls';
import { useDebounce } from 'react-use';
import { toast } from 'sonner';
import { normalizeError } from '../../utils/errors';

export default function MarketplacePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [pendingActions, setPendingActions] = useState<Record<string, 'add' | 'increase' | 'decrease'>>({});

  useDebounce(() => setDebouncedKeyword(keyword), 500, [keyword]);

  const { data: products = [], isLoading } = useSearchProducts(debouncedKeyword, category);
  const { data: cart = [] } = useGetCart();
  const addToCartMutation = useAddToCart();
  const setQuantityMutation = useSetCartItemQuantity();
  const removeFromCartMutation = useRemoveFromCart();

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return Array.from(cats).sort();
  }, [products]);

  // Build a map of productId -> cart quantity
  const cartQuantities = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach(item => {
      map[item.productId] = Number(item.quantity);
    });
    return map;
  }, [cart]);

  const handleAddToCart = async (productId: string, productName: string, stock: bigint) => {
    if (stock === BigInt(0)) {
      toast.error('Product is out of stock');
      return;
    }

    setPendingActions(prev => ({ ...prev, [productId]: 'add' }));
    try {
      await addToCartMutation.mutateAsync({ productId, quantity: BigInt(1) });
      toast.success(`${productName} added to cart`);
    } catch (error: any) {
      toast.error(normalizeError(error));
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    }
  };

  const handleIncrease = async (productId: string, currentQuantity: number, maxStock: number) => {
    // Guard: prevent increase if already at max stock
    if (currentQuantity >= maxStock) {
      toast.error('Insufficient stock available');
      return;
    }

    setPendingActions(prev => ({ ...prev, [productId]: 'increase' }));
    try {
      await setQuantityMutation.mutateAsync({
        productId,
        quantity: BigInt(currentQuantity + 1),
      });
    } catch (error: any) {
      toast.error(normalizeError(error));
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    }
  };

  const handleDecrease = async (productId: string, currentQuantity: number) => {
    setPendingActions(prev => ({ ...prev, [productId]: 'decrease' }));
    try {
      if (currentQuantity === 1) {
        // Remove from cart when quantity reaches 0
        await removeFromCartMutation.mutateAsync(productId);
      } else {
        await setQuantityMutation.mutateAsync({
          productId,
          quantity: BigInt(currentQuantity - 1),
        });
      }
    } catch (error: any) {
      toast.error(normalizeError(error));
    } finally {
      setPendingActions(prev => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold">Marketplace</h1>
        
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={category || 'all'} onValueChange={(v) => setCategory(v === 'all' ? null : v)}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <ListIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading products...</div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description={keyword || category ? "Try adjusting your search or filters" : "No products available yet"}
        />
      ) : (
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' : 'space-y-4'}>
          {products.map(product => {
            const cartQuantity = cartQuantities[product.id] || 0;
            const maxStock = Number(product.stock);
            const isAtMaxStock = cartQuantity >= maxStock;
            const isPending = !!pendingActions[product.id];
            const pendingAction = pendingActions[product.id];

            return (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-muted relative">
                  {product.images.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      No image
                    </div>
                  )}
                  {product.stock === BigInt(0) && (
                    <Badge variant="destructive" className="absolute top-2 right-2">Out of Stock</Badge>
                  )}
                </div>
                <CardContent className="pt-2 pb-2">
                  <h3 className="font-semibold line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">{product.description}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-lg font-bold">₹{product.price.toFixed(2)}</span>
                    <Badge variant="outline">{product.category}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {product.stock.toString()} in stock
                  </p>
                </CardContent>
                <CardFooter className="flex-col gap-1.5 items-stretch pt-0 pb-3">
                  <Button
                    className="w-full"
                    onClick={() => navigate({ to: '/product/$productId', params: { productId: product.id } })}
                  >
                    View Details
                  </Button>
                  
                  {cartQuantity === 0 ? (
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={product.stock === BigInt(0) || isPending}
                      onClick={() => handleAddToCart(product.id, product.name, product.stock)}
                    >
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      {isPending ? 'Adding...' : 'Add to Cart'}
                    </Button>
                  ) : (
                    <div className="flex justify-center">
                      <CartQuantityControls
                        quantity={cartQuantity}
                        onIncrease={() => handleIncrease(product.id, cartQuantity, maxStock)}
                        onDecrease={() => handleDecrease(product.id, cartQuantity)}
                        disabled={isPending}
                        isIncreasing={pendingAction === 'increase'}
                        isDecreasing={pendingAction === 'decrease'}
                        disableIncrease={isAtMaxStock}
                      />
                    </div>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
