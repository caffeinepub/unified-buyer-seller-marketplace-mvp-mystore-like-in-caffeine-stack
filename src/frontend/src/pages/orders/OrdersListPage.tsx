import { useNavigate } from '@tanstack/react-router';
import { useGetCallerUserProfile, useGetBuyerOrders, useGetSellerOrders } from '../../hooks/useQueries';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EmptyState from '../../components/common/EmptyState';
import OrderStatusTimeline from '../../components/orders/OrderStatusTimeline';
import { OrderStatus } from '../../backend';

export default function OrdersListPage() {
  const navigate = useNavigate();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: buyerOrders = [], isLoading: buyerLoading } = useGetBuyerOrders();
  const { data: sellerOrders = [], isLoading: sellerLoading } = useGetSellerOrders();

  const isBuyer = userProfile?.activeRole === 'Buyer';
  const orders = isBuyer ? buyerOrders : sellerOrders;
  const isLoading = isBuyer ? buyerLoading : sellerLoading;

  const filterByStatus = (status: OrderStatus | 'all') => {
    if (status === 'all') return orders;
    return orders.filter(o => o.status === status);
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading orders...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{isBuyer ? 'My Orders' : 'Customer Orders'}</h1>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({orders.length})</TabsTrigger>
          <TabsTrigger value="Pending">Pending ({filterByStatus(OrderStatus.Pending).length})</TabsTrigger>
          <TabsTrigger value="Confirmed">Confirmed ({filterByStatus(OrderStatus.Confirmed).length})</TabsTrigger>
          <TabsTrigger value="Shipped">Shipped ({filterByStatus(OrderStatus.Shipped).length})</TabsTrigger>
          <TabsTrigger value="Delivered">Delivered ({filterByStatus(OrderStatus.Delivered).length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description={isBuyer ? "You haven't placed any orders" : "You haven't received any orders"}
            />
          ) : (
            <OrdersList orders={orders} navigate={navigate} />
          )}
        </TabsContent>

        {['Pending', 'Confirmed', 'Shipped', 'Delivered'].map(status => (
          <TabsContent key={status} value={status} className="space-y-4">
            {filterByStatus(status as OrderStatus).length === 0 ? (
              <EmptyState title={`No ${status.toLowerCase()} orders`} />
            ) : (
              <OrdersList orders={filterByStatus(status as OrderStatus)} navigate={navigate} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function OrdersList({ orders, navigate }: { orders: any[]; navigate: any }) {
  return (
    <div className="space-y-4">
      {orders.map(order => (
        <Card key={order.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate({ to: '/orders/$orderId', params: { orderId: order.id } })}>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold">{order.productName}</h3>
                  <Badge variant="outline" className="text-xs">#{order.id}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Quantity: {order.quantity.toString()} • Total: ₹{order.totalPrice.toFixed(2)}
                </p>
              </div>
              <OrderStatusTimeline status={order.status} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
