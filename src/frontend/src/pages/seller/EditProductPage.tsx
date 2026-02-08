import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetProduct, useUpdateProduct } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import InlineError from '../../components/common/InlineError';
import { normalizeError } from '../../utils/errors';
import { validateMrp } from '../../utils/validation';
import { calculateDiscountPercentage, formatDiscount } from '../../utils/pricing';

export default function EditProductPage() {
  const navigate = useNavigate();
  const params = useParams({ from: '/authenticated/seller/products/$productId' });
  const productId = params.productId;

  const { data: product, isLoading: productLoading } = useGetProduct(productId);
  const updateProduct = useUpdateProduct();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description);
      setPrice(product.price.toString());
      setMrp(product.mrp ? product.mrp.toString() : '');
      setStock(product.stock.toString());
      setCategory(product.category);
      setImageUrl(product.images.length > 0 ? product.images[0] : '');
    }
  }, [product]);

  // Calculate discount percentage live
  const discount = useMemo(() => {
    const priceNum = parseFloat(price);
    const mrpNum = parseFloat(mrp);
    if (isNaN(priceNum) || isNaN(mrpNum)) return null;
    return calculateDiscountPercentage(mrpNum, priceNum);
  }, [price, mrp]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Product name is required');
      return;
    }

    if (!category.trim()) {
      setError('Category is required');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Price must be a positive number');
      return;
    }

    const stockNum = parseInt(stock);
    if (isNaN(stockNum) || stockNum < 0) {
      setError('Stock must be a non-negative number');
      return;
    }

    // Validate MRP if provided
    const mrpError = validateMrp(mrp, price);
    if (mrpError) {
      setError(mrpError);
      return;
    }

    const images = imageUrl.trim() ? [imageUrl.trim()] : [];
    const mrpNum = mrp.trim() ? parseFloat(mrp) : null;

    try {
      await updateProduct.mutateAsync({
        id: productId,
        name: name.trim(),
        description: description.trim(),
        price: priceNum,
        stock: BigInt(stockNum),
        category: category.trim(),
        images,
        mrp: mrpNum,
      });
      toast.success('Product updated successfully!');
      navigate({ to: '/seller/products' });
    } catch (err: any) {
      const errorMessage = normalizeError(err);
      setError(errorMessage);
    }
  };

  if (productLoading) {
    return <div className="text-center py-12">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => navigate({ to: '/seller/products' })}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
        <InlineError message="Product not found" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/seller/products' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Products
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Edit Product</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your product"
                rows={4}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Price (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mrp">MRP (₹)</Label>
                <Input
                  id="mrp"
                  type="number"
                  step="0.01"
                  min="0"
                  value={mrp}
                  onChange={(e) => setMrp(e.target.value)}
                  placeholder="0.00"
                />
                <p className="text-xs text-muted-foreground">Optional: Maximum Retail Price</p>
              </div>
            </div>

            {/* Live Discount Display */}
            {mrp.trim() && price.trim() && (
              <div className="p-3 bg-muted rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Discount</span>
                  <span className="text-lg font-bold text-primary">
                    {formatDiscount(discount)}
                  </span>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock *</Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Input
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Electronics, Clothing, Food"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
              {imageUrl && (
                <div className="mt-2 aspect-square max-w-xs bg-muted rounded overflow-hidden">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {error && <InlineError message={error} />}

            <div className="flex gap-4">
              <Button type="button" variant="outline" onClick={() => navigate({ to: '/seller/products' })} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={updateProduct.isPending} className="flex-1">
                {updateProduct.isPending ? 'Updating...' : 'Update Product'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
