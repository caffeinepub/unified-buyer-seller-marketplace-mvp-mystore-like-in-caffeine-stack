import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetOrder, useUpdateOrderStatus, useCancelOrder, useGetCallerUserProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import OrderStatusTimeline from '../../components/orders/OrderStatusTimeline';
import { OrderStatus } from '../../backend';
import { toast } from 'sonner';
import { useState } from 'react';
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
import { formatINR } from '../../utils/pricing';

export default function OrderDetailPage() {
  const { orderId } = useParams({ from: '/authenticated/orders/$orderId' });
  const navigate = useNavigate();
  const { data: order, isLoading } = useGetOrder(orderId);
  const { data: userProfile } = useGetCallerUserProfile();
  const updateOrderStatus = useUpdateOrderStatus();
  const cancelOrder = useCancelOrder();
  const [newStatus, setNewStatus] = useState<OrderStatus | ''>('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);

  const isSeller = userProfile?.activeRole === 'Seller';
  const isBuyer = userProfile?.activeRole === 'Buyer';

  const handleUpdateStatus = async () => {
    if (!newStatus || !order) return;
    try {
      await updateOrderStatus.mutateAsync({ orderId: order.id, status: newStatus });
      toast.success('Order status updated');
      setNewStatus('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    }
  };

  const handleCancelOrder = async () => {
    if (!order) return;
    try {
      await cancelOrder.mutateAsync(order.id);
      toast.success('Order cancelled');
      setCancelDialogOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to cancel order');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading order...</div>;
  }

  if (!order) {
    return <div className="text-center py-12">Order not found</div>;
  }

  const canCancel = isBuyer && order.status === OrderStatus.Pending;
  const canUpdateStatus = isSeller && order.status !== OrderStatus.Cancelled && order.status !== OrderStatus.Delivered;

  const subtotal = order.totalPrice;
  const finalTotal = subtotal + order.deliveryCharge + order.taxes;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/orders' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Orders
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Order ID</span>
            <span className="font-medium">{order.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Product</span>
            <span className="font-medium">{order.productName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Quantity</span>
            <span className="font-medium">{order.quantity.toString()}</span>
          </div>
          <div className="flex justify-between pt-2 border-t">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">{formatINR(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery Charge</span>
            <span className="font-medium">{formatINR(order.deliveryCharge)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Taxes</span>
            <span className="font-medium">{formatINR(order.taxes)}</span>
          </div>
          <div className="flex justify-between pt-2 border-t">
            <span className="text-muted-foreground">Total Price</span>
            <span className="font-bold text-lg">{formatINR(finalTotal)}</span>
          </div>
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Status</p>
            <OrderStatusTimeline status={order.status} />
          </div>
        </CardContent>
      </Card>

      {canUpdateStatus && (
        <Card>
          <CardHeader>
            <CardTitle>Update Order Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select value={newStatus} onValueChange={(v) => setNewStatus(v as OrderStatus)}>
              <SelectTrigger>
                <SelectValue placeholder="Select new status" />
              </SelectTrigger>
              <SelectContent>
                {order.status === OrderStatus.Pending && (
                  <SelectItem value={OrderStatus.Confirmed}>Confirmed</SelectItem>
                )}
                {order.status === OrderStatus.Confirmed && (
                  <SelectItem value={OrderStatus.Shipped}>Shipped</SelectItem>
                )}
                {order.status === OrderStatus.Shipped && (
                  <SelectItem value={OrderStatus.Delivered}>Delivered</SelectItem>
                )}
              </SelectContent>
            </Select>
            <Button onClick={handleUpdateStatus} disabled={!newStatus || updateOrderStatus.isPending} className="w-full">
              {updateOrderStatus.isPending ? 'Updating...' : 'Update Status'}
            </Button>
          </CardContent>
        </Card>
      )}

      {canCancel && (
        <Button variant="destructive" onClick={() => setCancelDialogOpen(true)} className="w-full">
          Cancel Order
        </Button>
      )}

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this order? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, keep order</AlertDialogCancel>
            <AlertDialogAction onClick={handleCancelOrder}>Yes, cancel order</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
