import { useCallback, useEffect, useMemo, useReducer } from 'react';
import toast from 'react-hot-toast';
import { createSeedState, loadPersistedState, persistState } from '../data/seedGenerator';
import { ALL_ORDER_STATUSES, ORDER_STATUS_FLOW } from '../utils/analytics';
import { getKolkataDateKey } from '../utils/formatters';
import { getAvailablePacks, getBaseUnit, getStockStatus, toBaseUnits } from '../utils/units';
import { StoreContext } from './contexts';

function makeOrderId(orders) {
  const dateKey = getKolkataDateKey(new Date()).replace(/-/g, '').slice(2); // YYMMDD
  const prefix = `NSB-${dateKey}-`;
  let maxSeq = 0;
  for (const o of orders) {
    if (String(o.id).startsWith(prefix)) {
      const seq = Number(String(o.id).slice(prefix.length));
      if (Number.isFinite(seq) && seq > maxSeq) maxSeq = seq;
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(4, '0')}`;
}

function storeReducer(state, action) {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const { productId, quantity = 1 } = action.payload;
      const product = state.products.find((p) => p.id === productId);
      if (!product || !product.available) return state;

      const maxPacks = getAvailablePacks(product.baseStock, product.unit);
      if (maxPacks <= 0) return state;

      const existing = state.cart.find((c) => c.productId === productId);
      const nextQty = Math.min(maxPacks, (existing?.quantity || 0) + quantity);
      const nextCart = existing
        ? state.cart.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c))
        : [...state.cart, { productId, quantity: nextQty }];

      return { ...state, cart: nextCart };
    }

    case 'UPDATE_CART_QTY': {
      const { productId, quantity } = action.payload;
      const product = state.products.find((p) => p.id === productId);
      if (!product) return state;

      const maxPacks = getAvailablePacks(product.baseStock, product.unit);
      if (quantity <= 0) {
        return { ...state, cart: state.cart.filter((c) => c.productId !== productId) };
      }
      const clamped = Math.min(maxPacks, Math.max(1, quantity));
      return {
        ...state,
        cart: state.cart.map((c) =>
          c.productId === productId ? { ...c, quantity: clamped } : c
        ),
      };
    }

    case 'REMOVE_FROM_CART': {
      return {
        ...state,
        cart: state.cart.filter((c) => c.productId !== action.payload.productId),
      };
    }

    case 'CLEAR_CART': {
      return { ...state, cart: [] };
    }

    case 'PLACE_ORDER': {
      const { order } = action.payload;
      const nowIso = new Date().toISOString();

      // Deduct stock safely and create movements
      const movements = [];
      const updatedProducts = state.products.map((p) => {
        const ordered = order.items.find((it) => it.productId === p.id);
        if (!ordered) return p;
        const deltaBase = toBaseUnits(ordered.quantity, p.unit);
        const nextBaseStock = Math.max(0, p.baseStock - deltaBase);
        movements.push({
          id: `MOV-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          type: 'Order Deduction',
          deltaBase: -deltaBase,
          unit: p.unit,
          resultingBaseStock: nextBaseStock,
          reason: `Order ${order.id} placed`,
          createdAt: nowIso,
        });
        return {
          ...p,
          baseStock: nextBaseStock,
          updatedAt: nowIso,
        };
      });

      // Upsert customer record
      const existingCustomer = state.customers.find(
        (c) => c.mobile === order.mobile || c.whatsapp === order.whatsapp
      );
      let customerId = existingCustomer?.id;
      let updatedCustomers;

      if (existingCustomer) {
        updatedCustomers = state.customers.map((c) =>
          c.id === existingCustomer.id
            ? {
                ...c,
                name: order.customerName,
                whatsapp: order.whatsapp,
                areaId: order.areaId,
                areaName: order.areaName,
                address: order.address,
                landmark: order.landmark,
                pincode: order.pincode,
              }
            : c
        );
      } else {
        customerId = `CUST-${String(state.customers.length + 1).padStart(4, '0')}`;
        updatedCustomers = [
          {
            id: customerId,
            name: order.customerName,
            mobile: order.mobile,
            whatsapp: order.whatsapp,
            areaId: order.areaId,
            areaName: order.areaName,
            address: order.address,
            landmark: order.landmark,
            pincode: order.pincode,
            createdAt: nowIso,
          },
          ...state.customers,
        ];
      }

      const finalOrder = {
        ...order,
        customerId,
        status: 'New',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const activity = {
        id: `ACT-${Date.now()}`,
        type: 'order',
        title: `New order ${finalOrder.id}`,
        description: `${finalOrder.customerName} · ${finalOrder.items.length} item(s)`,
        createdAt: nowIso,
      };

      return {
        ...state,
        products: updatedProducts,
        customers: updatedCustomers,
        orders: [finalOrder, ...state.orders],
        inventoryMovements: [...movements, ...state.inventoryMovements],
        activities: [activity, ...state.activities].slice(0, 40),
        cart: [],
      };
    }

    case 'UPDATE_ORDER_STATUS': {
      const { orderId, nextStatus } = action.payload;
      const target = state.orders.find((o) => o.id === orderId);
      if (!target || !ALL_ORDER_STATUSES.includes(nextStatus)) return state;
      if (target.status === 'Cancelled' || target.status === 'Delivered') return state;

      const nowIso = new Date().toISOString();
      let updatedProducts = state.products;
      const movements = [];

      if (nextStatus === 'Cancelled') {
        updatedProducts = state.products.map((p) => {
          const ordered = target.items.find((it) => it.productId === p.id);
          if (!ordered) return p;
          const restoreBase = toBaseUnits(ordered.quantity, p.unit);
          const nextBaseStock = p.baseStock + restoreBase;
          movements.push({
            id: `MOV-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId: p.id,
            productName: p.name,
            sku: p.sku,
            type: 'Cancellation Restore',
            deltaBase: restoreBase,
            unit: p.unit,
            resultingBaseStock: nextBaseStock,
            reason: `Order ${orderId} cancelled — stock restored`,
            createdAt: nowIso,
          });
          return {
            ...p,
            baseStock: nextBaseStock,
            updatedAt: nowIso,
          };
        });
      }

      const updatedOrders = state.orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus, updatedAt: nowIso } : o
      );

      const activity = {
        id: `ACT-${Date.now()}`,
        type: nextStatus === 'Cancelled' ? 'cancel' : 'status',
        title: `Order ${orderId} → ${nextStatus}`,
        description: `${target.customerName}`,
        createdAt: nowIso,
      };

      return {
        ...state,
        products: updatedProducts,
        orders: updatedOrders,
        inventoryMovements: [...movements, ...state.inventoryMovements],
        activities: [activity, ...state.activities].slice(0, 40),
      };
    }

    case 'UPSERT_PRODUCT': {
      const { product } = action.payload;
      const nowIso = new Date().toISOString();
      const exists = state.products.some((p) => p.id === product.id);
      const baseUnit = getBaseUnit(product.unit);

      if (exists) {
        const updatedProducts = state.products.map((p) =>
          p.id === product.id
            ? {
                ...p,
                ...product,
                baseUnit,
                baseStock: Math.max(0, Number(product.baseStock) || 0),
                minBaseStock: Math.max(0, Number(product.minBaseStock) || 0),
                updatedAt: nowIso,
              }
            : p
        );
        return {
          ...state,
          products: updatedProducts,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              type: 'product',
              title: `Updated ${product.name}`,
              description: `SKU ${product.sku}`,
              createdAt: nowIso,
            },
            ...state.activities,
          ].slice(0, 40),
        };
      }

      const newProd = {
        ...product,
        id: product.id || `prod-${Date.now()}`,
        baseUnit,
        baseStock: Math.max(0, Number(product.baseStock) || 0),
        minBaseStock: Math.max(0, Number(product.minBaseStock) || 0),
        updatedAt: nowIso,
      };

      const initMovement = {
        id: `MOV-${Date.now()}`,
        productId: newProd.id,
        productName: newProd.name,
        sku: newProd.sku,
        type: 'Stock In',
        deltaBase: newProd.baseStock,
        unit: newProd.unit,
        resultingBaseStock: newProd.baseStock,
        reason: 'Initial product opening stock',
        createdAt: nowIso,
      };

      return {
        ...state,
        products: [newProd, ...state.products],
        inventoryMovements: [initMovement, ...state.inventoryMovements],
        activities: [
          {
            id: `ACT-${Date.now()}`,
            type: 'product',
            title: `Added product ${newProd.name}`,
            description: `SKU ${newProd.sku}`,
            createdAt: nowIso,
          },
          ...state.activities,
        ].slice(0, 40),
      };
    }

    case 'DELETE_PRODUCT': {
      const { productId } = action.payload;
      const target = state.products.find((p) => p.id === productId);
      if (!target) return state;
      return {
        ...state,
        products: state.products.filter((p) => p.id !== productId),
        cart: state.cart.filter((c) => c.productId !== productId),
        activities: [
          {
            id: `ACT-${Date.now()}`,
            type: 'product',
            title: `Removed ${target.name}`,
            description: `SKU ${target.sku}`,
            createdAt: new Date().toISOString(),
          },
          ...state.activities,
        ].slice(0, 40),
      };
    }

    case 'ADJUST_INVENTORY': {
      const { productId, movementType, packsDelta, reason } = action.payload;
      const target = state.products.find((p) => p.id === productId);
      if (!target) return state;

      const signedPacks =
        movementType === 'Stock Out' ? -Math.abs(packsDelta) : packsDelta;
      const deltaBase = toBaseUnits(Math.abs(signedPacks), target.unit) * (signedPacks < 0 ? -1 : 1);
      const nextBaseStock = target.baseStock + deltaBase;
      if (nextBaseStock < 0) return state;

      const nowIso = new Date().toISOString();
      const movement = {
        id: `MOV-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        productId: target.id,
        productName: target.name,
        sku: target.sku,
        type: movementType,
        deltaBase,
        unit: target.unit,
        resultingBaseStock: nextBaseStock,
        reason: reason || `${movementType} by admin`,
        createdAt: nowIso,
      };

      return {
        ...state,
        products: state.products.map((p) =>
          p.id === productId ? { ...p, baseStock: nextBaseStock, updatedAt: nowIso } : p
        ),
        inventoryMovements: [movement, ...state.inventoryMovements],
        activities: [
          {
            id: `ACT-${Date.now()}`,
            type: 'inventory',
            title: `${movementType}: ${target.name}`,
            description: reason || 'Manual stock update',
            createdAt: nowIso,
          },
          ...state.activities,
        ].slice(0, 40),
      };
    }

    case 'UPDATE_MIN_STOCK': {
      const { productId, minPacks } = action.payload;
      const target = state.products.find((p) => p.id === productId);
      if (!target) return state;
      const minBaseStock = toBaseUnits(Math.max(0, minPacks), target.unit);
      return {
        ...state,
        products: state.products.map((p) =>
          p.id === productId
            ? { ...p, minBaseStock, updatedAt: new Date().toISOString() }
            : p
        ),
      };
    }

    case 'UPSERT_CATEGORY': {
      const { category } = action.payload;
      const exists = state.categories.some((c) => c.id === category.id);
      const nextCategories = exists
        ? state.categories.map((c) => (c.id === category.id ? { ...c, ...category } : c))
        : [...state.categories, { ...category, id: category.id || `cat-${Date.now()}` }];
      return { ...state, categories: nextCategories };
    }

    case 'DELETE_CATEGORY': {
      const { categoryId } = action.payload;
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== categoryId),
      };
    }

    case 'UPSERT_DELIVERY_AREA': {
      const { area } = action.payload;
      const exists = state.deliveryAreas.some((a) => a.id === area.id);
      const nextAreas = exists
        ? state.deliveryAreas.map((a) => (a.id === area.id ? { ...a, ...area } : a))
        : [...state.deliveryAreas, { ...area, id: area.id || `area-${Date.now()}` }];
      return { ...state, deliveryAreas: nextAreas };
    }

    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        business: { ...state.business, ...(action.payload.business || {}) },
        settings: { ...state.settings, ...(action.payload.settings || {}) },
      };
    }

    case 'MARK_NOTIFICATIONS_READ': {
      const ids = action.payload?.ids || [];
      const merged = Array.from(new Set([...(state.notificationsReadIds || []), ...ids]));
      return { ...state, notificationsReadIds: merged };
    }

    case 'RESET_DEMO_DATA': {
      return createSeedState();
    }

    default:
      return state;
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(storeReducer, undefined, loadPersistedState);

  useEffect(() => {
    const res = persistState(state);
    if (!res.ok) {
      toast.error('Browser LocalStorage is full. Please remove large uploaded images or reset demo data.');
    }
  }, [state]);

  const addToCart = useCallback((productId, quantity = 1) => {
    const product = state.products.find((p) => p.id === productId);
    if (!product || !product.available) {
      toast.error('This item is currently unavailable.');
      return false;
    }
    const maxPacks = getAvailablePacks(product.baseStock, product.unit);
    if (maxPacks <= 0) {
      toast.error('This item is currently out of stock.');
      return false;
    }
    const existing = state.cart.find((c) => c.productId === productId);
    if ((existing?.quantity || 0) >= maxPacks) {
      toast.error(`Maximum available stock (${maxPacks} ${product.unit}) already in cart.`);
      return false;
    }
    dispatch({ type: 'ADD_TO_CART', payload: { productId, quantity } });
    toast.success(`Added ${product.name} to cart`);
    return true;
  }, [state.products, state.cart]);

  const updateCartQty = useCallback((productId, quantity) => {
    dispatch({ type: 'UPDATE_CART_QTY', payload: { productId, quantity } });
  }, []);

  const removeFromCart = useCallback((productId) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: { productId } });
    toast.success('Removed item from cart');
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const placeOrder = useCallback(
    (orderInput) => {
      if (!state.settings.storeOpen) {
        return { ok: false, error: 'Store is currently paused for orders (Demo toggle in Admin Settings).' };
      }
      if (!state.cart.length) {
        return { ok: false, error: 'Your cart is empty.' };
      }

      const items = [];
      for (const cartLine of state.cart) {
        const product = state.products.find((p) => p.id === cartLine.productId);
        if (!product || !product.available) {
          return { ok: false, error: `${product?.name || 'An item'} is no longer available.` };
        }
        const avail = getAvailablePacks(product.baseStock, product.unit);
        if (cartLine.quantity > avail) {
          return {
            ok: false,
            error: `Only ${avail} × ${product.unit} left for ${product.name}.`,
          };
        }
        items.push({
          productId: product.id,
          sku: product.sku,
          name: product.name,
          categoryId: product.categoryId,
          unit: product.unit,
          unitPrice: product.price,
          quantity: cartLine.quantity,
          lineTotal: product.price * cartLine.quantity,
        });
      }

      const subtotal = items.reduce((sum, it) => sum + it.lineTotal, 0);
      const area = state.deliveryAreas.find((a) => a.id === orderInput.areaId);
      const minRequired = Math.max(
        state.settings.minimumOrderAmount || 0,
        area?.minOrder || 0
      );

      if (subtotal < minRequired) {
        return {
          ok: false,
          error: `Minimum order for ${area?.name || 'delivery'} is Rs ${minRequired}.`,
        };
      }

      const deliveryCharge =
        subtotal >= state.settings.freeDeliveryThreshold
          ? 0
          : area?.deliveryCharge ?? state.settings.defaultDeliveryCharge;

      const orderId = makeOrderId(state.orders);
      const orderPayload = {
        ...orderInput,
        id: orderId,
        areaName: area?.name || orderInput.areaId,
        items,
        subtotal,
        deliveryCharge,
        total: subtotal + deliveryCharge,
        source: 'WhatsApp Enquiry (Demo)',
      };

      dispatch({ type: 'PLACE_ORDER', payload: { order: orderPayload } });
      return { ok: true, order: orderPayload };
    },
    [state.cart, state.products, state.deliveryAreas, state.settings, state.orders]
  );

  const updateOrderStatus = useCallback(
    (orderId, nextStatus) => {
      const target = state.orders.find((o) => o.id === orderId);
      if (!target) return { ok: false, error: 'Order not found' };
      if (target.status === 'Delivered' || target.status === 'Cancelled') {
        return { ok: false, error: 'Completed or cancelled orders cannot be changed.' };
      }
      if (nextStatus !== 'Cancelled') {
        const curIdx = ORDER_STATUS_FLOW.indexOf(target.status);
        const nextIdx = ORDER_STATUS_FLOW.indexOf(nextStatus);
        if (nextIdx <= curIdx) {
          return { ok: false, error: 'Status workflow only allows forward progression.' };
        }
      }
      dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId, nextStatus } });
      toast.success(
        nextStatus === 'Cancelled'
          ? `Order ${orderId} cancelled & stock restored`
          : `Order ${orderId} marked ${nextStatus}`
      );
      return { ok: true };
    },
    [state.orders]
  );

  const upsertProduct = useCallback((product) => {
    dispatch({ type: 'UPSERT_PRODUCT', payload: { product } });
  }, []);

  const deleteProduct = useCallback((productId) => {
    dispatch({ type: 'DELETE_PRODUCT', payload: { productId } });
    toast.success('Product deleted');
  }, []);

  const adjustInventory = useCallback(
    ({ productId, movementType, packsDelta, reason }) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return { ok: false, error: 'Product not found' };
      const signedPacks =
        movementType === 'Stock Out' ? -Math.abs(packsDelta) : packsDelta;
      const deltaBase =
        toBaseUnits(Math.abs(signedPacks), product.unit) * (signedPacks < 0 ? -1 : 1);
      if (product.baseStock + deltaBase < 0) {
        return {
          ok: false,
          error: 'Blocked: stock cannot become negative.',
        };
      }
      dispatch({
        type: 'ADJUST_INVENTORY',
        payload: { productId, movementType, packsDelta, reason },
      });
      toast.success(`Inventory updated for ${product.name}`);
      return { ok: true };
    },
    [state.products]
  );

  const updateMinStock = useCallback((productId, minPacks) => {
    dispatch({ type: 'UPDATE_MIN_STOCK', payload: { productId, minPacks } });
    toast.success('Minimum stock threshold updated');
  }, []);

  const upsertCategory = useCallback((category) => {
    dispatch({ type: 'UPSERT_CATEGORY', payload: { category } });
    toast.success('Category saved');
  }, []);

  const deleteCategory = useCallback((categoryId) => {
    dispatch({ type: 'DELETE_CATEGORY', payload: { categoryId } });
    toast.success('Category removed');
  }, []);

  const upsertDeliveryArea = useCallback((area) => {
    dispatch({ type: 'UPSERT_DELIVERY_AREA', payload: { area } });
    toast.success('Delivery area saved');
  }, []);

  const updateSettings = useCallback((payload) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload });
    toast.success('Settings saved');
  }, []);

  const markNotificationsRead = useCallback((ids) => {
    dispatch({ type: 'MARK_NOTIFICATIONS_READ', payload: { ids } });
  }, []);

  const resetDemoData = useCallback(() => {
    dispatch({ type: 'RESET_DEMO_DATA' });
    toast.success('Demo data reset to initial seeded state');
  }, []);

  const cartDetails = useMemo(() => {
    const items = state.cart
      .map((line) => {
        const product = state.products.find((p) => p.id === line.productId);
        if (!product) return null;
        const maxPacks = getAvailablePacks(product.baseStock, product.unit);
        const qty = Math.min(line.quantity, Math.max(0, maxPacks));
        if (qty <= 0) return null;
        return {
          ...line,
          quantity: qty,
          maxPacks,
          product,
          lineTotal: product.price * qty,
        };
      })
      .filter(Boolean);

    const itemCount = items.reduce((s, it) => s + it.quantity, 0);
    const subtotal = items.reduce((s, it) => s + it.lineTotal, 0);
    const deliveryCharge =
      items.length === 0
        ? 0
        : subtotal >= state.settings.freeDeliveryThreshold
        ? 0
        : state.settings.defaultDeliveryCharge;
    const total = subtotal + deliveryCharge;

    return { items, itemCount, subtotal, deliveryCharge, total };
  }, [state.cart, state.products, state.settings]);

  const notifications = useMemo(() => {
    const list = [];
    if (state.settings.notifyNewOrder) {
      for (const o of state.orders.filter((ord) => ord.status === 'New').slice(0, 8)) {
        list.push({
          id: `notif-order-${o.id}`,
          kind: 'order',
          title: `New order ${o.id}`,
          detail: `${o.customerName} · Rs ${o.total}`,
          createdAt: o.createdAt,
          to: '/admin/orders',
        });
      }
    }
    if (state.settings.notifyLowStock) {
      for (const p of state.products) {
        const st = getStockStatus(p);
        if (st === 'out' || st === 'low') {
          list.push({
            id: `notif-stock-${p.id}`,
            kind: st === 'out' ? 'danger' : 'warning',
            title: st === 'out' ? `Out of stock: ${p.name}` : `Low stock: ${p.name}`,
            detail: `SKU ${p.sku}`,
            createdAt: p.updatedAt,
            to: '/admin/inventory',
          });
        }
      }
    }
    const readSet = new Set(state.notificationsReadIds || []);
    return list.map((n) => ({ ...n, read: readSet.has(n.id) }));
  }, [state.orders, state.products, state.settings, state.notificationsReadIds]);

  const value = useMemo(
    () => ({
      state,
      cartDetails,
      notifications,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      upsertProduct,
      deleteProduct,
      adjustInventory,
      updateMinStock,
      upsertCategory,
      deleteCategory,
      upsertDeliveryArea,
      updateSettings,
      markNotificationsRead,
      resetDemoData,
    }),
    [
      state,
      cartDetails,
      notifications,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      upsertProduct,
      deleteProduct,
      adjustInventory,
      updateMinStock,
      upsertCategory,
      deleteCategory,
      upsertDeliveryArea,
      updateSettings,
      markNotificationsRead,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
