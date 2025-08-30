"use client";

import { useState, useEffect } from 'react';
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
  Smartphone,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  AlertCircle
} from 'lucide-react';

interface Medicine {
  id: string;
  name: string;
  brand?: string;
  sellingPrice: number;
  quantity: number;
  batchNumber: string;
  expiryDate: string;
  barcode?: string;
  unitType: string;
}

interface CartItem {
  medicineId: string;
  name: string;
  brand?: string;
  originalPrice: number; // Database price (for reference)
  unitPrice: number;     // Actual selling price (can be modified)
  quantity: number;
  batchNumber: string;
  expiryDate: string;
  discountAmount: number;
  totalPrice: number;
}

interface Sale {
  id: string;
  saleNumber: string;
  customer?: {
    id: string;
    name: string;
    phone?: string;
    email?: string;
  };
  user: {
    id: string;
    name: string;
  };
  saleItems: {
    id: string;
    medicine: {
      id: string;
      name: string;
      brand?: string;
      unitType: string;
    };
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  saleDate: string;
  notes?: string;
}

interface SalesAnalytics {
  totalRevenue: number;
  totalTransactions: number;
  totalDiscount: number;
  totalTax: number;
  averageTransactionValue: number;
  revenueGrowth: number;
  transactionGrowth: number;
  topMedicines: Array<{
    medicine: {
      id: string;
      name: string;
      brand?: string;
    };
    quantitySold: number;
    revenue: number;
  }>;
  paymentMethodStats: Array<{
    paymentMethod: string;
    _sum: { totalAmount: number };
    _count: number;
  }>;
}

export default function SalesManagement({ userRole }: { userRole: 'admin' | 'staff' }) {
  const [activeTab, setActiveTab] = useState('new-sale');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [analytics, setAnalytics] = useState<SalesAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [selectedSaleForPrint, setSelectedSaleForPrint] = useState<Sale | null>(null);

  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'UPI'>('CASH');
  const [globalDiscountPercent, setGlobalDiscountPercent] = useState(0);
  const [notes, setNotes] = useState('');

  // Fetch medicines for search
  const fetchMedicines = async () => {
    try {
      const response = await fetch('/api/medicines');
      if (response.ok) {
        const data = await response.json();
        setMedicines(data.medicines || []);
      }
    } catch (error) {
      console.error('Error fetching medicines:', error);
    }
  };

  // Fetch sales history
  const fetchSales = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/sales?limit=20');
      if (response.ok) {
        const data = await response.json();
        setSales(data.sales || []);
      }
    } catch (error) {
      console.error('Error fetching sales:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch analytics
  const fetchAnalytics = async (period = 'today') => {
    try {
      const response = await fetch(`/api/sales/analytics?period=${period}`);
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  // Filter medicines by search term and barcode
  const filteredMedicines = medicines.filter(med => 
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (med.brand && med.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (barcodeInput && med.barcode && med.barcode.includes(barcodeInput))
  );

  // Add medicine to cart
  const addToCart = (medicine: Medicine) => {
    if (medicine.quantity <= 0) {
      alert('This medicine is out of stock!');
      return;
    }

    const existingItem = cart.find(item => item.medicineId === medicine.id);
    
    if (existingItem) {
      if (existingItem.quantity >= medicine.quantity) {
        alert('Cannot add more than available stock!');
        return;
      }
      updateCartQuantity(medicine.id, existingItem.quantity + 1);
    } else {
      const newItem: CartItem = {
        medicineId: medicine.id,
        name: medicine.name,
        brand: medicine.brand,
        originalPrice: medicine.sellingPrice, // Store original DB price
        unitPrice: medicine.sellingPrice,     // Current selling price (editable)
        quantity: 1,
        batchNumber: medicine.batchNumber,
        expiryDate: medicine.expiryDate,
        discountAmount: 0,
        totalPrice: medicine.sellingPrice,
      };
      setCart([...cart, newItem]);
    }
  };

  // Update cart item quantity
  const updateCartQuantity = (medicineId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(medicineId);
      return;
    }

    const medicine = medicines.find(m => m.id === medicineId);
    if (medicine && quantity > medicine.quantity) {
      alert('Cannot exceed available stock!');
      return;
    }

    setCart(cart.map(item => {
      if (item.medicineId === medicineId) {
        const totalPrice = (item.unitPrice * quantity) - item.discountAmount;
        return { ...item, quantity, totalPrice };
      }
      return item;
    }));
  };

  // Update item discount
  const updateItemDiscount = (medicineId: string, discountAmount: number) => {
    setCart(cart.map(item => {
      if (item.medicineId === medicineId) {
        const totalPrice = (item.unitPrice * item.quantity) - discountAmount;
        return { ...item, discountAmount, totalPrice };
      }
      return item;
    }));
  };

  // Update item unit price
  const updateItemPrice = (medicineId: string, newPrice: number) => {
    if (newPrice < 0) return; // Prevent negative prices
    
    setCart(cart.map(item => {
      if (item.medicineId === medicineId) {
        const totalPrice = (newPrice * item.quantity) - item.discountAmount;
        return { ...item, unitPrice: newPrice, totalPrice };
      }
      return item;
    }));
  };

  // Remove item from cart
  const removeFromCart = (medicineId: string) => {
    setCart(cart.filter(item => item.medicineId !== medicineId));
  };

  // Calculate totals
  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const calculateGlobalDiscountAmount = () => {
    return (calculateSubtotal() * globalDiscountPercent) / 100;
  };

  const calculateTaxAmount = () => {
    const discountedSubtotal = calculateSubtotal() - calculateGlobalDiscountAmount();
    return discountedSubtotal * 0.18; // 18% GST
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateGlobalDiscountAmount() + calculateTaxAmount();
  };

  // Process sale
  const processSale = async () => {
    if (cart.length === 0) {
      alert('Cart is empty!');
      return;
    }

    if (!customerInfo.name || !customerInfo.phone) {
      alert('Please enter customer name and phone number!');
      return;
    }

    setSubmitting(true);
    try {
      const saleData = {
        customerInfo,
        items: cart,
        subtotal: calculateSubtotal(),
        discountPercent: globalDiscountPercent,
        discountAmount: calculateGlobalDiscountAmount(),
        taxPercent: 18,
        taxAmount: calculateTaxAmount(),
        totalAmount: calculateTotal(),
        paymentMethod,
        notes,
        // userId will be set by the backend using the current session
      };

      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(saleData),
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Sale completed successfully! Invoice: ${result.sale.saleNumber}`);
        
        // Clear the form
        setCart([]);
        setCustomerInfo({ name: '', phone: '', email: '' });
        setGlobalDiscountPercent(0);
        setNotes('');
        setBarcodeInput('');
        setSearchTerm('');
        
        // Refresh data
        fetchMedicines();
        fetchSales();
        if (userRole === 'admin') {
          fetchAnalytics();
        }
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to process sale');
      }
    } catch (error) {
      console.error('Error processing sale:', error);
      alert('Failed to process sale');
    } finally {
      setSubmitting(false);
    }
  };

  // Search by barcode
  const searchByBarcode = () => {
    if (!barcodeInput) return;
    
    const medicine = medicines.find(m => m.barcode === barcodeInput);
    if (medicine) {
      addToCart(medicine);
      setBarcodeInput('');
    } else {
      alert('Medicine not found with this barcode!');
    }
  };

  // Fetch detailed sale for printing
  const fetchSaleForPrint = async (saleId: string) => {
    try {
      const response = await fetch(`/api/sales/${saleId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedSaleForPrint(data.sale);
        setShowPrintModal(true);
      } else {
        alert('Failed to fetch sale details');
      }
    } catch (error) {
      console.error('Error fetching sale:', error);
      alert('Failed to fetch sale details');
    }
  };

  // Print invoice
  const printInvoice = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !selectedSaleForPrint) return;

    const invoiceHTML = generateInvoiceHTML(selectedSaleForPrint);
    printWindow.document.write(invoiceHTML);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  // Generate invoice HTML
  const generateInvoiceHTML = (sale: Sale) => {
    const currentDate = new Date().toLocaleDateString();
    const saleDate = new Date(sale.saleDate);
    
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Invoice - ${sale.saleNumber}</title>
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: Arial, sans-serif; font-size: 12px; color: #000; }
            .invoice-container { width: 210mm; margin: 0 auto; padding: 10mm; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 10px; }
            .pharmacy-name { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .pharmacy-details { font-size: 11px; margin-bottom: 3px; }
            .invoice-title { font-size: 16px; font-weight: bold; margin-top: 10px; }
            .invoice-info { display: flex; justify-content: space-between; margin: 15px 0; }
            .customer-info { margin-bottom: 20px; }
            .customer-info h3 { font-size: 14px; margin-bottom: 8px; border-bottom: 1px solid #ccc; padding-bottom: 3px; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            .table th, .table td { border: 1px solid #000; padding: 6px 4px; text-align: left; font-size: 10px; }
            .table th { background-color: #f0f0f0; font-weight: bold; text-align: center; }
            .table .text-right { text-align: right; }
            .table .text-center { text-align: center; }
            .totals { margin-top: 15px; }
            .totals table { width: 50%; margin-left: auto; }
            .totals td { border: none; padding: 3px 8px; font-size: 11px; }
            .total-row { font-weight: bold; font-size: 12px; border-top: 2px solid #000; }
            .footer { margin-top: 20px; text-align: center; font-size: 10px; }
            .footer-note { margin-top: 15px; font-size: 9px; color: #666; }
            @media print {
                .invoice-container { margin: 0; padding: 5mm; }
                body { -webkit-print-color-adjust: exact; }
            }
        </style>
    </head>
    <body>
        <div class="invoice-container">
            <!-- Header -->
            <div class="header">
                <div class="pharmacy-name">KHALID MEDICAL STORE</div>
                <div class="pharmacy-details">KHURIAN WALA</div>
                <div class="pharmacy-details">Phone: 0321-9664258 | Email: khalidmedical@example.com</div>
                <div class="invoice-title">INVOICE ESTIMATION FORMAT</div>
            </div>

            <!-- Invoice Info -->
            <div class="invoice-info">
                <div>
                    <strong>EST NO:</strong> ${sale.saleNumber}<br>
                    <strong>DATE:</strong> ${saleDate.toLocaleDateString()} ${saleDate.toLocaleTimeString()}<br>
                    <strong>PAGE:</strong> 1 of 1
                </div>
                <div>
                    <strong>Customer:</strong> ${sale.customer?.name || 'Walk-in Customer'}<br>
                    <strong>Phone:</strong> ${sale.customer?.phone || 'N/A'}<br>
                    <strong>Payment:</strong> ${sale.paymentMethod}
                </div>
            </div>

            <!-- Items Table -->
            <table class="table">
                <thead>
                    <tr>
                        <th style="width: 8%;">QTY</th>
                        <th style="width: 35%;">PRODUCTS</th>
                        <th style="width: 15%;">PACKING BATCH#</th>
                        <th style="width: 10%;">RATE</th>
                        <th style="width: 8%;">Disc%</th>
                        <th style="width: 10%;">Discount</th>
                        <th style="width: 14%;">NET AMOUNT</th>
                    </tr>
                </thead>
                <tbody>
                    ${sale.saleItems.map(item => `
                        <tr>
                            <td class="text-center">${item.quantity}</td>
                            <td>${item.medicine.name}${item.medicine.brand ? ' - ' + item.medicine.brand : ''}</td>
                            <td class="text-center">${item.medicine.unitType || 'PCS'}</td>
                            <td class="text-right">₹${item.unitPrice.toFixed(2)}</td>
                            <td class="text-center">${((item.unitPrice - (item.totalPrice / item.quantity)) / item.unitPrice * 100).toFixed(1)}%</td>
                            <td class="text-right">₹${((item.unitPrice * item.quantity) - item.totalPrice).toFixed(2)}</td>
                            <td class="text-right">₹${item.totalPrice.toFixed(2)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <!-- Totals -->
            <div class="totals">
                <table>
                    <tr>
                        <td>Subtotal:</td>
                        <td class="text-right">₹${sale.subtotal.toFixed(2)}</td>
                    </tr>
                    ${sale.discountAmount > 0 ? `
                    <tr>
                        <td>Discount:</td>
                        <td class="text-right">-₹${sale.discountAmount.toFixed(2)}</td>
                    </tr>
                    ` : ''}
                    <tr>
                        <td>Tax (18% GST):</td>
                        <td class="text-right">₹${sale.taxAmount.toFixed(2)}</td>
                    </tr>
                    <tr class="total-row">
                        <td><strong>NET TOTAL:</strong></td>
                        <td class="text-right"><strong>₹${sale.totalAmount.toFixed(2)}</strong></td>
                    </tr>
                </table>
            </div>

            <!-- Footer -->
            <div class="footer">
                <div>Thank you for your business!</div>
                <div class="footer-note">
                    This is a computer generated invoice. No signature required.<br>
                    For any queries, please contact us at the above number.
                </div>
            </div>
        </div>
    </body>
    </html>
    `;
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

  useEffect(() => {
    fetchMedicines();
    fetchSales();
    if (userRole === 'admin') {
      fetchAnalytics();
    }
  }, [userRole]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales & Billing</h1>
          <p className="text-gray-600">
            {userRole === 'admin' 
              ? 'Complete sales management with analytics and reporting'
              : 'Process daily sales and manage customer billing'
            }
          </p>
        </div>
        <button
          onClick={() => {
            fetchMedicines();
            fetchSales();
            if (userRole === 'admin') fetchAnalytics();
          }}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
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
                      onKeyPress={(e) => e.key === 'Enter' && searchByBarcode()}
                      className="flex-1 px-3 py-2 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button 
                      onClick={searchByBarcode}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                    >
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
                            <p className="text-xs text-gray-500">Batch: {medicine.batchNumber}</p>
                          </div>
                          <span className="text-lg font-bold text-green-600">₹{medicine.sellingPrice}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className={`text-sm ${medicine.quantity > 0 ? 'text-gray-500' : 'text-red-500'}`}>
                            Stock: {medicine.quantity} {medicine.unitType}
                          </span>
                          <button
                            onClick={() => addToCart(medicine)}
                            disabled={medicine.quantity <= 0}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-3 py-1 rounded text-sm"
                          >
                            {medicine.quantity > 0 ? 'Add to Cart' : 'Out of Stock'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {filteredMedicines.length === 0 && (searchTerm || barcodeInput) && (
                    <div className="text-center py-8 text-gray-500">
                      <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>No medicines found matching your search</p>
                    </div>
                  )}
                </div>

                {/* Cart Items */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Cart Items ({cart.length})</h3>
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item.medicineId} className="bg-white p-4 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{item.name}</h4>
                            <p className="text-sm text-gray-600">{item.brand}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <span>DB Price: ₹{item.originalPrice}</span>
                              {item.unitPrice !== item.originalPrice && (
                                <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-full">
                                  Custom Price
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <label className="text-sm text-gray-600">Qty:</label>
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateCartQuantity(item.medicineId, parseInt(e.target.value) || 1)}
                                className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                              />
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <label className="text-sm text-gray-600">Price ₹:</label>
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  value={item.unitPrice}
                                  onChange={(e) => updateItemPrice(item.medicineId, parseFloat(e.target.value) || 0)}
                                  className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                                  title={`Original price: ₹${item.originalPrice}`}
                                />
                                {item.unitPrice !== item.originalPrice && (
                                  <button
                                    onClick={() => updateItemPrice(item.medicineId, item.originalPrice)}
                                    className="text-xs text-blue-600 hover:text-blue-800 px-1 py-1 rounded"
                                    title="Reset to original price"
                                  >
                                    ↺
                                  </button>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <label className="text-sm text-gray-600">Disc ₹:</label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={item.discountAmount}
                                onChange={(e) => updateItemDiscount(item.medicineId, parseFloat(e.target.value) || 0)}
                                className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                              />
                            </div>
                            
                            <span className="font-semibold text-gray-900 min-w-[80px] text-right">
                              ₹{item.totalPrice.toFixed(2)}
                            </span>
                            
                            <button
                              onClick={() => removeFromCart(item.medicineId)}
                              className="text-red-600 hover:bg-red-50 p-1 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        
                        {/* Quick Price Actions */}
                        {item.unitPrice === item.originalPrice && (
                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-500">Quick actions:</span>
                              <button
                                onClick={() => updateItemPrice(item.medicineId, item.originalPrice * 0.95)}
                                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded"
                              >
                                5% off
                              </button>
                              <button
                                onClick={() => updateItemPrice(item.medicineId, item.originalPrice * 0.9)}
                                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded"
                              >
                                10% off
                              </button>
                              <button
                                onClick={() => updateItemPrice(item.medicineId, item.originalPrice * 0.85)}
                                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded"
                              >
                                15% off
                              </button>
                            </div>
                          </div>
                        )}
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
                        required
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
                        required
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
                          step="0.1"
                          value={globalDiscountPercent}
                          onChange={(e) => setGlobalDiscountPercent(parseFloat(e.target.value) || 0)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                        <span>%</span>
                        <span className="text-sm text-gray-500">
                          (₹{calculateGlobalDiscountAmount().toFixed(2)})
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax (18% GST):</span>
                      <span className="font-semibold">₹{calculateTaxAmount().toFixed(2)}</span>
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
                        onClick={() => setPaymentMethod('CASH')}
                        className={`p-2 rounded-lg border text-center ${
                          paymentMethod === 'CASH' 
                            ? 'border-blue-600 bg-blue-50 text-blue-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <Banknote className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-xs">Cash</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('CARD')}
                        className={`p-2 rounded-lg border text-center ${
                          paymentMethod === 'CARD' 
                            ? 'border-blue-600 bg-blue-50 text-blue-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <CreditCard className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-xs">Card</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('UPI')}
                        className={`p-2 rounded-lg border text-center ${
                          paymentMethod === 'UPI' 
                            ? 'border-blue-600 bg-blue-50 text-blue-600' 
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <Smartphone className="w-4 h-4 mx-auto mb-1" />
                        <span className="text-xs">UPI</span>
                      </button>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Additional notes (optional)"
                    />
                  </div>

                  {/* Complete Sale Button */}
                  <button
                    onClick={processSale}
                    disabled={cart.length === 0 || submitting}
                    className="w-full mt-6 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Receipt className="w-5 h-5" />
                        Complete Sale
                      </>
                    )}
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

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading sales...</p>
                </div>
              ) : (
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
                        {sales.map(sale => (
                          <tr key={sale.id} className="hover:bg-gray-50">
                            <td className="py-3 px-4 font-medium text-blue-600">{sale.saleNumber}</td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="font-medium text-gray-900">{sale.customer?.name || 'Walk-in Customer'}</p>
                                <p className="text-sm text-gray-600">{sale.customer?.phone}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div>
                                <p className="text-gray-900">{new Date(sale.saleDate).toLocaleDateString()}</p>
                                <p className="text-sm text-gray-600">{new Date(sale.saleDate).toLocaleTimeString()}</p>
                              </div>
                            </td>
                            <td className="py-3 px-4">{sale.saleItems.length} items</td>
                            <td className="py-3 px-4 font-semibold text-green-600">₹{sale.totalAmount.toFixed(2)}</td>
                            <td className="py-3 px-4">
                              <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-600">
                                {sale.paymentMethod}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex justify-center gap-2">
                                <button 
                                  onClick={() => fetchSaleForPrint(sale.id)}
                                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                  title="View Invoice"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => fetchSaleForPrint(sale.id)}
                                  className="p-1 text-gray-600 hover:bg-gray-50 rounded"
                                  title="Print Invoice"
                                >
                                  <Printer className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {sales.length === 0 && (
                    <div className="text-center py-8">
                      <Receipt className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No sales found</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && userRole === 'admin' && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Sales Analytics</h3>
              
              {analytics ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-600">Today's Revenue</h4>
                        <p className="text-2xl font-bold text-green-600">₹{analytics.totalRevenue.toFixed(2)}</p>
                        <div className="flex items-center mt-1">
                          {analytics.revenueGrowth >= 0 ? (
                            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                          )}
                          <span className={`text-sm ${analytics.revenueGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {Math.abs(analytics.revenueGrowth).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <DollarSign className="w-8 h-8 text-green-600" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-600">Transactions</h4>
                        <p className="text-2xl font-bold text-blue-600">{analytics.totalTransactions}</p>
                        <div className="flex items-center mt-1">
                          {analytics.transactionGrowth >= 0 ? (
                            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                          )}
                          <span className={`text-sm ${analytics.transactionGrowth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {Math.abs(analytics.transactionGrowth).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <Receipt className="w-8 h-8 text-blue-600" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-600">Avg. Transaction</h4>
                        <p className="text-2xl font-bold text-purple-600">₹{analytics.averageTransactionValue.toFixed(2)}</p>
                        <p className="text-sm text-gray-500 mt-1">Per sale</p>
                      </div>
                      <Calculator className="w-8 h-8 text-purple-600" />
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-gray-600">Total Discount</h4>
                        <p className="text-2xl font-bold text-orange-600">₹{analytics.totalDiscount.toFixed(2)}</p>
                        <p className="text-sm text-gray-500 mt-1">Given today</p>
                      </div>
                      <Percent className="w-8 h-8 text-orange-600" />
                    </div>
                  </div>

                  {/* Top Medicines */}
                  {analytics.topMedicines.length > 0 && (
                    <div className="md:col-span-2 lg:col-span-4 bg-white p-6 rounded-lg border border-gray-200">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Selling Medicines</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {analytics.topMedicines.slice(0, 6).map((item, index) => (
                          <div key={item.medicine.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-semibold text-blue-600">#{index + 1}</span>
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{item.medicine.name}</p>
                              <p className="text-sm text-gray-600">{item.medicine.brand}</p>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Qty: {item.quantitySold}</span>
                                <span className="text-green-600 font-semibold">₹{item.revenue.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-500 mt-2">Loading analytics...</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Print Invoice Modal */}
      {showPrintModal && selectedSaleForPrint && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Invoice Preview</h2>
                <div className="flex gap-3">
                  <button
                    onClick={printInvoice}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                  >
                    <Printer className="w-4 h-4" />
                    Print
                  </button>
                  <button
                    onClick={() => {
                      setShowPrintModal(false);
                      setSelectedSaleForPrint(null);
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Invoice Preview */}
              <div className="border rounded-lg p-6 bg-white" style={{ fontFamily: 'Arial, sans-serif' }}>
                {/* Header */}
                <div className="text-center mb-6 border-b-2 border-black pb-4">
                  <div className="text-2xl font-bold mb-2">KHALID MEDICAL STORE</div>
                  <div className="text-sm mb-1">KHURIAN WALA</div>
                  <div className="text-sm mb-1">Phone: 0321-9664258 | Email: khalidmedical@example.com</div>
                  <div className="text-lg font-bold mt-3">INVOICE ESTIMATION FORMAT</div>
                </div>

                {/* Invoice Info */}
                <div className="flex justify-between mb-6">
                  <div className="text-sm">
                    <div><strong>EST NO:</strong> {selectedSaleForPrint.saleNumber}</div>
                    <div><strong>DATE:</strong> {new Date(selectedSaleForPrint.saleDate).toLocaleDateString()} {new Date(selectedSaleForPrint.saleDate).toLocaleTimeString()}</div>
                    <div><strong>PAGE:</strong> 1 of 1</div>
                  </div>
                  <div className="text-sm">
                    <div><strong>Customer:</strong> {selectedSaleForPrint.customer?.name || 'Walk-in Customer'}</div>
                    <div><strong>Phone:</strong> {selectedSaleForPrint.customer?.phone || 'N/A'}</div>
                    <div><strong>Payment:</strong> {selectedSaleForPrint.paymentMethod}</div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="mb-6">
                  <table className="w-full border-collapse border border-black text-xs">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-black p-2 text-center w-[8%]">QTY</th>
                        <th className="border border-black p-2 text-left w-[35%]">PRODUCTS</th>
                        <th className="border border-black p-2 text-center w-[15%]">PACKING BATCH#</th>
                        <th className="border border-black p-2 text-right w-[10%]">RATE</th>
                        <th className="border border-black p-2 text-center w-[8%]">Disc%</th>
                        <th className="border border-black p-2 text-right w-[10%]">Discount</th>
                        <th className="border border-black p-2 text-right w-[14%]">NET AMOUNT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSaleForPrint.saleItems.map((item, index) => {
                        const discountPercent = ((item.unitPrice - (item.totalPrice / item.quantity)) / item.unitPrice * 100);
                        const discountAmount = (item.unitPrice * item.quantity) - item.totalPrice;
                        
                        return (
                          <tr key={index}>
                            <td className="border border-black p-2 text-center">{item.quantity}</td>
                            <td className="border border-black p-2">{item.medicine.name}{item.medicine.brand ? ' - ' + item.medicine.brand : ''}</td>
                            <td className="border border-black p-2 text-center">{item.medicine.unitType || 'PCS'}</td>
                            <td className="border border-black p-2 text-right">₹{item.unitPrice.toFixed(2)}</td>
                            <td className="border border-black p-2 text-center">{discountPercent.toFixed(1)}%</td>
                            <td className="border border-black p-2 text-right">₹{discountAmount.toFixed(2)}</td>
                            <td className="border border-black p-2 text-right">₹{item.totalPrice.toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Totals */}
                <div className="flex justify-end mb-6">
                  <table className="w-1/2 text-sm">
                    <tbody>
                      <tr>
                        <td className="py-1 px-4">Subtotal:</td>
                        <td className="py-1 px-4 text-right">₹{selectedSaleForPrint.subtotal.toFixed(2)}</td>
                      </tr>
                      {selectedSaleForPrint.discountAmount > 0 && (
                        <tr>
                          <td className="py-1 px-4">Discount:</td>
                          <td className="py-1 px-4 text-right">-₹{selectedSaleForPrint.discountAmount.toFixed(2)}</td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-1 px-4">Tax (18% GST):</td>
                        <td className="py-1 px-4 text-right">₹{selectedSaleForPrint.taxAmount.toFixed(2)}</td>
                      </tr>
                      <tr className="border-t-2 border-black font-bold">
                        <td className="py-2 px-4">NET TOTAL:</td>
                        <td className="py-2 px-4 text-right">₹{selectedSaleForPrint.totalAmount.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Footer */}
                <div className="text-center mt-8">
                  <div className="text-sm mb-2">Thank you for your business!</div>
                  <div className="text-xs text-gray-600">
                    This is a computer generated invoice. No signature required.<br />
                    For any queries, please contact us at the above number.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
