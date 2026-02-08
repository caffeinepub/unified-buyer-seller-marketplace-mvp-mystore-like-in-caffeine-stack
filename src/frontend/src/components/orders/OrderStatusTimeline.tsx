import { OrderStatus } from '../../backend';
import { Badge } from '@/components/ui/badge';
import { Check, X, Package, Truck, CheckCircle2 } from 'lucide-react';

interface OrderStatusTimelineProps {
  status: OrderStatus;
}

const statusConfig = {
  [OrderStatus.Pending]: { label: 'Pending', icon: Package, color: 'bg-yellow-500' },
  [OrderStatus.Confirmed]: { label: 'Confirmed', icon: Check, color: 'bg-blue-500' },
  [OrderStatus.Shipped]: { label: 'Shipped', icon: Truck, color: 'bg-purple-500' },
  [OrderStatus.Delivered]: { label: 'Delivered', icon: CheckCircle2, color: 'bg-green-500' },
  [OrderStatus.Cancelled]: { label: 'Cancelled', icon: X, color: 'bg-red-500' },
};

export default function OrderStatusTimeline({ status }: OrderStatusTimelineProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2">
      <div className={`${config.color} rounded-full p-2`}>
        <Icon className="h-4 w-4 text-white" />
      </div>
      <Badge variant="outline">{config.label}</Badge>
    </div>
  );
}
