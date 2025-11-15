import { createSlice } from '@reduxjs/toolkit';
import { ordersAPI } from '../../services/api';
import { showToast } from './toastSlice';
import { clearCart } from './cartSlice';
const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
};
const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    createOrder: (state, action) => {
      state.orders.push(action.payload);
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    updateOrderStatus: (state, action) => {
      const { orderId, status } = action.payload;
      const order = state.orders.find(order => order.id === orderId);
      if (order) {
        order.status = status;
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    }
  },
});
export const { 
  createOrder, 
  setCurrentOrder, 
  updateOrderStatus, 
  setLoading, 
  setError,
  clearCurrentOrder 
} = ordersSlice.actions;
// Async thunk for creating order
export const placeOrder = (orderData) => async (dispatch, getState) => {
  try {
    dispatch(setLoading(true));
    dispatch(setError(null));
    const { auth } = getState();
    const email = auth.user?.email;
    if (!email) {
      throw new Error('User email not found');
    }
    const response = await ordersAPI.createOrder(email, orderData);
    
    dispatch(createOrder(response));
    dispatch(setCurrentOrder(response));
    
    // Clear cart after successful order
    dispatch(clearCart());
    
    dispatch(showToast({
      message: 'Order placed successfully!',
      type: 'success'
    }));
    return response;
  } catch (error) {
    console.error('Order placement failed:', error);
    const errorMessage = error.response?.data?.message || 'Failed to place order';
    dispatch(setError(errorMessage));
    dispatch(showToast({
      message: errorMessage,
      type: 'error'
    }));
    throw error;
  } finally {
    dispatch(setLoading(false));
  }
};
export default ordersSlice.reducer;