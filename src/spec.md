# Specification

## Summary
**Goal:** Make Buyer Marketplace and Seller Console product cards more compact by tightening spacing, while preserving the existing layout, elements, and actions.

**Planned changes:**
- Update Buyer Marketplace product card spacing in `frontend/src/pages/buyer/MarketplacePage.tsx` by reducing padding/margins/gaps and overall vertical space without changing structure or behavior.
- Update Seller Console product card spacing in `frontend/src/pages/seller/ProductsPage.tsx` by reducing padding/margins/gaps and overall vertical space without changing structure, badges, or actions.

**User-visible outcome:** Product cards in both the Buyer Marketplace and Seller Products pages look tighter/more compact in grid and list views, while all current actions (e.g., View Details, Add to Cart/quantity controls, Edit, publish/unpublish/delete) continue working the same.
