import { useState } from 'react';
import { useCreateProfile } from '../../hooks/useQueries';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Variant_Buyer_Seller } from '../../backend';

export default function ProfileSetupDialog() {
  const [name, setName] = useState('');
  const [role, setRole] = useState<'Buyer' | 'Seller'>('Buyer');
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const createProfile = useCreateProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    if (role === 'Seller' && !storeName.trim()) {
      toast.error('Please enter your store name');
      return;
    }

    try {
      await createProfile.mutateAsync({
        name: name.trim(),
        activeRole: role === 'Buyer' ? Variant_Buyer_Seller.Buyer : Variant_Buyer_Seller.Seller,
        storeProfile: role === 'Seller' ? {
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
        } : undefined,
      });
      toast.success('Profile created successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create profile');
    }
  };

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Welcome to MyStore!</DialogTitle>
          <DialogDescription>
            Let's set up your profile to get started.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Your Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>I want to *</Label>
            <RadioGroup value={role} onValueChange={(v) => setRole(v as 'Buyer' | 'Seller')}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Buyer" id="buyer" />
                <Label htmlFor="buyer" className="font-normal cursor-pointer">
                  Buy products (Buyer)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Seller" id="seller" />
                <Label htmlFor="seller" className="font-normal cursor-pointer">
                  Sell products (Seller)
                </Label>
              </div>
            </RadioGroup>
          </div>

          {role === 'Seller' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name *</Label>
                <Input
                  id="storeName"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Enter your store name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeDescription">Store Description</Label>
                <Textarea
                  id="storeDescription"
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="Tell buyers about your store"
                  rows={3}
                />
              </div>
            </>
          )}

          <Button type="submit" className="w-full" disabled={createProfile.isPending}>
            {createProfile.isPending ? 'Creating...' : 'Get Started'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
