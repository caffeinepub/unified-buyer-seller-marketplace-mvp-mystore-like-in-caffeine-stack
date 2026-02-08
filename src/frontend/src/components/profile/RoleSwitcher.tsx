import { useUpdateProfile, useGetCallerUserProfile } from '../../hooks/useQueries';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Variant_Buyer_Seller } from '../../backend';
import { useNavigate } from '@tanstack/react-router';

export default function RoleSwitcher() {
  const { data: userProfile } = useGetCallerUserProfile();
  const updateProfile = useUpdateProfile();
  const navigate = useNavigate();

  if (!userProfile) return null;

  const handleRoleChange = async (newRole: string) => {
    try {
      await updateProfile.mutateAsync({
        name: userProfile.name,
        activeRole: newRole === 'Buyer' ? Variant_Buyer_Seller.Buyer : Variant_Buyer_Seller.Seller,
        storeProfile: userProfile.storeProfile || undefined,
      });
      toast.success(`Switched to ${newRole} mode`);
      navigate({ to: newRole === 'Buyer' ? '/marketplace' : '/seller' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to switch role');
    }
  };

  return (
    <Select value={userProfile.activeRole} onValueChange={handleRoleChange}>
      <SelectTrigger className="w-[140px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Buyer">Buyer</SelectItem>
        <SelectItem value="Seller">Seller</SelectItem>
      </SelectContent>
    </Select>
  );
}
