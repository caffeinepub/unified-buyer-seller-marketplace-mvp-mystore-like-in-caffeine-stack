import { Button } from '@/components/ui/button';
import { Minus, Plus } from 'lucide-react';

interface CartQuantityControlsProps {
  quantity: number;
  onIncrease: () => void;
  onDecrease: () => void;
  disabled?: boolean;
  isIncreasing?: boolean;
  isDecreasing?: boolean;
  disableIncrease?: boolean;
  disableDecrease?: boolean;
}

export default function CartQuantityControls({
  quantity,
  onIncrease,
  onDecrease,
  disabled = false,
  isIncreasing = false,
  isDecreasing = false,
  disableIncrease = false,
  disableDecrease = false,
}: CartQuantityControlsProps) {
  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={onDecrease}
        disabled={disabled || isDecreasing || disableDecrease}
      >
        <Minus className="h-3 w-3" />
      </Button>
      <span className="w-8 text-center font-medium">{quantity}</span>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8"
        onClick={onIncrease}
        disabled={disabled || isIncreasing || disableIncrease}
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  );
}
