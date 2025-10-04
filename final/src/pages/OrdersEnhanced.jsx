import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Filter,
  Calendar,
  ChevronDown,
  RotateCw,
  Eye,
  Edit,
  Download,
  MoreHorizontal,
  X,
  Printer,
  Scan,
  Share2,
  Check,
  AlertCircle,
  Package,
  Truck,
  User,
  FileText,
  ArrowLeft,
  Search,
  CheckSquare,
  Square,
  Users,
  TrendingUp,
  Clock,
  ShoppingBag,
  DollarSign,
  Plus,
  ExternalLink,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Shield,
  Navigation,
  Zap
} from "lucide-react";
import useOrderManagement from "../hooks/useOrderManagement";

/**
 * Enhanced Statistics Dashboard Component with Shiprocket Integration
 */
const StatisticsDashboard = React.memo(({ statistics, loading, shiprocketStats }) => {
  const statsData = [
    {
      title: "Total Orders",
      value: statistics.totalOrders || 0,
      icon: ShoppingBag,
      color: "bg-blue-500",
      textColor: "text-blue-600"
    },
    {
      title: "Pending Orders",
      value: statistics.pendingOrders || 0,
      icon: Clock,
      color: "bg-yellow-500",
      textColor: "text-yellow-600"
    },
    {
      title: "Shipped Orders",
      value: shiprocketStats?.shippedOrders || 0,
      icon: Truck,
      color: "bg-purple-500",
      textColor: "text-purple-600"
    },
    {
      title: "Delivered Orders",
      value: statistics.deliveredOrders || 0,
      icon: Check,
      color: "bg-green-500",
      textColor: "text-green-600"
    },
    {
      title: "Total Revenue",
      value: `₹${(statistics.totalRevenue || 0).toLocaleString()}`,
      icon: DollarSign,
      color: "bg-indigo-500",
      textColor: "text-indigo-600"
    },
    {
      title: "AWB Generated",
      value: shiprocketStats?.awbGenerated || 0,
      icon: Package,
      color: "bg-orange-500",
      textColor: "text-orange-600"
    },
    {
      title: "Auto-Assigned",
      value: shiprocketStats?.autoAssigned || 0,
      icon: Zap,
      color: "bg-emerald-500",
      textColor: "text-emerald-600"
    }
  ];

  if (loading.statistics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-6 mb-8">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="bg-white p-6 rounded-lg shadow animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-6 mb-8">
      {statsData.map((stat, index) => (
        <div key={index} className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
            <div className={`${stat.color} p-3 rounded-full`}>
              <stat.icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
});

/**
 * Enhanced Order Row Component with Shiprocket Integration
 */
const OrderRow = React.memo(({ 
  order, 
  isSelected, 
  onSelect, 
  onViewDetails, 
  onUpdateStatus, 
  onAccept, 
  onReject, 
  onAllotVendor,
  onCreateShipment,
  onTrackShipment,
  onGenerateAWB,
  onPrintLabel,
  onCancelOrder,
  vendors,
  statusOptions,
  getStatusColor,
  getCourierStatusColor,
  formatDate
}) => {
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showVendorMenu, setShowVendorMenu] = useState(false);
  const [showShiprocketMenu, setShowShiprocketMenu] = useState(false);

  const getShiprocketStatus = (order) => {
    const statusConfig = {
      'AWB Generated': { condition: () => order.awb_code, color: 'text-green-600' },
      'Shipment Created': { condition: () => order.shiprocket_shipment_id && !order.awb_code, color: 'text-blue-600' },
      'Ready to Ship': { condition: () => order.order_status === 'accepted' && !order.shiprocket_shipment_id, color: 'text-yellow-600' },
      'Auto-Assigned': { condition: () => order.auto_assigned, color: 'text-emerald-600' },
      'Not Shipped': { condition: () => true, color: 'text-gray-600' }
    };

    for (const [status, config] of Object.entries(statusConfig)) {
      if (config.condition()) {
        return { status, color: config.color };
      }
    }
    return { status: 'Not Shipped', color: 'text-gray-600' };
  };

  const shiprocketStatus = getShiprocketStatus(order);

  return (
    <tr className="hover:bg-gray-50 border-b border-gray-200">
      <td className="px-6 py-4">
        <button
          onClick={() => onSelect(order._id)}
          className="text-gray-500 hover:text-gray-700"
        >
          {isSelected ? (
            <CheckSquare className="h-5 w-5 text-blue-600" />
          ) : (
            <Square className="h-5 w-5" />
          )}
        </button>
      </td>
      
      <td className="px-6 py-4">
        <div className="text-sm font-medium text-gray-900">
          #{order._id?.slice(-8) || order.razorpay_order_id?.slice(-8)}
        </div>
        <div className="text-sm text-gray-500">
          {formatDate(order.created_at)}
        </div>
        {order.awb_code && (
          <div className="text-xs text-blue-600 font-medium">
            AWB: {order.awb_code}
          </div>
        )}
      </td>

      <td className="px-6 py-4">
        <div className="flex items-center">
          {order.cart?.[0]?.itemId?.image && (
            <img
              src={order.cart[0].itemId.image}
              alt="Product"
              className="h-10 w-10 rounded-full object-cover mr-3"
            />
          )}
          <div>
            <div className="text-sm font-medium text-gray-900">
              {order.user?.displayName || order.user?.firstName + ' ' + order.user?.lastName || 'N/A'}
            </div>
            <div className="text-sm text-gray-500">
              {order.user?.email}
            </div>
            {order.user?.phoneNumber && (
              <div className="text-xs text-gray-500">
                📞 {order.user.phoneNumber}
              </div>
            )}
          </div>
        </div>
      </td>

      <td className="px-6 py-4">
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.order_status)}`}>
          {order.order_status || 'Pending'}
        </span>
      </td>

      <td className="px-6 py-4">
        <span className={`text-sm font-medium ${getCourierStatusColor(order.shipping_status)}`}>
          {order.shipping_status || 'Pending'}
        </span>
        {order.courier_name && (
          <div className="text-xs text-gray-500 mt-1">
            via {order.courier_name}
          </div>
        )}
        {order.expected_delivery_date && (
          <div className="text-xs text-green-600 mt-1">
            ETA: {new Date(order.expected_delivery_date).toLocaleDateString()}
          </div>
        )}
      </td>

      <td className="px-6 py-4">
        <div className={`text-sm font-medium ${shiprocketStatus.color}`}>
          {shiprocketStatus.status}
        </div>
        
        {/* AWB Code */}
        {order.awb_code && (
          <div className="text-xs text-gray-600 mt-1">
            AWB: {order.awb_code}
          </div>
        )}
        
        {/* Courier Partner */}
        {order.courier_partner && (
          <div className="text-xs text-blue-600 mt-1">
            {order.courier_partner}
          </div>
        )}
        
        {/* Shipment ID */}
        {order.shiprocket_shipment_id && (
          <div className="text-xs text-gray-500 mt-1">
            ID: {order.shiprocket_shipment_id}
          </div>
        )}
        
        {/* Tracking Link */}
        {order.tracking_url && (
          <a 
            href={order.tracking_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-blue-600 hover:underline flex items-center mt-1"
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Track Package
          </a>
        )}
        
        {/* Auto-assigned indicator */}
        {order.auto_assigned && (
          <div className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800 mt-1">
            <Zap className="h-3 w-3 mr-1" />
            Auto-assigned
          </div>
        )}
      </td>

      <td className="px-6 py-4">
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          order.vendorAllotted ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {order.vendorAllotted ? 'Assigned' : 'Not Assigned'}
        </span>
      </td>

      <td className="px-6 py-4 text-sm text-gray-900 font-medium">
        ₹{(order.total_amount || order.totalAmount || 0).toLocaleString()}
      </td>

      <td className="px-6 py-4">
        <div className="flex items-center space-x-2">
          {/* View Details */}
          <button
            onClick={() => onViewDetails(order._id)}
            className="text-blue-600 hover:text-blue-800"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Shiprocket Actions */}
          <div className="relative">
            <button
              onClick={() => setShowShiprocketMenu(!showShiprocketMenu)}
              className="text-purple-600 hover:text-purple-800"
              title="Shiprocket Actions"
            >
              <Truck className="h-4 w-4" />
            </button>
            
            {showShiprocketMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
                <div className="py-1">
                  {!order.shiprocket_shipment_id && order.order_status === 'accepted' && (
                    <button
                      onClick={() => {
                        onCreateShipment(order._id);
                        setShowShiprocketMenu(false);
                      }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                    >
                      <Package className="h-4 w-4 inline mr-2" />
                      Create Shipment
                    </button>
                  )}
                  
                  {order.shiprocket_shipment_id && !order.awb_code && (
                    <button
                      onClick={() => {
                        onGenerateAWB(order._id);
                        setShowShiprocketMenu(false);
                      }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                    >
                      <FileText className="h-4 w-4 inline mr-2" />
                      Generate AWB
                    </button>
                  )}
                  
                  {order.awb_code && (
                    <>
                      <button
                        onClick={() => {
                          onTrackShipment(order._id);
                          setShowShiprocketMenu(false);
                        }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                      >
                        <Navigation className="h-4 w-4 inline mr-2" />
                        Track Shipment
                      </button>
                      
                      <button
                        onClick={() => {
                          onPrintLabel(order._id);
                          setShowShiprocketMenu(false);
                        }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                      >
                        <Printer className="h-4 w-4 inline mr-2" />
                        Print Label
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Status Update */}
          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className="text-green-600 hover:text-green-800"
              title="Update Status"
            >
              <Edit className="h-4 w-4" />
            </button>
            
            {showStatusMenu && (
              <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg z-10 border">
                <div className="py-1">
                  {statusOptions.map(status => (
                    <button
                      key={status}
                      onClick={() => {
                        onUpdateStatus(order._id, status);
                        setShowStatusMenu(false);
                      }}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left capitalize"
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Vendor Assignment */}
          {vendors.length > 0 && (
            <div className="relative">
              <button
                onClick={() => setShowVendorMenu(!showVendorMenu)}
                className="text-indigo-600 hover:text-indigo-800"
                title="Assign Vendor"
              >
                <User className="h-4 w-4" />
              </button>
              
              {showVendorMenu && (
                <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg z-10 border">
                  <div className="py-1">
                    {vendors.map(vendor => (
                      <button
                        key={vendor._id}
                        onClick={() => {
                          onAllotVendor(order._id, vendor._id);
                          setShowVendorMenu(false);
                        }}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                      >
                        {vendor.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          {order.order_status === 'pending' && (
            <>
              <button
                onClick={() => onAccept(order._id)}
                className="text-green-600 hover:text-green-800"
                title="Accept Order"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => onReject(order._id)}
                className="text-red-600 hover:text-red-800"
                title="Reject Order"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          )}

          {/* Cancel Order - Available for accepted orders with payments */}
          {(order.order_status === 'accepted' || order.order_status === 'shipped') && order.payment_status === 'completed' && (
            <button
              onClick={() => onCancelOrder(order._id)}
              className="text-orange-600 hover:text-orange-800"
              title="Cancel Order (Refund & Restore Stock)"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
});

/**
 * Enhanced Orders Component with Full Shiprocket Integration
 */
const Orders = () => {
  const navigate = useNavigate();
  const {
    // State
    orders,
    orderDetails,
    returnRequests,
    exchangeRequests,
    vendors,
    statistics,
    filters,
    sorting,
    pagination,
    loading,
    errors,
    selectedOrders,
    activeTab,
    realTimeUpdates,
    
    // Actions
    actions,
    
    // API calls
    api,
    
    // Helpers
    helpers
  } = useOrderManagement();

  // Local state for UI management
  const [statusOptions, setStatusOptions] = useState([
    'pending', 'accepted', 'rejected', 'processing', 'shipped', 'delivered', 'cancelled'
  ]);
  const [shippingStatusOptions, setShippingStatusOptions] = useState([
    'PENDING', 'PROCESSING', 'SHIPPED', 'RETRYING', 'FAILED', 'AWB_FAILED', 'In Transit', 'Delivered', 'Cancelled'
  ]);
  const [showReturnWindow, setShowReturnWindow] = useState(false);
  const [showExchangeWindow, setShowExchangeWindow] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);

  // Fetch status options
  const fetchStatusOptions = useCallback(async () => {
    try {
      const [statusResponse, shippingStatusResponse] = await Promise.all([
        fetch('/api/admin/orders/status-options', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
        }),
        fetch('/api/admin/orders/shipping-status-options', {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
        })
      ]);

      const statusData = await statusResponse.json();
      const shippingStatusData = await shippingStatusResponse.json();

      if (statusData.success) setStatusOptions(statusData.statusOptions);
      if (shippingStatusData.success) setShippingStatusOptions(shippingStatusData.shippingStatusOptions);
    } catch (error) {
      console.error('Error fetching status options:', error);
    }
  }, []);

  // Initialize data on component mount
  useEffect(() => {
    api.fetchAllOrders();
    api.fetchOrderStatistics();
    api.fetchAvailableVendors();
    fetchStatusOptions();
  }, []);

  // Calculate Shiprocket statistics from orders
  const shiprocketStats = useMemo(() => {
    const shippedCount = orders.filter(order => order.awb_code).length;
    const awbGenerated = orders.filter(order => order.awb_code).length;
    const pendingShipments = orders.filter(order => 
      order.order_status === 'accepted' && !order.shiprocket_shipment_id
    ).length;
    const autoAssignedCount = orders.filter(order => 
      order.auto_assigned || (order.shiprocket_shipment_id && order.payment_status === 'completed')
    ).length;
    
    return {
      shippedOrders: shippedCount,
      awbGenerated,
      pendingShipments,
      autoAssigned: autoAssignedCount
    };
  }, [orders]);

  // Handle filter changes
  const handleFiltersChange = useCallback((newFilters) => {
    actions.updateFilters(newFilters);
    api.fetchAllOrders({
      ...filters,
      ...newFilters,
      page: 1,
      limit: pagination.itemsPerPage,
      sortBy: sorting.field,
      sortOrder: sorting.order
    });
  }, [actions, api, filters, pagination.itemsPerPage, sorting]);

  // Handle filter reset
  const handleResetFilters = useCallback(() => {
    actions.resetFilters();
    api.fetchAllOrders({
      page: 1,
      limit: pagination.itemsPerPage,
      sortBy: sorting.field,
      sortOrder: sorting.order
    });
  }, [actions, api, pagination.itemsPerPage, sorting]);

  // Handle order actions
  const handleViewDetails = useCallback((orderId) => {
    navigate(`/order-details/${orderId}`);
  }, [navigate]);

  const handleAcceptOrder = useCallback(async (orderId) => {
    try {
      await api.acceptOrder(orderId, 'Order accepted by admin');
      api.fetchAllOrders();
      api.fetchOrderStatistics();
    } catch (error) {
      console.error('Error accepting order:', error);
    }
  }, [api]);

  const handleRejectOrder = useCallback(async (orderId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
      try {
        await api.rejectOrder(orderId, reason, 'Order rejected by admin');
        api.fetchAllOrders();
        api.fetchOrderStatistics();
      } catch (error) {
        console.error('Error rejecting order:', error);
      }
    }
  }, [api]);

  const handleAllotVendor = useCallback(async (orderId, vendorId) => {
    try {
      await api.allotVendor(orderId, vendorId, 'Vendor assigned by admin');
      api.fetchAllOrders();
    } catch (error) {
      console.error('Error allotting vendor:', error);
    }
  }, [api]);

  const handleUpdateStatus = useCallback(async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status, `Status updated to ${status}`);
      api.fetchAllOrders();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }, [api]);

  const handleCancelOrder = useCallback(async (orderId) => {
    if (!confirm('Are you sure you want to cancel this order? This will:\n- Cancel the shipment in Shiprocket\n- Process full refund through Razorpay\n- Restore inventory\n\nThis action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to cancel order');
      }

      const result = await response.json();
      
      // Refresh orders list
      api.fetchAllOrders();
      
      // Show success message
      alert(`Order cancelled successfully!\n${result.message}`);
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert(`Failed to cancel order: ${error.message}`);
    }
  }, [api]);

  // Shiprocket Integration Handlers
  const handleCreateShipment = useCallback(async (orderId) => {
    try {
      await api.createShipment(orderId);
      api.fetchAllOrders();
      alert('Shipment created successfully!');
    } catch (error) {
      console.error('Error creating shipment:', error);
      alert('Failed to create shipment. Please try again.');
    }
  }, [api]);

  const handleTrackShipment = useCallback(async (orderId) => {
    try {
      const trackingData = await api.trackShipment(orderId);
      // Open tracking in new window or show modal
      if (trackingData.tracking_url) {
        window.open(trackingData.tracking_url, '_blank');
      } else {
        alert('Tracking information not available');
      }
    } catch (error) {
      console.error('Error tracking shipment:', error);
      alert('Failed to get tracking information');
    }
  }, [api]);

  const handleGenerateAWB = useCallback(async (orderId) => {
    try {
      await api.generateAWB(orderId);
      api.fetchAllOrders();
      alert('AWB generated successfully!');
    } catch (error) {
      console.error('Error generating AWB:', error);
      alert('Failed to generate AWB. Please check Shiprocket balance.');
    }
  }, [api]);

  const handlePrintLabel = useCallback(async (orderId) => {
    try {
      const labelData = await api.getShippingLabel(orderId);
      // Open label in new window for printing
      if (labelData.label_url) {
        window.open(labelData.label_url, '_blank');
      } else {
        alert('Shipping label not available');
      }
    } catch (error) {
      console.error('Error getting shipping label:', error);
      alert('Failed to get shipping label');
    }
  }, [api]);

  const handleBulkAction = useCallback(async (orderIds, action, data) => {
    try {
      await api.bulkUpdateOrders(orderIds, action, data);
      api.fetchAllOrders();
      actions.deselectAllOrders();
    } catch (error) {
      console.error('Error performing bulk action:', error);
    }
  }, [api, actions]);

  // OrderDetails navigation is now handled by router - removed inline rendering

  if (showReturnWindow) {
    return <ReturnOrders onBack={() => setShowReturnWindow(false)} />;
  }

  if (showExchangeWindow) {
    return <ExchangeOrders onBack={() => setShowExchangeWindow(false)} />;
  }

  const filteredOrders = useMemo(() => {
    return helpers.getFilteredOrders();
  }, [helpers]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => api.fetchAllOrders()}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RotateCw className="h-4 w-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Statistics Dashboard */}
          <StatisticsDashboard 
            statistics={statistics} 
            shiprocketStats={shiprocketStats}
            loading={loading} 
          />

          {/* Automatic Courier Assignment Info */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-4 rounded-lg mt-6">
            <div className="flex items-start">
              <Zap className="h-5 w-5 text-blue-500 mt-0.5 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-blue-800 mb-1">
                  Automatic Courier Assignment
                </h3>
                <p className="text-sm text-blue-700">
                  Orders are automatically assigned to optimal couriers through Shiprocket when payment is confirmed. 
                  You can cancel orders to process refunds and restore inventory using the cancel button.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Order Filters</h2>
            {selectedOrders.length > 0 && (
              <button
                onClick={() => setShowBulkActions(!showBulkActions)}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Users className="h-4 w-4" />
                <span>Bulk Actions ({selectedOrders.length})</span>
              </button>
            )}
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.status}
                onChange={(e) => handleFiltersChange({ status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Status</option>
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Status</label>
              <select
                value={filters.shippingStatus}
                onChange={(e) => handleFiltersChange({ shippingStatus: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Shipping Status</option>
                {shippingStatusOptions.map(status => (
                  <option key={status} value={status}>
                    {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vendor Status</label>
              <select
                value={filters.vendorAssigned}
                onChange={(e) => handleFiltersChange({ vendorAssigned: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Vendors</option>
                <option value="true">Assigned</option>
                <option value="false">Not Assigned</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFiltersChange({ dateFrom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={handleResetFilters}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800"
            >
              <X className="h-4 w-4" />
              <span>Reset Filters</span>
            </button>

            <div className="text-sm text-gray-600">
              Showing {filteredOrders.length} of {orders.length} orders
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedOrders.length === orders.length && orders.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          actions.selectAllOrders();
                        } else {
                          actions.deselectAllOrders();
                        }
                      }}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Shipping
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Shiprocket
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Vendor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading.orders ? (
                  // Loading skeleton
                  Array.from({ length: 10 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-4"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                    </tr>
                  ))
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center text-gray-500">
                      <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                      <h3 className="text-lg font-medium mb-2">No orders found</h3>
                      <p className="text-sm">Try adjusting your search or filter criteria</p>
                    </td>
                  </tr>
                ) : (
                  orders.map(order => (
                    <OrderRow
                      key={order._id}
                      order={order}
                      isSelected={helpers.isOrderSelected(order._id)}
                      onSelect={actions.toggleOrderSelection}
                      onViewDetails={handleViewDetails}
                      onUpdateStatus={handleUpdateStatus}
                      onAccept={handleAcceptOrder}
                      onReject={handleRejectOrder}
                      onAllotVendor={handleAllotVendor}
                      onCreateShipment={handleCreateShipment}
                      onTrackShipment={handleTrackShipment}
                      onGenerateAWB={handleGenerateAWB}
                      onPrintLabel={handlePrintLabel}
                      onCancelOrder={handleCancelOrder}
                      vendors={vendors}
                      statusOptions={statusOptions}
                      getStatusColor={helpers.getStatusColor}
                      getCourierStatusColor={helpers.getCourierStatusColor}
                      formatDate={helpers.formatDate}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6 rounded-lg shadow">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => actions.updatePagination({ currentPage: pagination.currentPage - 1 })}
                disabled={pagination.currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => actions.updatePagination({ currentPage: pagination.currentPage + 1 })}
                disabled={pagination.currentPage === pagination.totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{' '}
                  <span className="font-medium">
                    {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1}
                  </span>{' '}
                  to{' '}
                  <span className="font-medium">
                    {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium">{pagination.totalItems}</span> results
                </p>
              </div>
              
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => actions.updatePagination({ currentPage: page })}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        page === pagination.currentPage
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
