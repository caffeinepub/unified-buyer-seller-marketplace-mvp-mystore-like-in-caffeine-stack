import { useState, useEffect } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetProduct, useAddToCart, useGetProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ShoppingCart, Store, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import InlineError from '../../components/common/InlineError';
import { calculateDiscountPercentage } from '../../utils/pricing';

export default function ProductDetailPage() {
  const { productId } = useParams({ from: '/authenticated/product/$productId' });
  const navigate = useNavigate();
  const { data: product, isLoading, error } = useGetProduct(productId);
  const { data: sellerProfile } = useGetProfile(product?.seller.toString() || '');
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);

  const maxStock = product ? Number(product.stock) : 0;

  // Clamp quantity when product loads or stock changes
  useEffect(() => {
    if (product && quantity > maxStock) {
      setQuantity(Math.max(1, maxStock));
    }
  }, [product, maxStock]);

  const handleQuantityChange = (value: string) => {
    const parsed = parseInt(value);
    if (isNaN(parsed) || parsed < 1) {
      setQuantity(1);
    } else if (parsed > maxStock) {
      setQuantity(maxStock);
      toast.error('Quantity cannot exceed available stock');
    } else {
      setQuantity(parsed);
    }
  };

  const handleIncrease = () => {
    if (quantity < maxStock) {
      setQuantity(quantity + 1);
    } else {
      toast.error('Quantity cannot exceed available stock');
    }
  };

  const handleDecrease = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    
    if (quantity < 1) {
      toast.error('Quantity must be at least 1');
      return;
    }

    if (quantity > maxStock) {
      toast.error('Quantity exceeds available stock');
      return;
    }

    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: BigInt(quantity) });
      toast.success('Added to cart!');
      navigate({ to: '/cart' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading product...</div>;
  }

  if (error || !product) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate({ to: '/marketplace' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Marketplace
        </Button>
        <InlineError message="Product not found" />
      </div>
    );
  }

  const discount = calculateDiscountPercentage(product.mrp, product.price);
  const hasMrp = product.mrp && product.mrp > product.price;
  const isOutOfStock = product.stock === BigInt(0);

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/marketplace' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Marketplace
      </Button>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="aspect-square bg-muted rounded-lg overflow-hidden">
            {product.images.length > 0 ? (
              <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No image available
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(1, 5).map((img, idx) => (
                <div key={idx} className="aspect-square bg-muted rounded overflow-hidden">
                  <img src={img} alt={`${product.name} ${idx + 2}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-2 mb-4">
              <Badge>{product.category}</Badge>
              {isOutOfStock && (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>
            <div className="flex items-baseline gap-3">
              <p className="text-3xl font-bold text-primary">₹{product.price.toFixed(2)}</p>
              {hasMrp && (
                <>
                  <p className="text-xl text-muted-foreground line-through">
                    ₹{product.mrp!.toFixed(2)}
                  </p>
                  {discount && (
                    <Badge variant="secondary" className="text-sm">
                      {discount}% off
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Store className="h-4 w-4" />
                <span>Sold by: {sellerProfile?.storeProfile?.storeName || 'Store'}</span>
              </div>
              {sellerProfile?.storeProfile?.storeDescription && (
                <p className="text-sm mt-2">{sellerProfile.storeProfile.storeDescription}</p>
              )}
            </CardContent>
          </Card>

          <div>
            <h2 className="font-semibold mb-2">Description</h2>
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground mb-4">
              {product.stock.toString()} units available
            </p>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleDecrease}
                    disabled={isOutOfStock || quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    max={maxStock}
                    value={quantity}
                    onChange={(e) => handleQuantityChange(e.target.value)}
                    disabled={isOutOfStock}
                    className="text-center"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleIncrease}
                    disabled={isOutOfStock || quantity >= maxStock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Button
                className="w-full"
                size="lg"
                onClick={handleAddToCart}
                disabled={isOutOfStock || addToCart.isPending}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
