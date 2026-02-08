import { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetCart, useSetCartItemQuantity, useRemoveFromCart, useGetProduct } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2 } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import CartQuantityControls from '../../components/cart/CartQuantityControls';
import { toast } from 'sonner';
import { normalizeError } from '../../utils/errors';
import { calculateCartTotals, formatINR } from '../../utils/pricing';
import type { Detail } from '../../backend';

function CartItemRow({ productId, quantity }: { productId: string; quantity: bigint }) {
  const { data: product } = useGetProduct(productId);
  const setQuantity = useSetCartItemQuantity();
  const removeFromCart = useRemoveFromCart();
  const [pendingAction, setPendingAction] = useState<'increase' | 'decrease' | 'remove' | null>(null);
  const hasCorrectedRef = useRef(false);

  const currentQuantity = Number(quantity);
  const maxStock = product ? Number(product.stock) : 0;
  const isAtMaxStock = currentQuantity >= maxStock;

  // Auto-correct overstocked quantities
  useEffect(() => {
    if (!product || hasCorrectedRef.current) return;

    const isOverstocked = currentQuantity > maxStock;
    
    if (isOverstocked && maxStock > 0) {
      hasCorrectedRef.current = true;
      
      // Immediately snap to max stock
      setQuantity.mutateAsync({
        productId,
        quantity: BigInt(maxStock),
      }).then(() => {
        toast.info('Quantity adjusted to available stock');
      }).catch((error: any) => {
        toast.error(normalizeError(error));
        hasCorrectedRef.current = false;
      });
    }
  }, [product, currentQuantity, maxStock, productId, setQuantity]);

  const handleIncrease = async () => {
    // Guard: prevent increase if already at max stock
    if (isAtMaxStock) {
      toast.error('Insufficient stock available');
      return;
    }

    setPendingAction('increase');
    try {
      await setQuantity.mutateAsync({
        productId,
        quantity: BigInt(currentQuantity + 1),
      });
      toast.success('Quantity increased');
    } catch (error: any) {
      toast.error(normalizeError(error));
    } finally {
      setPendingAction(null);
    }
  };

  const handleDecrease = async () => {
    setPendingAction('decrease');
    try {
      if (currentQuantity === 1) {
        await removeFromCart.mutateAsync(productId);
        toast.success('Item removed from cart');
      } else {
        await setQuantity.mutateAsync({
          productId,
          quantity: BigInt(currentQuantity - 1),
        });
        toast.success('Quantity decreased');
      }
    } catch (error: any) {
      toast.error(normalizeError(error));
    } finally {
      setPendingAction(null);
    }
  };

  const handleRemove = async () => {
    setPendingAction('remove');
    try {
      await removeFromCart.mutateAsync(productId);
      toast.success('Removed from cart');
    } catch (error: any) {
      toast.error(normalizeError(error));
    } finally {
      setPendingAction(null);
    }
  };

  if (!product) return null;

  const itemTotal = product.price * currentQuantity;

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="w-20 h-20 bg-muted rounded overflow-hidden shrink-0">
            {product.images.length > 0 ? (
              <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                No image
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{product.name}</h3>
            <p className="text-sm text-muted-foreground">₹{product.price.toFixed(2)} each</p>
            <p className="text-xs text-muted-foreground mt-1">
              {product.stock.toString()} available
            </p>
            <div className="mt-2 flex items-center gap-4">
              <CartQuantityControls
                quantity={currentQuantity}
                onIncrease={handleIncrease}
                onDecrease={handleDecrease}
                disabled={pendingAction !== null}
                isIncreasing={pendingAction === 'increase'}
                isDecreasing={pendingAction === 'decrease'}
                disableIncrease={isAtMaxStock}
              />
              <p className="font-semibold">₹{itemTotal.toFixed(2)}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRemove}
            disabled={pendingAction === 'remove'}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function useCartProducts(cart: Array<{ productId: string; quantity: bigint }>) {
  // Call hooks at top level for all cart items
  const productQueries = cart.map(item => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { data: product } = useGetProduct(item.productId);
    return { productId: item.productId, quantity: item.quantity, product };
  });

  return productQueries;
}

export default function CartPage() {
  const navigate = useNavigate();
  const { data: cart = [], isLoading } = useGetCart();

  // Fetch all products for cart items at top level
  const cartWithProducts = useCartProducts(cart);

  // Filter out items without loaded products
  const loadedCartItems = cartWithProducts.filter(item => item.product !== undefined) as Array<{
    productId: string;
    quantity: bigint;
    product: Detail;
  }>;

  if (isLoading) {
    return <div className="text-center py-12">Loading cart...</div>;
  }

  if (cart.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add some products to get started"
        action={{
          label: 'Browse Products',
          onClick: () => navigate({ to: '/marketplace' }),
        }}
      />
    );
  }

  const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  // Calculate cart totals
  const cartTotals = calculateCartTotals(
    loadedCartItems.map(item => ({
      quantity: Number(item.quantity),
      product: item.product,
    }))
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {cart.map(item => (
            <CartItemRow key={item.productId} {...item} />
          ))}
        </div>

        <div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-xl font-semibold">Order Summary</h2>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Items</span>
                  <span>{totalItems}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Distinct Products</span>
                  <span>{cart.length}</span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t">
                  <span className="text-muted-foreground">Total MRP (before discount)</span>
                  <span className="font-medium">{formatINR(cartTotals.totalMRP)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Discount</span>
                  <span className="font-medium text-green-600">
                    {cartTotals.totalDiscount > 0 ? `- ${formatINR(cartTotals.totalDiscount)}` : '—'}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Discount %</span>
                  <span className="font-medium text-green-600">
                    {cartTotals.totalDiscountPercent !== null
                      ? `${cartTotals.totalDiscountPercent.toFixed(1)}%`
                      : '—'}
                  </span>
                </div>
              </div>
              <Button className="w-full" size="lg" onClick={() => navigate({ to: '/checkout' })}>
                Proceed to Checkout
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
