"use client"

"use client";

import { useState } from 'react';
import { 
  ShoppingCart, 
  Plus, 
  Search, 
  ScanLine,
  Receipt,
  DollarSign,
  Percent,
  Calculator,
  User,
  Calendar,
  Clock,
  Edit3,
  Trash2,
  Eye,
  Download,
  Printer,
  CreditCard,
  Banknote,
  Smartphone
} from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  brand: string;
  unitPrice: number;
  quantity: number;
  batchNumber: string;
  expiryDate: string;
  discount: number;
}

interface Sale {
  id: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'card' | 'upi';
  status: 'completed' | 'pending' | 'cancelled';
}

export default function SalesManagement({ userRole }: { userRole: 'admin' | 'worker' }) {
  const [activeTab, setActiveTab] = useState('new-sale');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'upi'>('cash');
  const [globalDiscount, setGlobalDiscount] = useState(0);

  // Sample medicine inventory for search
  const medicines = [
    {
      id: "MED001",
      name: "Paracetamol 500mg",
      brand: "Crocin",
      unitPrice: 2.50,
      stockQuantity: 150,
      batchNumber: "BT001",
      expiryDate: "2026-03-15",
      barcode: "1234567890123"
    },
    {
      id: "MED002", 
      name: "Amoxicillin 250mg",
      brand: "Novamox",
      unitPrice: 15.75,
      stockQuantity: 8,
      batchNumber: "BT002",
      expiryDate: "2025-12-20",
      barcode: "2345678901234"
    },
    {
      id: "MED003",
      name: "Vitamin D3",
      brand: "HealthPlus",
      unitPrice: 8.25,
      stockQuantity: 75,
      batchNumber: "BT003",
      expiryDate: "2026-08-10",
      barcode: "3456789012345"
    }
  ];

  // Sample sales history
  const [salesHistory] = useState<Sale[]>([
    {
      id: "INV001",
      date: "2025-08-30",
      time: "10:30 AM",
      customerName: "John Doe",
      customerPhone: "+91 98765 43210",
      items: [
        {
          id: "MED001",
          name: "Paracetamol 500mg",
          brand: "Crocin",
          unitPrice: 2.50,
          quantity: 2,
          batchNumber: "BT001",
          expiryDate: "2026-03-15",
          discount: 0
        }
      ],
      subtotal: 5.00,
      discount: 0,
      tax: 0.90,
      total: 5.90,
      paymentMethod: 'cash',
      status: 'completed'
    }
  ]);

  const filteredMedicines = medicines.filter(med => 
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.barcode.includes(barcodeInput)
  );

  const addToCart = (medicine: any) => {
    const existingItem = cart.find(item => item.id === medicine.id);
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.id === medicine.id 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        id: medicine.id,
        name: medicine.name,
        brand: medicine.brand,
        unitPrice: medicine.unitPrice,
        quantity: 1,
        batchNumber: medicine.batchNumber,
        expiryDate: medicine.expiryDate,
        discount: 0
      }]);
    }
  };

  const updateCartQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart(cart.map(item => 
      item.id === id ? { ...item, quantity } : item
    ));
  };

  const updateItemDiscount = (id: string, discount: number) => {
    setCart(cart.map(item => 
      item.id === id ? { ...item, discount } : item
    ));
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => {
      const itemTotal = item.unitPrice * item.quantity;
      const itemDiscount = (itemTotal * item.discount) / 100;
      return sum + (itemTotal - itemDiscount);
    }, 0);
  };

  const calculateTax = () => {
    const subtotal = calculateSubtotal();
    const globalDiscountAmount = (subtotal * globalDiscount) / 100;
    const discountedSubtotal = subtotal - globalDiscountAmount;
    return discountedSubtotal * 0.18; // 18% GST
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const globalDiscountAmount = (subtotal * globalDiscount) / 100;
    const tax = calculateTax();
    return subtotal - globalDiscountAmount + tax;
  };

  const processSale = () => {
    if (cart.length === 0) {
      alert('Cart is empty!');
      return;
    }

    if (!customerInfo.name || !customerInfo.phone) {
      alert('Please enter customer details!');
      return;
    }

    // Process the sale (in real app, this would hit an API)
    const newSale: Sale = {
      id: `INV${String(salesHistory.length + 1).padStart(3, '0')}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString(),
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      items: [...cart],
      subtotal: calculateSubtotal(),
      discount: globalDiscount,
      tax: calculateTax(),
      total: calculateTotal(),
      paymentMethod,
      status: 'completed'
    };

    // Clear the cart and customer info
    setCart([]);
    setCustomerInfo({ name: '', phone: '', email: '' });
    setGlobalDiscount(0);
    setBarcodeInput('');
    setSearchTerm('');

    alert(`Sale completed! Invoice ID: ${newSale.id}`);
  };

  const tabs = userRole === 'admin' 
    ? [
        { id: 'new-sale', label: 'New Sale', icon: Plus },
        { id: 'sales-history', label: 'Sales History', icon: Receipt },
        { id: 'analytics', label: 'Analytics', icon: Calculator }
      ]
    : [
        { id: 'new-sale', label: 'New Sale', icon: Plus },
        { id: 'sales-history', label: 'Recent Sales', icon: Receipt }
      ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales & Billing</h1>
        <p className="text-gray-600">
          {userRole === 'admin' 
            ? 'Complete sales management with analytics and reporting'
            : 'Process daily sales and manage customer billing'
          }
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 mb-8">
        <div className="flex border-b border-gray-200">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'new-sale' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Medicine Search & Cart */}
              <div className="lg:col-span-2 space-y-6">
                {/* Barcode Scanner */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    <ScanLine className="w-5 h-5 text-blue-600" />
                    <input
                      type="text"
                      placeholder="Scan barcode or enter manually"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      className="flex-1 px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                      Add
                    </button>
                  </div>
                </div>

                {/* Medicine Search */}
                <div>
                  <div className="relative mb-4">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search medicines..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  {/* Medicine List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                    {filteredMedicines.map(medicine => (
                      <div key={medicine.id} className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold text-gray-900">{medicine.name}</h4>
                            <p className="text-sm text-gray-600">{medicine.brand}</p>
                          </div>
                          <span className="text-lg font-bold text-green-600">₹{medicine.unitPrice}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-500">Stock: {medicine.stockQuantity}</span>
                          <button
                            onClick={() => addToCart(medicine)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cart Items */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Cart Items ({cart.length})</h3>
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.id} className="bg-white p-4 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-600">{item.brand}</p>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <label className="text-sm text-gray-600">Qty:</label>
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateCartQuantity(item.id, parseInt(e.target.value))}
                                className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                              />
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <label className="text-sm text-gray-600">Disc %:</label>
                              <input
                                type="number"
                                min="0"
                                max="100"
                                value={item.discount}
                                onChange={(e) => updateItemDiscount(item.id, parseFloat(e.target.value) || 0)}
                                className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                              />
                            </div>
                            
                            <span className="font-semibold text-gray-900 min-w-[80px] text-right">
                              ₹{((item.unitPrice * item.quantity) * (1 - item.discount / 100)).toFixed(2)}
                            </span>
                            
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-600 hover:bg-red-50 p-1 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {cart.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Cart is empty. Add medicines to get started.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Customer Info & Billing */}
              <div className="space-y-6">
                {/* Customer Information */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                      <input
                        type="text"
                        value={customerInfo.name}
                        onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Customer name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                      <input
                        type="tel"
                        value={customerInfo.phone}
                        onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Phone number"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Email (optional)"
                      />
                    </div>
                  </div>
                </div>

                {/* Billing Summary */}
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Billing Summary</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-semibold">₹{calculateSubtotal().toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Global Discount:</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={globalDiscount}
                          onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                        <span>%</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax (18% GST):</span>
                      <span className="font-semibold">₹{calculateTax().toFixed(2)}</span>
                    </div>
                    
                    <div className="border-t pt-3">
                      <div className="flex justify-between">
                        <span className="text-lg font-bold">Total:</span>
                        <span className="text-lg font-bold text-green-600">₹{calculateTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setPaymentMethod('cash')}
                        className={`p-2 rounded-lg border text-center ${
                          paymentMethod === 'cash' 
                            ? 'border-blue-600 bg-blue-50 text-blue-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <Banknote className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-xs">Cash</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('card')}
                        className={`p-2 rounded-lg border text-center ${
                          paymentMethod === 'card' 
                            ? 'border-blue-600 bg-blue-50 text-blue-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-xs">Card</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('upi')}
                        className={`p-2 rounded-lg border text-center ${
                          paymentMethod === 'upi' 
                            ? 'border-blue-600 bg-blue-50 text-blue-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <Smartphone className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-xs">UPI</span>
                      </button>
                    </div>
                  </div>

                  {/* Complete Sale Button */}
                  <button
                    onClick={processSale}
                    disabled={cart.length === 0}
                    className="w-full mt-6 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                  >
                    <Receipt className="w-5 h-5" />
                    Complete Sale
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sales-history' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-900">Sales History</h3>
                {userRole === 'admin' && (
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                )}
              </div>

              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Invoice ID</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Customer</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Date & Time</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Items</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Total</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Payment</th>
                        <th className="text-center py-3 px-4 font-semibold text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {salesHistory.map(sale => (
                        <tr key={sale.id} className="hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium text-blue-600">{sale.id}</td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{sale.customerName}</p>
                              <p className="text-sm text-gray-600">{sale.customerPhone}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="text-gray-900">{sale.date}</p>
                              <p className="text-sm text-gray-600">{sale.time}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">{sale.items.length} items</td>
                          <td className="py-3 px-4 font-semibold text-green-600">₹{sale.total.toFixed(2)}</td>
                          <td className="py-3 px-4">
                            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-600">
                              {sale.paymentMethod.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex justify-center gap-2">
                              <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-gray-600 hover:bg-gray-50 rounded">
                                <Printer className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && userRole === 'admin' && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Sales Analytics</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Today's Sales</h4>
                  <p className="text-3xl font-bold text-green-600">₹2,847</p>
                  <p className="text-sm text-gray-600">+12% from yesterday</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">This Month</h4>
                  <p className="text-3xl font-bold text-blue-600">₹45,231</p>
                  <p className="text-sm text-gray-600">+8% from last month</p>
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Total Transactions</h4>
                  <p className="text-3xl font-bold text-purple-600">1,247</p>
                  <p className="text-sm text-gray-600">+15% from last month</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
