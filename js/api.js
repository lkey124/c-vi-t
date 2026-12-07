/* ==========================================================================
   TẦNG GIAO TIẾP API, XÁC THỰC JWT & QUẢN LÝ GIỎ HÀNG (VANILLA JS THUẦN)
   Đồng bộ trực tiếp với Express + SQLite (/api/*) kèm dự phòng localStorage
   ========================================================================== */
(function () {
  'use strict';

  const AUTH_TOKEN_KEY = 'coviet_auth_token';
  const AUTH_USER_KEY = 'coviet_auth_user';
  const CART_KEY = 'coviet_cart_v4';
  const LAST_ORDER_KEY = 'coviet_last_order_v4';

  const Data = window.CoVietData;
  let liveProducts = Data.FALLBACK_PRODUCTS.slice();
  const listeners = [];

  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify() {
    listeners.forEach(function (fn) {
      try {
        fn();
      } catch (_e) {
        // Bỏ qua lỗi listener đơn lẻ
      }
    });
  }

  function getToken() {
    try {
      return localStorage.getItem(AUTH_TOKEN_KEY);
    } catch (_e) {
      return null;
    }
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(AUTH_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  }

  function isAdmin() {
    const u = getUser();
    return Boolean(u && ['admin', 'editor', 'manager', 'staff'].indexOf(u.role) !== -1);
  }

  function saveSession(token, user) {
    try {
      if (token && user) {
        localStorage.setItem(AUTH_TOKEN_KEY, token);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        localStorage.removeItem(AUTH_USER_KEY);
      }
    } catch (_e) {}
    notify();
  }

  async function apiRequest(endpoint, options) {
    const opts = options || {};
    const headers = Object.assign({}, opts.headers || {});
    if (opts.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    const token = getToken();
    if (token) {
      headers['Authorization'] = 'Bearer ' + token;
    }

    let response;
    try {
      response = await fetch(endpoint, Object.assign({}, opts, { headers: headers }));
    } catch (_err) {
      throw new Error('API_UNAVAILABLE');
    }

    const ct = response.headers.get('content-type') || '';
    if (ct.indexOf('application/json') === -1) {
      throw new Error('API_UNAVAILABLE');
    }
    const data = await response.json();
    if (!response.ok) {
      throw new Error((data && data.error) || 'Yêu cầu không thành công.');
    }
    return data;
  }

  // Chuẩn hóa đường dẫn ảnh từ Backend (/assets/...) sang tương đối (./assets/...) để mở file:// cũng hiển thị
  function adaptServerProduct(p) {
    return Object.assign({}, p, {
      catalogImg: Data.normalizeImgPath(p.catalogImg),
      homeImg: Data.normalizeImgPath(p.homeImg || p.catalogImg),
      detailImg: Data.normalizeImgPath(p.detailImg || p.catalogImg),
      gallery: Array.isArray(p.gallery) && p.gallery.length
        ? p.gallery.map(Data.normalizeImgPath)
        : [Data.normalizeImgPath(p.catalogImg)],
    });
  }

  async function loadProducts() {
    try {
      const res = await apiRequest('/api/products');
      if (res && Array.isArray(res.products) && res.products.length > 0) {
        liveProducts = res.products.map(adaptServerProduct);
        notify();
      }
    } catch (_e) {
      // Giữ danh sách dự phòng cục bộ khi mở file .html trực tiếp
    }
    return liveProducts;
  }

  function getProducts() {
    return liveProducts;
  }

  function findProduct(slug) {
    return (
      liveProducts.find(function (p) {
        return p.slug === slug;
      }) || liveProducts[0]
    );
  }

  /* ---------- XÁC THỰC NGƯỜI DÙNG & QUẢN TRỊ ---------- */
  async function login(identifier, password, adminOnly) {
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: identifier,
          password: password,
          adminOnly: Boolean(adminOnly),
        }),
      });
      saveSession(res.token, res.user);
      return res.user;
    } catch (err) {
      if (err.message === 'API_UNAVAILABLE') {
        const clean = String(identifier || '').trim().toLowerCase();
        const demoAdmin = clean === 'admin@coviet.vn' || clean === 'minhanh@coviet.vn';
        if (adminOnly && !demoAdmin) {
          throw new Error('Tài khoản quản trị mẫu: admin@coviet.vn / CoViet@2026');
        }
        const fallbackUser = demoAdmin
          ? {
              id: 1,
              fullName: 'Minh Anh',
              email: 'admin@coviet.vn',
              phone: '0901 234 888',
              birthday: '1994-08-15',
              gender: 'female',
              role: 'admin',
              roleLabel: 'Quản trị viên',
              storeScope: 'all',
              tier: 'Nội bộ',
            }
          : {
              id: 8,
              fullName: 'Nguyễn Thu Hà',
              email: clean.indexOf('@') !== -1 ? clean : 'khachhang@coviet.vn',
              phone: '0908 234 567',
              birthday: '1996-09-12',
              gender: 'female',
              role: 'customer',
              roleLabel: 'Khách hàng',
              storeScope: 'all',
              tier: 'VIP',
            };
        saveSession('local-vanilla-token', fallbackUser);
        return fallbackUser;
      }
      throw err;
    }
  }

  async function register(payload) {
    try {
      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      saveSession(res.token, res.user);
      return res.user;
    } catch (err) {
      if (err.message === 'API_UNAVAILABLE') {
        const idStr = String(payload.identifier || '').trim();
        const isMail = idStr.indexOf('@') !== -1;
        const user = {
          id: Date.now(),
          fullName: String(payload.fullName || 'Khách hàng mới').trim(),
          email: isMail ? idStr.toLowerCase() : idStr + '@khach.coviet.vn',
          phone: isMail ? '' : idStr,
          birthday: '',
          gender: 'female',
          role: 'customer',
          roleLabel: 'Khách hàng',
          storeScope: 'all',
          tier: 'Thành viên',
        };
        saveSession('local-vanilla-token', user);
        return user;
      }
      throw err;
    }
  }

  function logout() {
    saveSession(null, null);
  }

  /* ---------- GIỎ HÀNG ĐỒNG BỘ MỌI TRANG (3 MÓN MẪU KHỚP HUY HIỆU "GIỎ HÀNG 3") ---------- */
  function getDefaultCart() {
    const p1 = Data.FALLBACK_PRODUCTS[0];
    const p3 = Data.FALLBACK_PRODUCTS[2];
    return [
      {
        key: p1.slug + '__1 CÁI',
        slug: p1.slug,
        name: p1.fullName,
        img: p1.catalogImg,
        packLabel: '1 CÁI',
        unitPrice: p1.price,
        quantity: 2,
      },
      {
        key: p3.slug + '__1 CÁI',
        slug: p3.slug,
        name: p3.fullName,
        img: p3.catalogImg,
        packLabel: '1 CÁI',
        unitPrice: p3.price,
        quantity: 1,
      },
    ];
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_e) {}
    return getDefaultCart();
  }

  function saveCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (_e) {}
    notify();
  }

  function addToCart(productOrSlug, qty, packLabel, customPrice) {
    const prod =
      typeof productOrSlug === 'string' ? findProduct(productOrSlug) : productOrSlug;
    if (!prod) return;
    const amount = Math.max(1, Number(qty) || 1);
    const pack = packLabel || '1 CÁI';
    const price = customPrice != null ? Number(customPrice) : Number(prod.price);
    const key = prod.slug + '__' + pack;

    const cart = getCart();
    const idx = cart.findIndex(function (it) {
      return it.key === key;
    });
    if (idx >= 0) {
      cart[idx].quantity += amount;
    } else {
      cart.push({
        key: key,
        slug: prod.slug,
        name: prod.fullName || prod.name,
        img: Data.normalizeImgPath(prod.catalogImg),
        packLabel: pack,
        unitPrice: price,
        quantity: amount,
      });
    }
    saveCart(cart);
    if (window.CoVietShell && window.CoVietShell.showToast) {
      window.CoVietShell.showToast(
        'Đã thêm ' + amount + ' × ' + (prod.fullName || prod.name) + ' vào giỏ hàng'
      );
    }
  }

  function updateCartQty(key, delta) {
    const cart = getCart()
      .map(function (it) {
        if (it.key === key) {
          return Object.assign({}, it, { quantity: it.quantity + delta });
        }
        return it;
      })
      .filter(function (it) {
        return it.quantity > 0;
      });
    saveCart(cart);
  }

  function removeCartItem(key) {
    const cart = getCart().filter(function (it) {
      return it.key !== key;
    });
    saveCart(cart);
  }

  function getCartTotals(customItems) {
    const list = customItems || getCart();
    let count = 0;
    let subtotal = 0;
    list.forEach(function (it) {
      count += Number(it.quantity) || 0;
      subtotal += (Number(it.unitPrice) || 0) * (Number(it.quantity) || 0);
    });
    return { items: list, count: count, subtotal: subtotal };
  }

  async function placeOrder(payload) {
    let orderCode = 'CV261207-' + String(Math.floor(Math.random() * 90) + 10);
    try {
      const res = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: payload.customerName,
          customerPhone: payload.customerPhone,
          customerEmail: payload.customerEmail || '',
          deliveryMethod: payload.deliveryMethod || 'delivery',
          province: payload.province || '',
          ward: payload.ward || '',
          streetAddress: payload.streetAddress || '',
          pickupStoreCode: payload.pickupStoreCode || 'trang-tien',
          pickupStoreName: payload.pickupStoreName || 'Cổ Việt — Tràng Tiền',
          pickupDateLabel: payload.pickupDateLabel || 'Hôm nay',
          pickupSlot: payload.pickupSlot || '09:00 – 11:00',
          paymentMethod: payload.paymentMethod || 'cod',
          voucherCode: payload.voucherCode || '',
          note: payload.note || '',
          items: payload.items.map(function (it) {
            return {
              productSlug: it.slug,
              productName: it.name,
              productImg: it.img.replace(/^\.\//, '/'),
              unitPrice: it.unitPrice,
              quantity: it.quantity,
              packLabel: it.packLabel,
            };
          }),
        }),
      });
      if (res && res.order && res.order.orderCode) {
        orderCode = res.order.orderCode;
      }
    } catch (_err) {
      // Vẫn lưu đơn cục bộ nếu chạy file tĩnh không có máy chủ
    }

    const snapshot = Object.assign({}, payload, { orderCode: orderCode });
    try {
      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(snapshot));
    } catch (_e) {}
    saveCart([]);
    return snapshot;
  }

  function getLastOrder() {
    try {
      const raw = localStorage.getItem(LAST_ORDER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_e) {}
    const def = getDefaultCart();
    return {
      orderCode: 'CV261130-028',
      customerName: 'Nguyễn Thu Hà',
      customerPhone: '0908 234 567',
      deliveryMethod: 'delivery',
      paymentMethod: 'cod',
      addressSummary: '24 Lý Thường Kiệt, Phường Tràng Tiền, Hoàn Kiếm, Hà Nội',
      subtotal: 215000,
      shippingFee: 30000,
      discount: 0,
      grandTotal: 245000,
      items: def,
    };
  }

  window.CoViet = {
    apiRequest: apiRequest,
    subscribe: subscribe,
    getToken: getToken,
    getUser: getUser,
    isAdmin: isAdmin,
    saveSession: saveSession,
    login: login,
    register: register,
    logout: logout,
    loadProducts: loadProducts,
    getProducts: getProducts,
    findProduct: findProduct,
    getCart: getCart,
    saveCart: saveCart,
    addToCart: addToCart,
    updateCartQty: updateCartQty,
    removeCartItem: removeCartItem,
    getCartTotals: getCartTotals,
    placeOrder: placeOrder,
    getLastOrder: getLastOrder,
  };
})();
