import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, Detail, CartItem, OrderDetail, OrderStatus, Variant_Buyer_Seller } from '../backend';

// Profile hooks
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useCreateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string; activeRole: Variant_Buyer_Seller; storeProfile?: { storeName: string; storeDescription: string } }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.createProfile(data.name, data.activeRole, data.storeProfile || null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string; activeRole: Variant_Buyer_Seller; storeProfile?: { storeName: string; storeDescription: string } }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateProfile(data.name, data.activeRole, data.storeProfile || null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetProfile(principal: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserProfile>({
    queryKey: ['profile', principal],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      const principalObj = await import('@dfinity/principal').then(m => m.Principal.fromText(principal));
      return actor.getProfile(principalObj);
    },
    enabled: !!actor && !actorFetching && !!principal,
  });
}

// Marketplace hooks
export function useGetAllProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Detail[]>({
    queryKey: ['products', 'all'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useSearchProducts(keyword: string, category: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Detail[]>({
    queryKey: ['products', 'search', keyword, category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchProducts(keyword, category);
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProduct(productId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Detail>({
    queryKey: ['product', productId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getProduct(productId);
    },
    enabled: !!actor && !actorFetching && !!productId,
  });
}

// Seller product hooks
export function useGetSellerProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Detail[]>({
    queryKey: ['products', 'seller'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSellerProducts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useCreateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { name: string; description: string; price: number; stock: bigint; category: string; images: string[]; mrp?: number | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProduct(data.name, data.description, data.price, data.stock, data.category, data.images, data.mrp ?? null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'seller'] });
      queryClient.invalidateQueries({ queryKey: ['products', 'all'] });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { id: string; name: string; description: string; price: number; stock: bigint; category: string; images: string[]; mrp?: number | null }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateProduct(data.id, data.name, data.description, data.price, data.stock, data.category, data.images, data.mrp ?? null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'seller'] });
      queryClient.invalidateQueries({ queryKey: ['products', 'all'] });
    },
  });
}

export function usePublishProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.publishProduct(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'seller'] });
      queryClient.invalidateQueries({ queryKey: ['products', 'all'] });
    },
  });
}

export function useUnpublishProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.unpublishProduct(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'seller'] });
      queryClient.invalidateQueries({ queryKey: ['products', 'all'] });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteProduct(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products', 'seller'] });
      queryClient.invalidateQueries({ queryKey: ['products', 'all'] });
    },
  });
}

// Cart hooks
export function useGetCart() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getCart();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddToCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { productId: string; quantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addToCart(data.productId, data.quantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useRemoveFromCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.removeFromCart(productId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useClearCart() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      await actor.clearCart();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

export function useSetCartItemQuantity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { productId: string; quantity: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.setCartItemQuantity(data.productId, data.quantity);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });
}

// Order hooks
export function useCreateOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { productId: string; quantity: bigint; deliveryCharge: number; taxes: number }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createOrder(data.productId, data.quantity, data.deliveryCharge, data.taxes);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useGetOrder(orderId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<OrderDetail>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getOrder(orderId);
    },
    enabled: !!actor && !actorFetching && !!orderId,
  });
}

export function useGetBuyerOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<OrderDetail[]>({
    queryKey: ['orders', 'buyer'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getBuyerOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetSellerOrders() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<OrderDetail[]>({
    queryKey: ['orders', 'seller'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSellerOrders();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { orderId: string; status: OrderStatus }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateOrderStatus(data.orderId, data.status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order'] });
    },
  });
}

export function useCancelOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.cancelOrder(orderId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order'] });
    },
  });
}
