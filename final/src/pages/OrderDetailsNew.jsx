import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  ArrowLeft, 
  Package, 
  Truck,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Loader2,
  AlertCircle,
  Clock,
  Check,
  X,
  Star,
  Download,
  Copy,
  Calendar,
  User,
  ShoppingBag,
  Receipt,
  ChevronRight,
  Heart,
  Share2
} from 'lucide-react';
import { fetchOrderById, clearCurrentOrder } from '../store/slices/ordersSlice';

/**
 * Enhanced OrderDetails Component
 * 
 * Features:
 * - Dynamic order data fetching
 * - Currency conversion support
 * - Order status tracking
 * - Item details with images
 * - Shipping information
 * - Payment details
 * - User-friendly interface matching Figma design
 * - Responsive design
 */
const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Local state
  const [activeTab, setActiveTab] = useState('details');
  const [showFullAddress, setShowFullAddress] = useState(false);

  // Redux state
  const { 
    currentOrder: order, 
    currentOrderLoading: loading, 
    currentOrderError: error 
  } = useSelector(state => state.orders);

  // Fetch order details on mount
  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderById(orderId));
    }
    
    // Cleanup when component unmounts
    return () => {
      dispatch(clearCurrentOrder());
    };
  }, [orderId, dispatch]);

  // Status color mapping
  const getStatusColor = (status) => {
    const colorMap = {
      'Pending': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Processing': 'bg-blue-100 text-blue-800 border-blue-200',
      'Confirmed': 'bg-green-100 text-green-800 border-green-200',
      'Shipped': 'bg-purple-100 text-purple-800 border-purple-200',
      'Out for Delivery': 'bg-orange-100 text-orange-800 border-orange-200',
      'Delivered': 'bg-green-100 text-green-800 border-green-200',
      'Cancelled': 'bg-red-100 text-red-800 border-red-200',
      'Returned': 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colorMap[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  // Payment status color
  const getPaymentStatusColor = (status) => {
    const colorMap = {
      'Paid': 'text-green-600',
      'Pending': 'text-yellow-600',
      'Failed': 'text-red-600',
      'Refunded': 'text-blue-600'
    };
    return colorMap[status] || 'text-gray-600';
  };

  // Format currency
  const formatCurrency = (amount, currency = 'INR') => {
    if (!amount) return '₹0';
    
    const symbols = {
      'INR': '₹',
      'USD': '$',
      'EUR': '€',
      'GBP': '£'
    };
    
    const symbol = symbols[currency] || '₹';
    
    const formatter = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
    
    return `${symbol}${formatter.format(amount)}`;
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Copy order ID to clipboard
  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(order._id);
      // You could add a toast notification here
      alert('Order ID copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy order ID:', err);
    }
  };

  // Calculate order summary
  const orderSummary = useMemo(() => {
    if (!order) return null;
    
    let subtotal = 0;
    const items = order.cart || order.item_quantities || [];
    
    items.forEach(item => {
      const price = item.price || item.item_id?.price || 0;
      const quantity = item.quantity || 1;
      subtotal += price * quantity;
    });

    const shippingCost = order.shipping_cost || 0;
    const discount = order.discount_amount || 0;
    const tax = order.tax_amount || 0;
    const total = order.total_amount || (subtotal + shippingCost + tax - discount);

    return {
      subtotal,
      shippingCost,
      discount,
      tax,
      total,
      currency: order.currency?.code || 'INR'
    };
  }, [order]);

  // Get order timeline
  const getOrderTimeline = () => {
    if (!order) return [];
    
    const timeline = [
      {
        status: 'Order Placed',
        date: order.created_at,
        completed: true,
        icon: ShoppingBag,
        description: 'Your order has been successfully placed'
      },
      {
        status: 'Payment Confirmed',
        date: order.payment_status === 'Paid' ? order.created_at : null,
        completed: order.payment_status === 'Paid',
        icon: CreditCard,
        description: 'Payment has been processed successfully'
      },
      {
        status: 'Processing',
        date: order.order_status === 'Processing' ? order.updated_at : null,
        completed: ['Processing', 'Shipped', 'Delivered'].includes(order.order_status),
        icon: Package,
        description: 'Your order is being prepared for shipment'
      },
      {
        status: 'Shipped',
        date: order.order_status === 'Shipped' ? order.updated_at : null,
        completed: ['Shipped', 'Delivered'].includes(order.order_status),
        icon: Truck,
        description: 'Your order is on its way'
      },
      {
        status: 'Delivered',
        date: order.order_status === 'Delivered' ? order.updated_at : null,
        completed: order.order_status === 'Delivered',
        icon: Check,
        description: 'Order delivered successfully'
      }
    ];

    return timeline;
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 mx-auto mb-4 text-red-600" />
          <p className="text-red-600 mb-4">Failed to load order details</p>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => dispatch(fetchOrderById(orderId))}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Order not found
  if (!order) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <Package className="h-8 w-8 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 mb-6">Order not found</p>
          <button 
            onClick={() => navigate('/orders')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Orders
          </button>
        </div>
      </div>
    );
  }

  const timeline = getOrderTimeline();
  const orderItems = order.cart || order.item_quantities || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back</span>
            </button>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={copyOrderId}
                className="flex items-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Copy className="h-4 w-4" />
                <span>Copy ID</span>
              </button>
              
              <button className="flex items-center space-x-2 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Order #{order._id?.slice(-8)}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDate(order.created_at)}
              </p>
            </div>
            
            <div className="text-right">
              <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.order_status)}`}>
                {order.order_status}
              </div>
              <div className={`text-sm mt-1 ${getPaymentStatusColor(order.payment_status)}`}>
                Payment: {order.payment_status}
              </div>
            </div>
          </div>
        </div>

        {/* Order Timeline */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Status</h2>
          <div className="space-y-4">
            {timeline.map((item, index) => {
              const IconComponent = item.icon;
              return (
                <div key={index} className="flex items-start space-x-4">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    item.completed 
                      ? 'bg-green-100 border-green-500 text-green-700' 
                      : 'bg-gray-100 border-gray-300 text-gray-400'
                  }`}>
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-medium ${
                        item.completed ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {item.status}
                      </p>
                      {item.date && (
                        <p className="text-xs text-gray-500">
                          {formatDate(item.date)}
                        </p>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Order Items ({orderItems.length})
              </h2>
              <div className="space-y-4">
                {orderItems.map((item, index) => {
                  const itemData = item.item_id || item;
                  const itemName = itemData?.name || itemData?.productName || 'Unknown Item';
                  const itemPrice = item.price || itemData?.price || 0;
                  const itemQuantity = item.quantity || 1;
                  const itemImage = itemData?.image || itemData?.imageUrl || '/api/placeholder/80/80';
                  
                  return (
                    <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex-shrink-0">
                        <img
                          src={itemImage}
                          alt={itemName}
                          className="h-16 w-16 object-cover rounded-lg"
                          onError={(e) => {
                            e.target.src = '/api/placeholder/80/80';
                          }}
                        />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {itemName}
                        </h3>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-sm text-gray-500">
                            Qty: {itemQuantity}
                          </span>
                          {item.size && (
                            <span className="text-sm text-gray-500">
                              Size: {item.size}
                            </span>
                          )}
                          {item.color && (
                            <span className="text-sm text-gray-500">
                              Color: {item.color}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {formatCurrency(itemPrice, orderSummary?.currency)}
                        </p>
                        {itemQuantity > 1 && (
                          <p className="text-xs text-gray-500">
                            {formatCurrency(itemPrice * itemQuantity, orderSummary?.currency)} total
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Order Summary & Details */}
          <div className="space-y-6">
            {/* Order Summary */}
            {orderSummary && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">
                      {formatCurrency(orderSummary.subtotal, orderSummary.currency)}
                    </span>
                  </div>
                  
                  {orderSummary.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Discount</span>
                      <span className="text-green-600">
                        -{formatCurrency(orderSummary.discount, orderSummary.currency)}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="text-gray-900">
                      {orderSummary.shippingCost === 0 
                        ? 'Free' 
                        : formatCurrency(orderSummary.shippingCost, orderSummary.currency)
                      }
                    </span>
                  </div>
                  
                  {orderSummary.tax > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Tax</span>
                      <span className="text-gray-900">
                        {formatCurrency(orderSummary.tax, orderSummary.currency)}
                      </span>
                    </div>
                  )}
                  
                  <div className="border-t pt-3">
                    <div className="flex justify-between">
                      <span className="text-base font-semibold text-gray-900">Total</span>
                      <span className="text-base font-semibold text-gray-900">
                        {formatCurrency(orderSummary.total, orderSummary.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Shipping Address */}
            {order.shipping_address && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h2>
                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-4 w-4 text-gray-400 mt-1 flex-shrink-0" />
                    <div className="text-sm text-gray-600">
                      <p className="font-medium text-gray-900">
                        {order.shipping_address.name || `${order.user?.firstName} ${order.user?.lastName}`.trim()}
                      </p>
                      <p>{order.shipping_address.street}</p>
                      <p>
                        {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zipCode}
                      </p>
                      <p>{order.shipping_address.country}</p>
                    </div>
                  </div>
                  
                  {order.shipping_address.phone && (
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {order.shipping_address.phone}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Payment Details */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h2>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <CreditCard className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Payment Method: {order.payment_method || 'Online'}
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Receipt className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-600">
                    Payment ID: {order.payment_id || 'N/A'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm font-medium text-gray-900">Status:</span>
                  <span className={`text-sm font-medium ${getPaymentStatusColor(order.payment_status)}`}>
                    {order.payment_status}
                  </span>
                </div>
              </div>
            </div>

            {/* Tracking Information */}
            {order.trackingId && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Tracking Information</h2>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Truck className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">
                      Tracking ID: {order.trackingId}
                    </span>
                  </div>
                  
                  {order.courier_name && (
                    <div className="flex items-center space-x-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        Courier: {order.courier_name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {order.order_status === 'Delivered' && (
          <div className="mt-6 flex justify-center space-x-4">
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Leave a Review
            </button>
            <button className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
              Request Return
            </button>
            <button className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Buy Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderDetails;
