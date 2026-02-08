import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetCart, useCreateOrder, useGetProduct } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import InlineError from '../../components/common/InlineError';
import { calculateCartTotals, formatINR } from '../../utils/pricing';
import type { Detail } from '../../backend';

function CartItemSummary({ productId, quantity }: { productId: string; quantity: bigint }) {
  const { data: product } = useGetProduct(productId);

  if (!product) return null;

  const itemTotal = product.price * Number(quantity);

  return (
    <div className="flex justify-between items-center">
      <div>
        <p className="font-medium">{product.name}</p>
        <p className="text-sm text-muted-foreground">Qty: {quantity.toString()}</p>
      </div>
      <p className="font-semibold">₹{itemTotal.toFixed(2)}</p>
    </div>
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

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { data: cart = [] } = useGetCart();
  const createOrder = useCreateOrder();
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCharge, setDeliveryCharge] = useState('0');
  const [taxes, setTaxes] = useState('0');
  const [error, setError] = useState('');
  const [deliveryChargeError, setDeliveryChargeError] = useState('');

  // Fetch all products for cart items at top level
  const cartWithProducts = useCartProducts(cart);

  // Filter out items without loaded products
  const loadedCartItems = cartWithProducts.filter(item => item.product !== undefined) as Array<{
    productId: string;
    quantity: bigint;
    product: Detail;
  }>;

  // Calculate cart totals
  const cartTotals = calculateCartTotals(
    loadedCartItems.map(item => ({
      quantity: Number(item.quantity),
      product: item.product,
    }))
  );

  const deliveryChargeNum = parseFloat(deliveryCharge) || 0;
  const taxesNum = parseFloat(taxes) || 0;
  const totalPrice = cartTotals.totalMRP - cartTotals.totalDiscount;
  const finalPayable = totalPrice + deliveryChargeNum + taxesNum;

  const handleDeliveryChargeChange = (value: string) => {
    setDeliveryCharge(value);
    setDeliveryChargeError('');

    const num = parseFloat(value);
    if (value !== '' && (isNaN(num) || num < 0)) {
      setDeliveryChargeError('Delivery charge cannot be negative');
    }
  };

  const handlePlaceOrder = async () => {
    setError('');

    if (!deliveryAddress.trim()) {
      setError('Please enter a delivery address');
      return;
    }

    if (cart.length === 0) {
      setError('Your cart is empty');
      return;
    }

    const deliveryChargeNum = parseFloat(deliveryCharge);
    if (isNaN(deliveryChargeNum) || deliveryChargeNum < 0) {
      setDeliveryChargeError('Please enter a valid delivery charge (0 or greater)');
      return;
    }

    const taxesNum = parseFloat(taxes) || 0;

    try {
      // Place order for the first item (simplified for MVP)
      const firstItem = cart[0];
      const orderId = await createOrder.mutateAsync({
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        deliveryCharge: deliveryChargeNum,
        taxes: taxesNum,
      });
      toast.success('Order placed successfully!');
      navigate({ to: '/order-confirmation/$orderId', params: { orderId } });
    } catch (error: any) {
      setError(error.message || 'Failed to place order');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Checkout</h1>
        <InlineError message="Your cart is empty" />
        <Button onClick={() => navigate({ to: '/marketplace' })}>
          Browse Products
        </Button>
      </div>
    );
  }

  const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity), 0);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold">Checkout</h1>

      <Card>
        <CardHeader>
          <CardTitle>Delivery Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Delivery Address *</Label>
            <Textarea
              id="address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Enter your complete delivery address"
              rows={4}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3 pb-4 border-b">
            {cart.map(item => (
              <CartItemSummary key={item.productId} productId={item.productId} quantity={item.quantity} />
            ))}
          </div>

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

            <div className="pt-3 border-t space-y-3">
              <div className="space-y-2">
                <Label htmlFor="deliveryCharge">Delivery Charge (₹)</Label>
                <Input
                  id="deliveryCharge"
                  type="number"
                  min="0"
                  step="0.01"
                  value={deliveryCharge}
                  onChange={(e) => handleDeliveryChargeChange(e.target.value)}
                  placeholder="0.00"
                />
                {deliveryChargeError && (
                  <p className="text-sm text-destructive">{deliveryChargeError}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="taxes">Taxes (₹) - Placeholder</Label>
                <Input
                  id="taxes"
                  type="number"
                  min="0"
                  step="0.01"
                  value={taxes}
                  onChange={(e) => setTaxes(e.target.value)}
                  placeholder="0.00"
                  disabled
                />
                <p className="text-xs text-muted-foreground">Tax calculation coming soon</p>
              </div>
            </div>

            <div className="flex justify-between text-lg font-bold pt-3 border-t">
              <span>Final Payable Amount</span>
              <span>{formatINR(finalPayable)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && <InlineError message={error} />}

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => navigate({ to: '/cart' })} className="flex-1">
          Back to Cart
        </Button>
        <Button
          onClick={handlePlaceOrder}
          disabled={createOrder.isPending || !!deliveryChargeError}
          className="flex-1"
        >
          {createOrder.isPending ? 'Placing Order...' : 'Place Order'}
        </Button>
      </div>
    </div>
  );
}
