import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Types
  public type Product = {
    id : Text;
    name : Text;
    description : Text;
    priceCents : Nat;
    productType : {
      #digital;
      #physical;
    };
    imageUrl : Text;
    inStock : Nat;
    category : Text;
    createdAt : Time.Time;
  };

  public type CartItem = {
    productId : Text;
    quantity : Nat;
  };

  public type OrderStatus = {
    #pending;
    #paid;
    #shipped;
    #delivered;
    #cancelled;
  };

  public type Order = {
    id : Text;
    user : Principal;
    items : [CartItem];
    totalCents : Nat;
    status : OrderStatus;
    createdAt : Time.Time;
    stripeSessionId : ?Text;
  };

  public type Cart = {
    items : [CartItem];
  };

  // State
  let products = Map.empty<Text, Product>();
  let carts = Map.empty<Principal, List.List<CartItem>>();
  let orders = Map.empty<Text, Order>();
  var nextOrderId = 1;

  var stripeConfig : ?Stripe.StripeConfiguration = null;
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper functions
  func getCartList(p : Principal) : List.List<CartItem> {
    switch (carts.get(p)) {
      case (?list) { list };
      case (null) {
        let newList = List.empty<CartItem>();
        carts.add(p, newList);
        newList;
      };
    };
  };

  func calculateCartTotal(items : [CartItem]) : Nat {
    var total = 0;
    for (item in items.values()) {
      switch (products.get(item.productId)) {
        case (?product) {
          total += product.priceCents * item.quantity;
        };
        case (null) {};
      };
    };
    total;
  };

  // Product management
  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray();
  };

  public shared ({ caller }) func addProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func updateProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(productId);
  };

  // Cart management
  public query ({ caller }) func getCart() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    let currentCart = getCartList(caller);
    currentCart.toArray();
  };

  public shared ({ caller }) func addToCart(productId : Text, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add to cart");
    };
    if (quantity == 0) {
      Runtime.trap("Quantity must be greater than 0");
    };

    let cartList = getCartList(caller);

    var found = false;
    let updatedItems = cartList.map<CartItem, CartItem>(func(item) { if (item.productId == productId) { found := true; { productId; quantity } } else { item } });

    if (not found) {
      updatedItems.add({ productId; quantity });
    };

    carts.add(caller, updatedItems);
  };

  public shared ({ caller }) func removeFromCart(productId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove from cart");
    };
    let currentCart = getCartList(caller);
    let filteredItems = currentCart.filter(func(item) { item.productId != productId });
    carts.add(caller, filteredItems);
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };
    carts.remove(caller);
  };

  // Order management
  public shared ({ caller }) func placeOrder() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };
    let cartItems = getCartList(caller).toArray();
    if (cartItems.size() == 0) {
      Runtime.trap("Cart is empty");
    };

    let total = calculateCartTotal(cartItems);

    let orderId = nextOrderId.toText();
    nextOrderId += 1;

    let order : Order = {
      id = orderId;
      user = caller;
      items = cartItems;
      totalCents = total;
      status = #pending;
      createdAt = Time.now();
      stripeSessionId = null;
    };

    orders.add(orderId, order);
    carts.remove(caller);

    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Text, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(orderId)) {
      case (?order) {
        let updatedOrder = { order with status };
        orders.add(orderId, updatedOrder);
      };
      case (null) { Runtime.trap("Order not found") };
    };
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };
    orders.values().toArray().filter(func(order) { order.user == caller });
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    orders.values().toArray();
  };

  // Stripe integration
  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set Stripe configuration");
    };
    stripeConfig := ?config;
  };

  public query func isStripeConfigured() : async Bool {
    stripeConfig != null;
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    let stripeConfigValue = switch (stripeConfig) {
      case (?config) { config };
      case (null) { Runtime.trap("Stripe not configured") };
    };
    await Stripe.getSessionStatus(stripeConfigValue, sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    let stripeConfigValue = switch (stripeConfig) {
      case (?config) { config };
      case (null) { Runtime.trap("Stripe not configured") };
    };
    await Stripe.createCheckoutSession(stripeConfigValue, caller, items, successUrl, cancelUrl, transform);
  };

  public query ({ caller }) func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // Seeding sample products
  public shared ({ caller }) func seedProducts() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can seed products");
    };

    let sampleProducts : [Product] = [
      {
        id = "1";
        name = "Daily Digital Planner";
        description = "Organize your day with templates for tasks, goals, and habits.";
        priceCents = 1999;
        productType = #digital;
        imageUrl = "https://example.com/daily-digital-planner.jpg";
        inStock = 1000;
        category = "digital";
        createdAt = Time.now();
      },
      {
        id = "2";
        name = "Leather Bound Journal";
        description = "Premium physical journal with high-quality paper";
        priceCents = 2999;
        productType = #physical;
        imageUrl = "https://example.com/leather-journal.jpg";
        inStock = 50;
        category = "physical";
        createdAt = Time.now();
      },
      {
        id = "3";
        name = "Weekly Wellness Planner";
        description = "Plan your week with a focus on health and mindfulness";
        priceCents = 1499;
        productType = #digital;
        imageUrl = "https://example.com/weekly-wellness.jpg";
        inStock = 1000;
        category = "digital";
        createdAt = Time.now();
      },
      {
        id = "4";
        name = "Pocket Travel Journal";
        description = "Compact journal for documenting your travel adventures";
        priceCents = 1299;
        productType = #physical;
        imageUrl = "https://example.com/travel-journal.jpg";
        inStock = 30;
        category = "physical";
        createdAt = Time.now();
      },
      {
        id = "5";
        name = "Ultimate Productivity Bundle";
        description = "Includes daily planner, habit tracker, and goal setting templates";
        priceCents = 3999;
        productType = #digital;
        imageUrl = "https://example.com/productivity-bundle.jpg";
        inStock = 1000;
        category = "digital";
        createdAt = Time.now();
      },
      {
        id = "6";
        name = "Gratitude & Mindset Journal";
        description = "Physical journal designed to cultivate gratitude and positive thinking";
        priceCents = 2499;
        productType = #physical;
        imageUrl = "https://example.com/gratitude-journal.jpg";
        inStock = 40;
        category = "physical";
        createdAt = Time.now();
      },
    ];

    for (product in sampleProducts.values()) {
      products.add(product.id, product);
    };
  };
};
