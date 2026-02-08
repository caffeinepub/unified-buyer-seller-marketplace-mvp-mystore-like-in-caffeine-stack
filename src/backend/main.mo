import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";


import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";


actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  type ProductId = Text;
  type OrderId = Text;
  type ProductCategory = Text;
  type ProductImage = Text;

  public type UserProfile = {
    name : Text;
    activeRole : { #Buyer; #Seller };
    storeProfile : ?{
      storeName : Text;
      storeDescription : Text;
    };
  };

  public type OrderStatus = {
    #Pending;
    #Confirmed;
    #Shipped;
    #Delivered;
    #Cancelled;
  };

  module Product {
    public type Detail = {
      id : ProductId;
      name : Text;
      description : Text;
      price : Float;
      stock : Nat;
      category : ProductCategory;
      images : [ProductImage];
      seller : Principal;
      published : Bool;
      mrp : ?Float; // Optional MRP field
    };

    public func compare(p1 : Detail, p2 : Detail) : Order.Order {
      Text.compare(p1.name, p2.name);
    };
  };

  public type CartItem = {
    productId : ProductId;
    quantity : Nat;
  };

  public type OrderDetail = {
    id : OrderId;
    buyer : Principal;
    seller : Principal;
    productId : ProductId;
    productName : Text;
    quantity : Nat;
    totalPrice : Float;
    status : OrderStatus;
    createdAt : Int;
    deliveryCharge : Float;
    taxes : Float;
  };

  module OrderModule {
    public func compare(o1 : OrderDetail, o2 : OrderDetail) : Order.Order {
      Text.compare(o1.id, o2.id);
    };
  };

  // Actor State
  let profiles = Map.empty<Principal, UserProfile>();
  let products = Map.empty<ProductId, Product.Detail>();
  let orders = Map.empty<OrderId, OrderDetail>();
  let carts = Map.empty<Principal, [CartItem]>();
  var nextOrderId : Nat = 0;
  var nextProductId : Nat = 0;

  // Required Profile Management Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  // Additional Profile Management
  public shared ({ caller }) func createProfile(
    name : Text,
    activeRole : { #Buyer; #Seller },
    storeProfile : ?{ storeName : Text; storeDescription : Text }
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    if (profiles.containsKey(caller)) {
      Runtime.trap("Profile already exists");
    };
    let profile : UserProfile = {
      name;
      activeRole;
      storeProfile;
    };
    profiles.add(caller, profile);
  };

  public shared ({ caller }) func updateProfile(
    name : Text,
    activeRole : { #Buyer; #Seller },
    storeProfile : ?{ storeName : Text; storeDescription : Text }
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    if (not profiles.containsKey(caller)) {
      Runtime.trap("Profile does not exist");
    };
    let profile : UserProfile = {
      name;
      activeRole;
      storeProfile;
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getProfile(user : Principal) : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (profiles.get(user)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getCallerProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) { profile };
    };
  };

  // Helper function to check if user is a seller
  private func isSeller(user : Principal) : Bool {
    switch (profiles.get(user)) {
      case (null) { false };
      case (?profile) {
        switch (profile.activeRole) {
          case (#Seller) { true };
          case (_) { false };
        };
      };
    };
  };

  // Helper function to check if user is a buyer
  private func isBuyer(user : Principal) : Bool {
    switch (profiles.get(user)) {
      case (null) { false };
      case (?profile) {
        switch (profile.activeRole) {
          case (#Buyer) { true };
          case (_) { false };
        };
      };
    };
  };

  // Product Management with MRP support
  public shared ({ caller }) func createProduct(
    name : Text,
    description : Text,
    price : Float,
    stock : Nat,
    category : ProductCategory,
    images : [ProductImage],
    mrp : ?Float, // Optional MRP field
  ) : async ProductId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create products");
    };
    if (not isSeller(caller)) {
      Runtime.trap("Unauthorized: Only sellers can create products");
    };

    let productId = "product_" # nextProductId.toText();
    nextProductId += 1;

    let product : Product.Detail = {
      id = productId;
      name;
      description;
      price;
      stock;
      category;
      images;
      seller = caller;
      published = false;
      mrp;
    };
    products.add(productId, product);
    productId;
  };

  public shared ({ caller }) func updateProduct(
    id : ProductId,
    name : Text,
    description : Text,
    price : Float,
    stock : Nat,
    category : ProductCategory,
    images : [ProductImage],
    mrp : ?Float, // Optional MRP field
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        if (product.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the product owner can update this product");
        };
        let updatedProduct : Product.Detail = {
          id;
          name;
          description;
          price;
          stock;
          category;
          images;
          seller = product.seller;
          published = product.published;
          mrp;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func publishProduct(id : ProductId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can publish products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        if (product.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the product owner can publish this product");
        };
        let updatedProduct : Product.Detail = {
          id = product.id;
          name = product.name;
          description = product.description;
          price = product.price;
          stock = product.stock;
          category = product.category;
          images = product.images;
          seller = product.seller;
          published = true;
          mrp = product.mrp;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func unpublishProduct(id : ProductId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unpublish products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        if (product.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the product owner can unpublish this product");
        };
        let updatedProduct : Product.Detail = {
          id = product.id;
          name = product.name;
          description = product.description;
          price = product.price;
          stock = product.stock;
          category = product.category;
          images = product.images;
          seller = product.seller;
          published = false;
          mrp = product.mrp;
        };
        products.add(id, updatedProduct);
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : ProductId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete products");
    };

    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        if (product.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the product owner can delete this product");
        };
        products.remove(id);
      };
    };
  };

  public query ({ caller }) func getProduct(id : ProductId) : async Product.Detail {
    // Anyone can view products (including guests)
    switch (products.get(id)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func getAllProducts() : async [Product.Detail] {
    // Anyone can view published products (including guests)
    let allProducts = products.values().toArray();
    allProducts.filter<Product.Detail>(func(p) { p.published });
  };

  public query ({ caller }) func getSellerProducts() : async [Product.Detail] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view seller products");
    };
    if (not isSeller(caller)) {
      Runtime.trap("Unauthorized: Only sellers can view their products");
    };

    let allProducts = products.values().toArray();
    allProducts.filter<Product.Detail>(func(p) { p.seller == caller });
  };

  public query ({ caller }) func searchProducts(keyword : Text, category : ?ProductCategory) : async [Product.Detail] {
    // Anyone can search products (including guests)
    let allProducts = products.values().toArray();
    let publishedProducts = allProducts.filter(func(p) { p.published });

    let keywordFiltered = if (keyword == "") {
      publishedProducts;
    } else {
      publishedProducts.filter(func(p) {
        p.name.contains(#text keyword) or p.description.contains(#text keyword);
      });
    };

    switch (category) {
      case (null) { keywordFiltered };
      case (?cat) {
        keywordFiltered.filter<Product.Detail>(func(p) { p.category == cat });
      };
    };
  };

  // Returns normalized cart (single line per product)
  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };

    // Retrieve and normalize cart
    let cart = switch (carts.get(caller)) {
      case (null) { [] };
      case (?cart) { normalizeCart(cart) };
    };

    // Clamp cart items to available stock
    cart.map(
      func(item) {
        switch (products.get(item.productId)) {
          case (null) { item }; // Keep item as-is if product not found
          case (?product) {
            if (item.quantity > product.stock) {
              { productId = item.productId; quantity = product.stock };
            } else { item };
          };
        };
      }
    );
  };

  // Helper to sum quantities for the same product
  func normalizeCart(cart : [CartItem]) : [CartItem] {
    let merged = Map.empty<Text, Nat>();

    for (item in cart.values()) {
      switch (merged.get(item.productId)) {
        case (null) { merged.add(item.productId, item.quantity) };
        case (?existing) {
          merged.add(item.productId, existing + item.quantity);
        };
      };
    };

    merged.toArray().map(
      func((productId, quantity)) { { productId; quantity } }
    );
  };

  public shared ({ caller }) func addToCart(productId : ProductId, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };

    if (quantity < 1) { Runtime.trap("Quantity must be at least 1") };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        if (not product.published) {
          Runtime.trap("Product is not available");
        };

        let normalized = switch (carts.get(caller)) {
          case (null) { [] };
          case (?cart) { normalizeCart(cart) };
        };

        // Get existing quantity if present
        var existing : Nat = 0;
        let rest = normalized.filter(func(item) {
          if (item.productId == productId) {
            existing := item.quantity;
            false;
          } else { true };
        });

        // Add/update/reduce item, clamp to available stock
        let finalQuantity = existing + quantity;
        let clampedQuantity = if (finalQuantity > product.stock) {
          product.stock;
        } else { finalQuantity };

        if (clampedQuantity < 1) {
          if (existing == 0) { Runtime.trap("Cannot reduce non-existing item") };
          if (rest.size() == 0) {
            carts.add(caller, []);
          } else {
            carts.add(caller, rest);
          };
        } else {
          let newItem : CartItem = { productId; quantity = clampedQuantity };
          let updatedCart = rest.concat([newItem]);
          carts.add(caller, updatedCart);
        };
      };
    };
  };

  public shared ({ caller }) func removeFromCart(productId : ProductId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };

    switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?cart) {
        let normalized = normalizeCart(cart);
        let removed = normalized.filter(func(item) { item.productId != productId });
        carts.add(caller, removed);
      };
    };
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };

    carts.add(caller, []);
  };

  public shared ({ caller }) func setCartItemQuantity(productId : ProductId, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can change cart item quantities");
    };

    if (quantity > 30) { Runtime.trap("Not allowed to set quantity higher than 30") };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        // Clamp quantity to available stock
        let clampedQuantity = if (quantity > product.stock) {
          product.stock;
        } else { quantity };

        let currentCart = switch (carts.get(caller)) {
          case (null) { [] };
          case (?cart) { normalizeCart(cart) };
        };

        // Remove existing entry if present
        let updatedCart = currentCart.filter(func(item) {
          item.productId != productId
        });

        // Only add non-zero quantities
        if (clampedQuantity > 0) {
          let newItem : CartItem = { productId; quantity = clampedQuantity };
          carts.add(caller, updatedCart.concat([newItem]));
        } else {
          carts.add(caller, updatedCart); // Just store the filtered array
        };
      };
    };
  };

  // Order Management
  public shared ({ caller }) func createOrder(
    productId : ProductId,
    quantity : Nat,
    deliveryCharge : Float,
    taxes : Float
  ) : async OrderId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create orders");
    };

    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) {
        if (not product.published) {
          Runtime.trap("Product is not available");
        };
        if (quantity > product.stock) {
          Runtime.trap("Insufficient stock");
        };
        if (product.seller == caller) {
          Runtime.trap("Cannot order your own product");
        };

        let orderId = "order_" # nextOrderId.toText();
        nextOrderId += 1;

        let order : OrderDetail = {
          id = orderId;
          buyer = caller;
          seller = product.seller;
          productId;
          productName = product.name;
          quantity;
          totalPrice = product.price * quantity.toFloat();
          status = #Pending;
          createdAt = 0; // Should use Time.now() in production
          deliveryCharge;
          taxes;
        };
        orders.add(orderId, order);

        // Update product stock
        let updatedProduct : Product.Detail = {
          id = product.id;
          name = product.name;
          description = product.description;
          price = product.price;
          stock = product.stock - quantity;
          category = product.category;
          images = product.images;
          seller = product.seller;
          published = product.published;
          mrp = product.mrp;
        };
        products.add(productId, updatedProduct);

        orderId;
      };
    };
  };

  public shared ({ caller }) func updateOrderStatus(orderId : OrderId, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update order status");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        // Only seller or admin can update order status
        if (order.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the seller can update order status");
        };

        let updatedOrder : OrderDetail = {
          id = order.id;
          buyer = order.buyer;
          seller = order.seller;
          productId = order.productId;
          productName = order.productName;
          quantity = order.quantity;
          totalPrice = order.totalPrice;
          status;
          createdAt = order.createdAt;
          deliveryCharge = order.deliveryCharge;
          taxes = order.taxes;
        };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public shared ({ caller }) func cancelOrder(orderId : OrderId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel orders");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        // Only buyer or admin can cancel the order
        if (order.buyer != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the buyer can cancel this order");
        };

        // Can only cancel before shipment
        switch (order.status) {
          case (#Shipped or #Delivered) {
            Runtime.trap("Cannot cancel order after shipment");
          };
          case (#Cancelled) {
            Runtime.trap("Order is already cancelled");
          };
          case (_) {
            let updatedOrder : OrderDetail = {
              id = order.id;
              buyer = order.buyer;
              seller = order.seller;
              productId = order.productId;
              productName = order.productName;
              quantity = order.quantity;
              totalPrice = order.totalPrice;
              status = #Cancelled;
              createdAt = order.createdAt;
              deliveryCharge = order.deliveryCharge;
              taxes = order.taxes;
            };
            orders.add(orderId, updatedOrder);

            // Restore product stock
            switch (products.get(order.productId)) {
              case (null) { /* Product deleted, ignore */ };
              case (?product) {
                let updatedProduct : Product.Detail = {
                  id = product.id;
                  name = product.name;
                  description = product.description;
                  price = product.price;
                  stock = product.stock + order.quantity;
                  category = product.category;
                  images = product.images;
                  seller = product.seller;
                  published = product.published;
                  mrp = product.mrp;
                };
                products.add(order.productId, updatedProduct);
              };
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getOrder(orderId : OrderId) : async OrderDetail {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order does not exist") };
      case (?order) {
        // Only buyer, seller, or admin can view the order
        if (order.buyer != caller and order.seller != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        order;
      };
    };
  };

  public query ({ caller }) func getBuyerOrders() : async [OrderDetail] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let allOrders = orders.values().toArray();
    allOrders.filter<OrderDetail>(func(o) { o.buyer == caller });
  };

  public query ({ caller }) func getSellerOrders() : async [OrderDetail] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };

    let allOrders = orders.values().toArray();
    allOrders.filter<OrderDetail>(func(o) { o.seller == caller });
  };
};
