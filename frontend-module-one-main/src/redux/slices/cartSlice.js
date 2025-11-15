import { createSlice } from '@reduxjs/toolkit';
import { cartAPI, cartItemsAPI } from '../../services/api';

// Helper functions for user-specific storage
const getUserId = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined') {
      return 'guest';
    }
    const user = JSON.parse(userStr);
    return user && user.id ? `user_${user.id}` : 'guest';
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return 'guest';
  }
};
const getCartKey = (key) => {
  const userId = getUserId();
  return `${userId}_${key}`;
};
// Safe localStorage getter
const getSafeLocalStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    if (item === 'undefined' || item === null) {
      return defaultValue;
    }
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};
// Clear all cart-related localStorage for current user
const clearUserCartStorage = () => {
  const keys = ['cartItems', 'cartTotalAmount', 'cartTotalQuantity', 'cartId'];
  keys.forEach(key => {
    localStorage.removeItem(getCartKey(key));
  });
};
const initialState = {
  items: [],
  totalAmount: 0,
  totalQuantity: 0,
  cartId: null,
  loading: false,
  error: null
};
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action) => {
      state.items = action.payload.items || [];
      state.totalAmount = action.payload.totalAmount || 0;
      state.totalQuantity = action.payload.totalQuantity || 0;
      state.cartId = action.payload.cartId || null;
      
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
        if (state.cartId) {
          localStorage.setItem(getCartKey('cartId'), state.cartId.toString());
        }
      }
    },
    
    addToCart: (state, action) => {
      const product = action.payload;
      const existingItem = state.items.find(item => item.id === product.id);
      
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          productName: product.productName,
          brandName: product.brandName,
          category: product.category,
          price: product.price,
          specialPrice: product.specialPrice,
          image: product.image,
          quantity: 1
        });
      }
      
      // Recalculate totals
      state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalAmount = state.items.reduce((total, item) => {
        const itemPrice = item.specialPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);
      
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    },
    
    removeFromCart: (state, action) => {
      const productId = action.payload;
      const existingItem = state.items.find(item => item.id === productId);
      
      if (existingItem) {
        if (existingItem.quantity > 1) {
          existingItem.quantity -= 1;
        } else {
          state.items = state.items.filter(item => item.id !== productId);
        }
        
        // Recalculate totals
        state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
        state.totalAmount = state.items.reduce((total, item) => {
          const itemPrice = item.specialPrice || item.price;
          return total + (itemPrice * item.quantity);
        }, 0);
      }
      
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    },
    
    removeItemCompletely: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(item => item.id !== productId);
      
      // Recalculate totals
      state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalAmount = state.items.reduce((total, item) => {
        const itemPrice = item.specialPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);
      
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    },
    
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalQuantity = 0;
      state.cartId = null;
      
      // Clear user-specific cart from localStorage
      clearUserCartStorage();
    },
    
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    
    setError: (state, action) => {
      state.error = action.payload;
    },
    
    setCartId: (state, action) => {
      state.cartId = action.payload;
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartId'), action.payload.toString());
      }
    },
    
    // Clear local storage and reset state when user logs out
    clearLocalCart: (state) => {
      localStorage.removeItem(getCartKey('cartItems'));
        localStorage.removeItem(getCartKey('cartTotalAmount'));
        localStorage.removeItem(getCartKey('cartTotalQuantity'));
    },
    
    recalculateTotals: (state) => {
      state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalAmount = state.items.reduce((total, item) => {
        const itemPrice = item.specialPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);
      
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    }
  },
});
// Async Thunks
// In cartSlice.js - Update loadCartFromBackend
export const loadCartFromBackend = () => async (dispatch, getState) => {
  const { auth } = getState();
  
  if (!auth.isAuthenticated || !auth.user) {
    console.log('User not authenticated, loading guest cart from localStorage');
    
    // Load guest cart from localStorage
    const guestItems = getSafeLocalStorage(getCartKey('cartItems')) || [];
    const guestTotalAmount = parseFloat(localStorage.getItem(getCartKey('cartTotalAmount'))) || 0;
    const guestTotalQuantity = parseInt(localStorage.getItem(getCartKey('cartTotalQuantity'))) || 0;
    const guestCartId = localStorage.getItem(getCartKey('cartId')) || null;
    
    dispatch(setCartItems({
      items: guestItems,
      totalAmount: guestTotalAmount,
      totalQuantity: guestTotalQuantity,
      cartId: guestCartId
    }));
    
    return;
  }
  
  try {
    dispatch(setLoading(true));
    dispatch(setError(null));
    console.log('Loading cart from backend for NEW user:', auth.user.id);
    
    // Clear any previous local storage when NEW user authenticates
    clearUserCartStorage();
    
    // Try to get user's cart from backend
    let backendCart;
    try {
      backendCart = await cartAPI.getCartByUserId(auth.user.id);
      
      // If not found by ID, try by email
      if (!backendCart && auth.user.email) {
        backendCart = await cartAPI.getCartByEmail(auth.user.email);
      }
    } catch (apiError) {
      console.log('No existing cart found in backend for this user');
    }
    
    // If backend cart exists, use it completely
    if (backendCart && backendCart.cartItems) {
      console.log('Found backend cart for user, loading...', backendCart);
      
      const backendItems = backendCart.cartItems.map(item => ({
        id: item.product?.id,
        productName: item.product?.productName,
        brandName: item.product?.brandName,
        category: item.product?.category,
        price: item.product?.price,
        specialPrice: item.product?.specialPrice,
        image: item.product?.image,
        quantity: item.quantity
      }));
      
      dispatch(setCartItems({
        items: backendItems,
        totalAmount: backendCart.totalPrice || 0,
        totalQuantity: backendItems.reduce((sum, item) => sum + item.quantity, 0),
        cartId: backendCart.id
      }));
    } else {
      console.log('No backend cart found for this user, starting with empty cart');
      // Start with empty cart for this authenticated user
      dispatch(setCartItems({
        items: [],
        totalAmount: 0,
        totalQuantity: 0,
        cartId: null
      }));
      
      // Create a new cart in backend for the user
      try {
        const newCart = await cartAPI.createCart({ userId: auth.user.id });
        dispatch(setCartId(newCart.id));
        console.log('Created new cart in backend for user:', newCart.id);
      } catch (createError) {
        console.error('Failed to create backend cart:', createError);
      }
    }
    
    dispatch(setLoading(false));
  } catch (error) {
    console.error('Failed to load cart from backend:', error);
    dispatch(setError('Failed to load cart from server'));
    dispatch(setLoading(false));
  }
};
export const syncCartWithBackend = () => async (dispatch, getState) => {
  const { auth, cart } = getState();
  
  if (!auth.isAuthenticated || !auth.user) {
    console.log('User not authenticated, skipping backend sync');
    return;
  }
  
  try {
    console.log('Syncing cart with backend...');
    
    // If no cart ID, create a new cart first
    let cartId = cart.cartId;
    if (!cartId) {
      const newCart = await cartAPI.createCart({ userId: auth.user.id });
      cartId = newCart.id;
      dispatch(setCartId(cartId));
    }
    
    // Get current backend cart items
    let backendItems = [];
    try {
      backendItems = await cartItemsAPI.getCartItems(cartId);
    } catch (error) {
      console.log('No existing items in backend cart');
    }
    
    // Sync each item
    for (const item of cart.items) {
      const existingBackendItem = backendItems.find(backendItem => 
        backendItem.product?.id === item.id
      );
      
      if (existingBackendItem) {
        // Update quantity if different
        if (existingBackendItem.quantity !== item.quantity) {
          await cartItemsAPI.updateCartItemQuantity(cartId, item.id, item.quantity);
        }
      } else {
        // Add new item
        await cartItemsAPI.addCartItem(cartId, {
          productId: item.id,
          quantity: item.quantity
        });
      }
    }
    
    // Remove items from backend that are not in local cart
    for (const backendItem of backendItems) {
      const existsInLocal = cart.items.find(item => item.id === backendItem.product?.id);
      if (!existsInLocal) {
        await cartItemsAPI.removeFromCart(cartId, backendItem.product?.id);
      }
    }
    
    console.log('Cart synced successfully with backend');
  } catch (error) {
    console.error('Failed to sync cart with backend:', error);
  }
};
export const addToCartWithSync = (product) => async (dispatch, getState) => {
  const { auth, cart } = getState();
  
  // Add to local cart first
  dispatch(addToCart(product));
  
  // If user is authenticated, sync with backend
  if (auth.isAuthenticated && auth.user) {
    try {
      // If no cart ID, create one first
      let cartId = cart.cartId;
      if (!cartId) {
        const newCart = await cartAPI.createCart({ userId: auth.user.id });
        cartId = newCart.id;
        dispatch(setCartId(cartId));
      }
      
      // Add or update item in backend cart
      const existingItem = cart.items.find(item => item.id === product.id);
      const quantity = existingItem ? existingItem.quantity : 1;
      
      // Check if item already exists in backend
      try {
        const backendItems = await cartItemsAPI.getCartItems(cartId);
        const existingBackendItem = backendItems.find(item => item.product?.id === product.id);
        
        if (existingBackendItem) {
          // Update quantity
          await cartItemsAPI.updateCartItemQuantity(cartId, product.id, quantity);
        } else {
          // Add new item
          await cartItemsAPI.addCartItem(cartId, {
            productId: product.id,
            quantity: quantity
          });
        }
      } catch (error) {
        // If get items fails, try to add the item directly
        await cartItemsAPI.addCartItem(cartId, {
          productId: product.id,
          quantity: quantity
        });
      }
      
      console.log('Item synced with backend cart');
    } catch (error) {
      console.error('Failed to sync item with backend cart:', error);
    }
  }
};
export const removeFromCartWithSync = (productId) => async (dispatch, getState) => {
  const { auth, cart } = getState();
  
  // Remove from local cart
  dispatch(removeFromCart(productId));
  
  // If user is authenticated, sync with backend
  if (auth.isAuthenticated && auth.user && cart.cartId) {
    try {
      const item = cart.items.find(item => item.id === productId);
      
      if (item && item.quantity > 0) {
        // Update quantity in backend
        await cartItemsAPI.updateCartItemQuantity(cart.cartId, productId, item.quantity);
      } else {
        // Remove completely from backend
        await cartItemsAPI.removeFromCart(cart.cartId, productId);
      }
      
      console.log('Cart updated in backend');
    } catch (error) {
      console.error('Failed to update backend cart:', error);
    }
  }
};
export const removeItemCompletelyWithSync = (productId) => async (dispatch, getState) => {
  const { auth, cart } = getState();
  
  // Remove completely from local cart
  dispatch(removeItemCompletely(productId));
  
  // If user is authenticated, remove from backend
  if (auth.isAuthenticated && auth.user && cart.cartId) {
    try {
      await cartItemsAPI.removeFromCart(cart.cartId, productId);
      console.log('Item removed from backend cart');
    } catch (error) {
      console.error('Failed to remove item from backend cart:', error);
    }
  }
};
export const clearCartWithSync = () => async (dispatch, getState) => {
  const { auth, cart } = getState();
  
  // Clear local cart
  dispatch(clearCart());
  
  // If user is authenticated, clear backend cart
  if (auth.isAuthenticated && auth.user && cart.cartId) {
    try {
      // Get all items and remove them one by one
      const backendItems = await cartItemsAPI.getCartItems(cart.cartId);
      for (const item of backendItems) {
        await cartItemsAPI.removeFromCart(cart.cartId, item.product?.id);
      }
      console.log('Backend cart cleared');
    } catch (error) {
      console.error('Failed to clear backend cart:', error);
    }
  }
};
export const { 
  setCartItems,
  addToCart, 
  removeFromCart, 
  removeItemCompletely, 
  clearCart,
  setLoading,
  setError,
  setCartId,
  clearLocalCart,
  recalculateTotals
} = cartSlice.actions;
export default cartSlice.reducer;