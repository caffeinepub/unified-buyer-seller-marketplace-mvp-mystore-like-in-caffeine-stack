import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetCallerUserProfile, useUpdateProfile } from '../../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import InlineError from '../../components/common/InlineError';

export default function StoreProfilePage() {
  const navigate = useNavigate();
  const { data: userProfile } = useGetCallerUserProfile();
  const updateProfile = useUpdateProfile();
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (userProfile?.storeProfile) {
      setStoreName(userProfile.storeProfile.storeName);
      setStoreDescription(userProfile.storeProfile.storeDescription);
    }
  }, [userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!storeName.trim()) {
      setError('Store name is required');
      return;
    }

    if (!userProfile) return;

    try {
      await updateProfile.mutateAsync({
        name: userProfile.name,
        activeRole: userProfile.activeRole,
        storeProfile: {
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
        },
      });
      toast.success('Store profile updated successfully!');
      navigate({ to: '/seller' });
    } catch (error: any) {
      setError(error.message || 'Failed to update store profile');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Button variant="ghost" onClick={() => navigate({ to: '/seller' })}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Console
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>Store Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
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
                rows={4}
              />
            </div>

            {error && <InlineError message={error} />}

            <div className="flex gap-4">
              <Button type="button" variant="outline" onClick={() => navigate({ to: '/seller' })} className="flex-1">
                Cancel
              </Button>
              <Button type="submit" disabled={updateProfile.isPending} className="flex-1">
                {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
