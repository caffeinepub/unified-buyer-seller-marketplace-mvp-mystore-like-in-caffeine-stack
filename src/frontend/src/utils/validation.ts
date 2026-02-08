export function validateRequired(value: string, fieldName: string): string | null {
  if (!value.trim()) {
    return `${fieldName} is required`;
  }
  return null;
}

export function validatePrice(value: string): string | null {
  const price = parseFloat(value);
  if (isNaN(price)) {
    return 'Price must be a valid number';
  }
  if (price <= 0) {
    return 'Price must be greater than 0';
  }
  return null;
}

export function validateStock(value: string): string | null {
  const stock = parseInt(value);
  if (isNaN(stock)) {
    return 'Stock must be a valid number';
  }
  if (stock < 0) {
    return 'Stock cannot be negative';
  }
  return null;
}

export function validateUrl(value: string): string | null {
  if (!value.trim()) {
    return null; // Optional field
  }
  
  try {
    new URL(value);
    return null;
  } catch {
    return 'Please enter a valid URL';
  }
}

/**
 * Validate MRP field (optional, but must be valid when provided)
 */
export function validateMrp(mrpValue: string, priceValue: string): string | null {
  // MRP is optional - empty is valid
  if (!mrpValue.trim()) {
    return null;
  }

  const mrp = parseFloat(mrpValue);
  if (isNaN(mrp)) {
    return 'MRP must be a valid number';
  }
  
  if (mrp <= 0) {
    return 'MRP must be greater than 0';
  }

  // If price is provided, MRP must be >= price
  if (priceValue.trim()) {
    const price = parseFloat(priceValue);
    if (!isNaN(price) && mrp < price) {
      return 'MRP must be greater than or equal to selling price';
    }
  }

  return null;
}
