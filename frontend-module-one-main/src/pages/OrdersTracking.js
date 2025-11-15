import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
const OrdersTracking = () => {
  const { isAuthenticated } = useSelector(state => state.auth);
  const { orders } = useSelector(state => state.orders);
  const navigate = useNavigate();
  const [trackingOrders, setTrackingOrders] = useState([]);
  useEffect(() => {
    // Mock orders data
    const mockOrders = [
      {
        id: 'ORD-001',
        date: '2024-01-15',
        items: [
          { name: 'Organic Apples', quantity: 2, price: 4.99 },
          { name: 'Fresh Carrots', quantity: 1, price: 3.49 }
        ],
        total: 13.47,
        status: 'delivered',
        trackingNumber: 'TRK123456789',
        estimatedDelivery: '2024-01-18'
      },
      {
        id: 'ORD-002',
        date: '2024-01-20',
        items: [
          { name: 'Organic Spinach', quantity: 1, price: 2.99 },
          { name: 'Avocado', quantity: 3, price: 1.99 }
        ],
        total: 10.96,
        status: 'shipped',
        trackingNumber: 'TRK987654321',
        estimatedDelivery: '2024-01-23'
      },
      {
        id: 'ORD-003',
        date: '2024-01-25',
        items: [
          { name: 'Organic Tomatoes', quantity: 2, price: 3.99 }
        ],
        total: 8.78,
        status: 'processing',
        trackingNumber: 'TRK456789123',
        estimatedDelivery: '2024-01-28'
      }
    ];
    setTrackingOrders(mockOrders);
  }, []);
  const getStatusVariant = (status) => {
    switch (status) {
      case 'processing': return 'warning';
      case 'shipped': return 'info';
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };
  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };
  if (!isAuthenticated) {
    return (
      <Container className="my-5">
        <Alert variant="warning">
          Please <Alert.Link onClick={() => navigate('/signin')}>sign in</Alert.Link> to view your orders.
        </Alert>
      </Container>
    );
  }
  return (
    <Container className="my-5">
      <Row>
        <Col>
          <h2 className="text-success mb-4">Order Tracking</h2>
        </Col>
      </Row>
      {trackingOrders.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <h4>No orders found</h4>
            <p className="text-muted">You haven't placed any orders yet.</p>
            <button 
              className="btn btn-success"
              onClick={() => navigate('/')}
            >
              Start Shopping
            </button>
          </Card.Body>
        </Card>
      ) : (
        trackingOrders.map(order => (
          <Card key={order.id} className="mb-4 shadow-sm">
            <Card.Header>
              <Row className="align-items-center">
                <Col md={6}>
                  <h5 className="mb-0">Order #{order.id}</h5>
                  <small className="text-muted">Placed on {order.date}</small>
                </Col>
                <Col md={6} className="text-md-end">
                  <Badge bg={getStatusVariant(order.status)} className="fs-6">
                    {getStatusText(order.status)}
                  </Badge>
                </Col>
              </Row>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={8}>
                  <h6>Items:</h6>
                  <ul className="list-unstyled">
                    {order.items.map((item, index) => (
                      <li key={index} className="mb-1">
                        {item.quantity}x {item.name} - ${item.price}
                      </li>
                    ))}
                  </ul>
                </Col>
                <Col md={4}>
                  <div className="mb-2">
                    <strong>Total: ${order.total}</strong>
                  </div>
                  <div className="mb-2">
                    <small className="text-muted">
                      Tracking: {order.trackingNumber}
                    </small>
                  </div>
                  <div>
                    <small className="text-muted">
                      Estimated Delivery: {order.estimatedDelivery}
                    </small>
                  </div>
                </Col>
              </Row>
              {/* Order Progress */}
              <div className="mt-4">
                <h6>Order Progress:</h6>
                <div className="progress" style={{ height: '10px' }}>
                  <div 
                    className={`progress-bar ${
                      order.status === 'processing' ? 'bg-warning w-25' :
                      order.status === 'shipped' ? 'bg-info w-75' :
                      order.status === 'delivered' ? 'bg-success w-100' :
                      'bg-secondary'
                    }`}
                  ></div>
                </div>
                <div className="d-flex justify-content-between mt-2">
                  <small>Ordered</small>
                  <small>Processing</small>
                  <small>Shipped</small>
                  <small>Delivered</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        ))
      )}
    </Container>
  );
};
export default OrdersTracking;