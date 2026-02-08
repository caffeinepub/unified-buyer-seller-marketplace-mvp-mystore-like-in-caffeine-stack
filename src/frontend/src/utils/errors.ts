export function normalizeError(error: unknown): string {
  if (typeof error === 'string') {
    return normalizeErrorMessage(error);
  }
  
  if (error instanceof Error) {
    return normalizeErrorMessage(error.message);
  }
  
  return 'An unexpected error occurred';
}

function normalizeErrorMessage(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('unauthorized') || lowerMessage.includes('not signed in')) {
    return 'You must be signed in to perform this action';
  }
  
  if (lowerMessage.includes('not found')) {
    return 'The requested item was not found';
  }
  
  if (lowerMessage.includes('validation') || lowerMessage.includes('invalid')) {
    return 'Please check your input and try again';
  }
  
  // Comprehensive stock-related error handling
  if (lowerMessage.includes('insufficient stock') || 
      lowerMessage.includes('low stock') || 
      lowerMessage.includes('not enough stock')) {
    return 'Insufficient stock available';
  }
  
  if (lowerMessage.includes('already exists')) {
    return 'This item already exists';
  }

  if (lowerMessage.includes('not allowed to set quantity higher than')) {
    return 'Maximum quantity limit reached';
  }

  if (lowerMessage.includes('product is not available')) {
    return 'This product is currently unavailable';
  }

  if (lowerMessage.includes('cannot reduce non-existing item')) {
    return 'Item not found in cart';
  }
  
  return message;
}
