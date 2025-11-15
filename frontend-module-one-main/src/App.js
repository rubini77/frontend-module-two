import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from './redux/store';
import 'bootstrap/dist/css/bootstrap.min.css';
// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastNotification from './components/ToastNotification';
// Pages
import Home from './pages/Home';
import Test from './pages/Test';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import OrdersTracking from './pages/OrdersTracking';
import Products from './pages/Products';
import About from './pages/About';
// Admin Pages
import AdminHome from './pages/admin/AdminHome';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
// Cart actions
// import { switchUserCart } from './redux/slices/cartSlice';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import { loginSuccess } from './redux/slices/authSlice';
import { loadCartFromBackend } from './redux/slices/cartSlice';
// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin } = useSelector(state => state.auth);
  
  console.log('🛡️ ProtectedRoute Check:', {
    isAuthenticated,
    isAdmin,
    requireAdmin
  });
  if (!isAuthenticated) {
    console.log('🚫 Not authenticated - redirecting to /signin');
    return <Navigate to="/signin" />;
  }
  
  if (requireAdmin && !isAdmin) {
    console.log('🚫 Not admin - redirecting to /');
    return <Navigate to="/" />;
  }
  
  console.log('✅ Access granted');
  return children;
};
// Cart switching component
const CartSwitchHandler = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  useEffect(() => {
    console.log('🔄 CartSwitchHandler - Auth state changed:', { isAuthenticated, user: user?.username });
    
    // Switch to user-specific cart when auth state changes
    // dispatch(switchUserCart());
    
    // Comment out backend loading for now to simplify debugging
    // if (isAuthenticated && user) {
    //   console.log('📥 Loading cart from backend for user:', user.username);
    //   dispatch(loadCartFromBackend());
    // }
  }, [isAuthenticated, user, dispatch]);
  return null;
};

function AppContent() {
  const dispatch = useDispatch();
  const { isAuthenticated, isAdmin, user } = useSelector(state => state.auth);
  // In App.js
useEffect(() => {
  const initializeAuth = () => {
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        dispatch(loginSuccess({ user, token }));
        
        // Load THIS user's cart from backend
        console.log('User authenticated, loading THEIR cart from backend...');
        dispatch(loadCartFromBackend());
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
      }
    }
  };
  initializeAuth();
}, [dispatch]);
// Also load cart when auth state changes
useEffect(() => {
  if (isAuthenticated) {
    console.log('Auth state changed - loading cart for current user');
    dispatch(loadCartFromBackend());
  }
}, [isAuthenticated, dispatch]);
  useEffect(() => {
    console.log('🏠 AppContent - Current auth state:', {
      isAuthenticated,
      isAdmin,
      user: user?.username,
      userRoles: user?.roles
    });
  }, [isAuthenticated, isAdmin, user]);
  return (
    <div className="App">
      <CartSwitchHandler />
      <Navbar />
      <main>
        <Routes>
          <Route path="/hello" element= {<Test/>}/>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route 
          path="/cart" 
          element={
            <ProtectedRoute>
          <Cart />
          </ProtectedRoute>
          } 
          />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/orders" element={<OrdersTracking />} />
          <Route path="/products" element={<Products />} />
          <Route path="/about" element={<About />} />
          <Route path="/checkout" element={<Checkout />} />
           <Route path="/order-confirmation" element={<OrderConfirmation />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <AdminHome />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      <ToastNotification />
    </div>
  );
}
function App() {
  return (
    <Provider store={store}>
      <Router>
        <AppContent />
      </Router>
    </Provider>
  );
}
export default App;