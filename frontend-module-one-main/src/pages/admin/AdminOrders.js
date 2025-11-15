import React from 'react';
import { Table, Button, Badge, Card, Dropdown } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { updateOrderStatus } from '../../redux/slices/ordersSlice';
import { showToast } from '../../redux/slices/toastSlice';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisV } from '@fortawesome/free-solid-svg-icons';
const AdminOrders = () => {
  const dispatch = useDispatch();
  const { orders } = useSelector(state => state.orders);
  
  const orderStatuses = [
    'processing',
    'confirmed',
    'shipped',
    'delivered',
    'cancelled'
  ];
  const getStatusVariant = (status) => {
    switch (status) {
      case 'processing': return 'warning';
      case 'confirmed': return 'info';
      case 'shipped': return 'primary';
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };
  const handleStatusUpdate = (orderId, newStatus) => {
    dispatch(updateOrderStatus({ orderId, status: newStatus }));
    dispatch(showToast({ 
      message: `Order status updated to ${newStatus}`, 
      type: 'success' 
    }));
  };
  const mockOrders = [
    {
      id: 'ORD-001',
      customer: 'John Doe',
      date: '2024-01-15',
      items: [
        { name: 'Organic Apples', quantity: 2, price: 4.99 },
        { name: 'Fresh Carrots', quantity: 1, price: 3.49 }
      ],
      total: 13.47,
      status: 'processing',
      shippingAddress: '123 Green St, Eco City'
    },
    {
      id: 'ORD-002',
      customer: 'Jane Smith',
      date: '2024-01-16',
      items: [
        { name: 'Organic Spinach', quantity: 1, price: 2.99 }
      ],
      total: 3.29,
      status: 'shipped',
      shippingAddress: '456 Organic Ave, Green Town'
    }
  ];
  const displayOrders = orders.length > 0 ? orders : mockOrders;
  return (
    <div>
      <h2 className="mb-4">Manage Orders</h2>
      
      <Card>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table responsive striped hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Shipping Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {displayOrders.map(order => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.id}</strong>
                    </td>
                    <td>{order.customer}</td>
                    <td>{order.date}</td>
                    <td>
                      <small>
                        {order.items.map((item, index) => (
                          <div key={index}>
                            {item.quantity}x {item.name}
                          </div>
                        ))}
                      </small>
                    </td>
                    <td>${order.total}</td>
                    <td>
                      <Badge bg={getStatusVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </td>
                    <td>
                      <small>{order.shippingAddress}</small>
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="outline-success" size="sm">
                          <FontAwesomeIcon icon={faEllipsisV} />
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          {orderStatuses.map(status => (
                            <Dropdown.Item
                              key={status}
                              onClick={() => handleStatusUpdate(order.id, status)}
                              disabled={order.status === status}
                            >
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Dropdown.Item>
                          ))}
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
};
export default AdminOrders;