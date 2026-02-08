import { useNavigate } from '@tanstack/react-router';
import { useGetSellerProducts, usePublishProduct, useUnpublishProduct, useDeleteProduct } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, MoreVertical, Edit, Eye, EyeOff, Trash2 } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useState } from 'react';
import { calculateDiscountPercentage } from '../../utils/pricing';

export default function ProductsPage() {
  const navigate = useNavigate();
  const { data: products = [], isLoading } = useGetSellerProducts();
  const publishProduct = usePublishProduct();
  const unpublishProduct = useUnpublishProduct();
  const deleteProduct = useDeleteProduct();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const handlePublish = async (productId: string) => {
    try {
      await publishProduct.mutateAsync(productId);
      toast.success('Product published');
    } catch (error: any) {
      toast.error(error.message || 'Failed to publish product');
    }
  };

  const handleUnpublish = async (productId: string) => {
    try {
      await unpublishProduct.mutateAsync(productId);
      toast.success('Product unpublished');
    } catch (error: any) {
      toast.error(error.message || 'Failed to unpublish product');
    }
  };

  const handleDeleteClick = (productId: string) => {
    setProductToDelete(productId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;
    try {
      await deleteProduct.mutateAsync(productToDelete);
      toast.success('Product deleted');
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete product');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading products...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Products</h1>
        <Button onClick={() => navigate({ to: '/seller/products/new' })}>
          <Plus className="mr-2 h-4 w-4" />
          Add Product
        </Button>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Create your first product to start selling"
          action={{
            label: 'Add Product',
            onClick: () => navigate({ to: '/seller/products/new' }),
          }}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => {
            const discount = calculateDiscountPercentage(product.mrp, product.price);
            const hasMrp = product.mrp && product.mrp > product.price;

            return (
              <Card key={product.id} className="overflow-hidden">
                <div className="aspect-square bg-muted relative">
                  {product.images.length > 0 ? (
                    <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      No image
                    </div>
                  )}
                  <div className="absolute top-2 right-2 flex gap-2">
                    <Badge variant={product.published ? 'default' : 'secondary'}>
                      {product.published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                </div>
                <CardContent className="pt-2 pb-3">
                  <h3 className="font-semibold line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">{product.description}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold">₹{product.price.toFixed(2)}</span>
                      {hasMrp && (
                        <>
                          <span className="text-sm text-muted-foreground line-through">
                            ₹{product.mrp!.toFixed(2)}
                          </span>
                          {discount && (
                            <Badge variant="secondary" className="text-xs">
                              {discount}% off
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground mt-0.5">
                    Stock: {product.stock.toString()}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate({ to: '/seller/products/$productId', params: { productId: product.id } })}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {product.published ? (
                          <DropdownMenuItem onClick={() => handleUnpublish(product.id)}>
                            <EyeOff className="mr-2 h-4 w-4" />
                            Unpublish
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => handlePublish(product.id)}>
                            <Eye className="mr-2 h-4 w-4" />
                            Publish
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => handleDeleteClick(product.id)} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this product? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
