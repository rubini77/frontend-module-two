import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { placeOrder } from '../redux/slices/ordersSlice';
import { clearCart } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { items, totalAmount, totalQuantity } = useSelector(state => state.cart);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { loading, error } = useSelector(state => state.orders);
  const [formData, setFormData] = useState({
    address: '',
    paymentMethod: 'COD', // COD or CARD
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: ''
  });
  const [formErrors, setFormErrors] = useState({});
  // Calculate order totals
  const calculateTax = () => totalAmount * 0.1;
  const shippingCost = totalAmount > 50 ? 0 : 5.00;
  const finalTotal = totalAmount + calculateTax() + shippingCost;
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear errors when user types
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const validateForm = () => {
    const errors = {};
    if (!formData.address.trim()) {
      errors.address = 'Shipping address is required';
    }
    if (formData.paymentMethod === 'CARD') {
      if (!formData.cardNumber.trim()) errors.cardNumber = 'Card number is required';
      if (!formData.expiryDate.trim()) errors.expiryDate = 'Expiry date is required';
      if (!formData.cvv.trim()) errors.cvv = 'CVV is required';
      if (!formData.nameOnCard.trim()) errors.nameOnCard = 'Name on card is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Please sign in to place order',
        type: 'error'
      }));
      navigate('/signin');
      return;
    }
    if (items.length === 0) {
      dispatch(showToast({
        message: 'Your cart is empty',
        type: 'error'
      }));
      navigate('/cart');
      return;
    }
    try {
      const orderData = {
        address: formData.address,
        payment: {
          paymentMethod: formData.paymentMethod,
          pgName: formData.paymentMethod === 'CARD' ? 'Stripe' : 'COD',
          pgStatus: 'PENDING',
          pgPaymentId: formData.paymentMethod === 'CARD' ? `card_${Date.now()}` : `cod_${Date.now()}`,
          pgResponseMessage: 'Payment initiated'
        }
      };
      const result = await dispatch(placeOrder(orderData)).unwrap();
      
      // Navigate to order confirmation
      navigate('/order-confirmation', { state: { order: result } });
      
    } catch (error) {
      console.error('Order failed:', error);
    }
  };
  if (!isAuthenticated) {
    return (
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center shadow">
              <Card.Body className="p-5">
                <h3 className="text-warning mb-4">🔐 Authentication Required</h3>
                <p className="text-muted mb-4">
                  Please sign in to proceed with checkout
                </p>
                <Button 
                  variant="success" 
                  onClick={() => navigate('/signin')}
                  size="lg"
                >
                  Sign In
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }
  if (items.length === 0) {
    return (
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center shadow">
              <Card.Body className="p-5">
                <h3 className="text-muted mb-4">🛒 Cart is Empty</h3>
                <p className="text-muted mb-4">
                  Your cart is empty. Add some products to checkout.
                </p>
                <Button 
                  variant="success" 
                  onClick={() => navigate('/')}
                  size="lg"
                >
                  Continue Shopping
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }
  return (
    <Container className="my-4">
      <Row>
        <Col>
          <h1 className="text-success mb-4">🛍️ Checkout</h1>
        </Col>
      </Row>
      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}
      <Form onSubmit={handleSubmit}>
        <Row>
          {/* Shipping and Payment Details */}
          <Col lg={8} className="mb-4">
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-light">
                <h5 className="mb-0">🚚 Shipping & Payment Details</h5>
              </Card.Header>
              <Card.Body>
                {/* Shipping Address */}
                <div className="mb-4">
                  <h6 className="text-success mb-3">📍 Shipping Address</h6>
                  <Form.Group>
                    <Form.Label>Full Address *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      isInvalid={!!formErrors.address}
                      placeholder="Enter your complete shipping address"
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {formErrors.address}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
                {/* Payment Method */}
                <div className="mb-4">
                  <h6 className="text-success mb-3">💳 Payment Method</h6>
                  
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleInputChange}
                      label={
                        <div>
                          <strong>💰 Cash on Delivery (COD)</strong>
                          <small className="text-muted d-block">Pay when you receive your order</small>
                        </div>
                      }
                    />
                  </Form.Group>
                  <Form.Group>
                    <Form.Check
                      type="radio"
                      name="paymentMethod"
                      value="CARD"
                      checked={formData.paymentMethod === 'CARD'}
                      onChange={handleInputChange}
                      label={
                        <div>
                          <strong>💳 Credit/Debit Card</strong>
                          <small className="text-muted d-block">Secure payment with Stripe</small>
                        </div>
                      }
                    />
                  </Form.Group>
                </div>
                {/* Card Details - Show only if card payment selected */}
                {formData.paymentMethod === 'CARD' && (
                  <div className="mb-4 p-3 border rounded bg-light">
                    <h6 className="mb-3">🔒 Card Details</h6>
                    
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Card Number *</Form.Label>
                          <Form.Control
                            type="text"
                            name="cardNumber"
                            value={formData.cardNumber}
                            onChange={handleInputChange}
                            isInvalid={!!formErrors.cardNumber}
                            placeholder="1234 5678 9012 3456"
                            maxLength={16}
                          />
                          <Form.Control.Feedback type="invalid">
                            {formErrors.cardNumber}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Name on Card *</Form.Label>
                          <Form.Control
                            type="text"
                            name="nameOnCard"
                            value={formData.nameOnCard}
                            onChange={handleInputChange}
                            isInvalid={!!formErrors.nameOnCard}
                            placeholder="John Doe"
                          />
                          <Form.Control.Feedback type="invalid">
                            {formErrors.nameOnCard}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Expiry Date *</Form.Label>
                          <Form.Control
                            type="text"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleInputChange}
                            isInvalid={!!formErrors.expiryDate}
                            placeholder="MM/YY"
                            maxLength={5}
                          />
                          <Form.Control.Feedback type="invalid">
                            {formErrors.expiryDate}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>CVV *</Form.Label>
                          <Form.Control
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleInputChange}
                            isInvalid={!!formErrors.cvv}
                            placeholder="123"
                            maxLength={3}
                          />
                          <Form.Control.Feedback type="invalid">
                            {formErrors.cvv}
                          </Form.Control.Feedback>
                        </Form.Group>
                      </Col>
                    </Row>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
          {/* Order Summary */}
          <Col lg={4}>
            <Card className="shadow-sm border-0" style={{ top: '100px' }}>
              <Card.Header className="bg-success text-white">
                <h5 className="mb-0">📦 Order Summary</h5>
              </Card.Header>
              <Card.Body>
                {/* Order Items */}
                <div className="mb-3">
                  <h6 className="text-muted mb-2">Items ({totalQuantity})</h6>
                  {items.map(item => (
                    <div key={item.id} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                      <div className="flex-grow-1">
                        <small className="d-block text-truncate" style={{ maxWidth: '150px' }}>
                          {item.productName}
                        </small>
                        <small className="text-muted">
                          {item.quantity} x Rs.{item.specialPrice || item.price}
                        </small>
                      </div>
                      <small className="fw-bold">
                        Rs.{((item.specialPrice || item.price) * item.quantity).toFixed(2)}
                      </small>
                    </div>
                  ))}
                </div>
                {/* Price Breakdown */}
                <div className="mb-2">
                  <div className="d-flex justify-content-between mb-1">
                    <span>Subtotal:</span>
                    <span>Rs.{totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>Shipping:</span>
                    <span className={shippingCost === 0 ? 'text-success' : ''}>
                      {shippingCost === 0 ? 'FREE' : `Rs.${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>Tax (10%):</span>
                    <span>Rs.{calculateTax().toFixed(2)}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between mb-3 fs-5">
                    <strong>Total:</strong>
                    <strong className="text-success">Rs.{finalTotal.toFixed(2)}</strong>
                  </div>
                </div>
                {/* Place Order Button */}
                <Button
                  variant="success"
                  type="submit"
                  className="w-100 fw-bold py-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Processing...
                    </>
                  ) : (
                    `🛒 Place Order - Rs.${finalTotal.toFixed(2)}`
                  )}
                </Button>
                <Button
                  variant="outline-secondary"
                  onClick={() => navigate('/cart')}
                  className="w-100 mt-2"
                >
                  ← Back to Cart
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};
export default Checkout;