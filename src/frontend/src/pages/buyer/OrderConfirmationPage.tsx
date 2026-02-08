import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetOrder } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import OrderStatusTimeline from '../../components/orders/OrderStatusTimeline';
import { formatINR } from '../../utils/pricing';

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ from: '/authenticated/order-confirmation/$orderId' });
  const navigate = useNavigate();
  const { data: order, isLoading } = useGetOrder(orderId);

  if (isLoading) {
    return <div className="text-center py-12">Loading order...</div>;
  }

  if (!order) {
    return <div className="text-center py-12">Order not found</div>;
  }

  const subtotal = order.totalPrice;
  const finalTotal = subtotal + order.deliveryCharge + order.taxes;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="border-green-500">
        <CardContent className="pt-6 text-center space-y-4">
          <div className="flex justify-center">
            <div className="bg-green-500 rounded-full p-3">
              <CheckCircle2 className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">Order Placed Successfully!</h1>
            <p className="text-muted-foreground">Order ID: {order.id}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Order Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
            <span className="text-muted-foreground">Total</span>
            <span className="font-bold text-lg">{formatINR(finalTotal)}</span>
          </div>
          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Status</p>
            <OrderStatusTimeline status={order.status} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => navigate({ to: '/marketplace' })} className="flex-1">
          Continue Shopping
        </Button>
        <Button onClick={() => navigate({ to: '/orders' })} className="flex-1">
          View All Orders
        </Button>
      </div>
    </div>
  );
}
