"use client";

import { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  AlertTriangle,
  Calendar,
  Barcode,
  DollarSign,
  Package2,
  Eye,
  MoreVertical,
  Download,
  Upload,
  RefreshCw
} from 'lucide-react';

interface Medicine {
  id: string;
  name: string;
  brand: string;
  category: string;
  batchNumber: string;
  expiryDate: string;
  stockQuantity: number;
  minStockLevel: number;
  unitPrice: number;
  supplierName: string;
  location: string;
  barcode: string;
  description: string;
}

export default function InventoryManagement({ userRole }: { userRole: 'admin' | 'worker' }) {
  const [medicines, setMedicines] = useState<Medicine[]>([
    {
      id: "MED001",
      name: "Paracetamol 500mg",
      brand: "Crocin",
      category: "Pain Relief",
      batchNumber: "BT001",
      expiryDate: "2026-03-15",
      stockQuantity: 150,
      minStockLevel: 50,
      unitPrice: 2.50,
      supplierName: "MediSupplies Ltd",
      location: "A1-B3",
      barcode: "1234567890123",
      description: "Effective pain relief and fever reducer"
    },
    {
      id: "MED002", 
      name: "Amoxicillin 250mg",
      brand: "Novamox",
      category: "Antibiotics",
      batchNumber: "BT002",
      expiryDate: "2025-12-20",
      stockQuantity: 8,
      minStockLevel: 30,
      unitPrice: 15.75,
      supplierName: "PharmaCorp",
      location: "B2-C1",
      barcode: "2345678901234",
      description: "Antibiotic for bacterial infections"
    },
    {
      id: "MED003",
      name: "Vitamin D3",
      brand: "HealthPlus",
      category: "Vitamins",
      batchNumber: "BT003", 
      expiryDate: "2026-08-10",
      stockQuantity: 75,
      minStockLevel: 40,
      unitPrice: 8.25,
      supplierName: "VitaSupply",
      location: "C1-D2",
      barcode: "3456789012345",
      description: "Essential vitamin for bone health"
    },
    {
      id: "MED004",
      name: "Insulin Glargine",
      brand: "Lantus",
      category: "Diabetes",
      batchNumber: "BT004",
      expiryDate: "2025-11-30",
      stockQuantity: 3,
      minStockLevel: 15,
      unitPrice: 45.00,
      supplierName: "DiaCare Ltd",
      location: "D1-E1",
      barcode: "4567890123456",
      description: "Long-acting insulin for diabetes management"
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  
  const categories = ['all', 'Pain Relief', 'Antibiotics', 'Vitamins', 'Diabetes', 'Gastric', 'Others'];
  const stockOptions = ['all', 'low-stock', 'out-of-stock', 'normal'];

  const filteredMedicines = medicines.filter(medicine => {
    const matchesSearch = medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         medicine.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         medicine.batchNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || medicine.category === selectedCategory;
    
    const matchesStock = stockFilter === 'all' || 
                        (stockFilter === 'low-stock' && medicine.stockQuantity <= medicine.minStockLevel && medicine.stockQuantity > 0) ||
                        (stockFilter === 'out-of-stock' && medicine.stockQuantity === 0) ||
                        (stockFilter === 'normal' && medicine.stockQuantity > medicine.minStockLevel);
    
    return matchesSearch && matchesCategory && matchesStock;
  });

  const getStockStatus = (medicine: Medicine) => {
    if (medicine.stockQuantity === 0) return { status: 'Out of Stock', color: 'text-red-600 bg-red-50' };
    if (medicine.stockQuantity <= medicine.minStockLevel) return { status: 'Low Stock', color: 'text-orange-600 bg-orange-50' };
    return { status: 'In Stock', color: 'text-green-600 bg-green-50' };
  };

  const getDaysToExpiry = (expiryDate: string) => {
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const handleDeleteMedicine = (id: string) => {
    if (userRole !== 'admin') {
      alert('Only admin can delete medicines');
      return;
    }
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      setMedicines(medicines.filter(med => med.id !== id));
    }
  };

  const lowStockCount = medicines.filter(med => med.stockQuantity <= med.minStockLevel && med.stockQuantity > 0).length;
  const outOfStockCount = medicines.filter(med => med.stockQuantity === 0).length;
  const expiringCount = medicines.filter(med => getDaysToExpiry(med.expiryDate) <= 30).length;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {userRole === 'admin' ? 'Inventory Management' : 'View Inventory'}
            </h1>
            <p className="text-gray-600">
              {userRole === 'admin' 
                ? 'Manage your pharmacy inventory, track stock levels, and monitor expiry dates'
                : 'View current inventory levels and medicine information'
              }
            </p>
          </div>
          
          {userRole === 'admin' && (
            <div className="flex gap-3">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                <Plus className="w-4 h-4" />
                Add Medicine
              </button>
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                <Upload className="w-4 h-4" />
                Import
              </button>
              <button className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Medicines</p>
              <p className="text-3xl font-bold text-gray-900">{medicines.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Low Stock Items</p>
              <p className="text-3xl font-bold text-orange-600">{lowStockCount}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Out of Stock</p>
              <p className="text-3xl font-bold text-red-600">{outOfStockCount}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <Package2 className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Expiring Soon</p>
              <p className="text-3xl font-bold text-purple-600">{expiringCount}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search medicines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {stockOptions.map(option => (
              <option key={option} value={option}>
                {option === 'all' ? 'All Stock Levels' : 
                 option === 'low-stock' ? 'Low Stock' :
                 option === 'out-of-stock' ? 'Out of Stock' : 'Normal Stock'}
              </option>
            ))}
          </select>

          {/* Refresh Button */}
          <button className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Medicines Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Medicine Details</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Stock Info</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Pricing</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Expiry</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Status</th>
                {userRole === 'admin' && (
                  <th className="text-center py-4 px-6 font-semibold text-gray-900">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredMedicines.map((medicine) => {
                const stockStatus = getStockStatus(medicine);
                const daysToExpiry = getDaysToExpiry(medicine.expiryDate);
                
                return (
                  <tr key={medicine.id} className="hover:bg-gray-50">
                    <td className="py-4 px-6">
                      <div>
                        <h4 className="font-semibold text-gray-900">{medicine.name}</h4>
                        <p className="text-sm text-gray-600">{medicine.brand}</p>
                        <p className="text-xs text-gray-500">{medicine.category} • {medicine.batchNumber}</p>
                        <p className="text-xs text-gray-500">Location: {medicine.location}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-semibold text-gray-900">{medicine.stockQuantity} units</p>
                        <p className="text-sm text-gray-600">Min: {medicine.minStockLevel}</p>
                        <p className="text-xs text-gray-500">Supplier: {medicine.supplierName}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-gray-900">₹{medicine.unitPrice}</p>
                      <p className="text-sm text-gray-600">per unit</p>
                    </td>
                    <td className="py-4 px-6">
                      <p className="text-sm text-gray-900">{medicine.expiryDate}</p>
                      <p className={`text-xs ${daysToExpiry <= 30 ? 'text-red-600' : 'text-gray-500'}`}>
                        {daysToExpiry} days left
                      </p>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${stockStatus.color}`}>
                        {stockStatus.status}
                      </span>
                    </td>
                    {userRole === 'admin' && (
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteMedicine(medicine.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        {filteredMedicines.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No medicines found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
