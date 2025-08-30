"use client";

import { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Eye,
  Phone,
  Mail,
  MapPin,
  Calendar,
  ShoppingCart,
  FileText,
  Bell,
  Download,
  Filter,
  UserPlus
} from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  registrationDate: string;
  totalPurchases: number;
  lastVisit: string;
  prescriptions: number;
  medicalConditions: string[];
}

export default function CustomerManagement({ userRole }: { userRole: 'admin' | 'worker' }) {
  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: "CUST001",
      name: "John Doe",
      phone: "+91 98765 43210",
      email: "john.doe@email.com",
      address: "123 Main Street, City, State 12345",
      dateOfBirth: "1985-06-15",
      gender: "male",
      registrationDate: "2024-01-15",
      totalPurchases: 12500.75,
      lastVisit: "2025-08-28",
      prescriptions: 8,
      medicalConditions: ["Diabetes", "Hypertension"]
    },
    {
      id: "CUST002",
      name: "Sarah Wilson",
      phone: "+91 87654 32109",
      email: "sarah.wilson@email.com",
      address: "456 Oak Avenue, City, State 54321",
      dateOfBirth: "1990-03-22",
      gender: "female",
      registrationDate: "2024-03-10",
      totalPurchases: 8750.50,
      lastVisit: "2025-08-29",
      prescriptions: 5,
      medicalConditions: ["Asthma"]
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterGender, setFilterGender] = useState('all');

  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    name: '',
    phone: '',
    email: '',
    address: '',
    dateOfBirth: '',
    gender: 'male',
    medicalConditions: []
  });

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = 
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesGender = filterGender === 'all' || customer.gender === filterGender;
    
    return matchesSearch && matchesGender;
  });

  const handleAddCustomer = () => {
    if (!newCustomer.name || !newCustomer.phone) {
      alert('Name and phone are required!');
      return;
    }

    const customer: Customer = {
      id: `CUST${String(customers.length + 1).padStart(3, '0')}`,
      name: newCustomer.name || '',
      phone: newCustomer.phone || '',
      email: newCustomer.email || '',
      address: newCustomer.address || '',
      dateOfBirth: newCustomer.dateOfBirth || '',
      gender: newCustomer.gender || 'male',
      registrationDate: new Date().toISOString().split('T')[0],
      totalPurchases: 0,
      lastVisit: new Date().toISOString().split('T')[0],
      prescriptions: 0,
      medicalConditions: newCustomer.medicalConditions || []
    };

    setCustomers([...customers, customer]);
    setNewCustomer({
      name: '',
      phone: '',
      email: '',
      address: '',
      dateOfBirth: '',
      gender: 'male',
      medicalConditions: []
    });
    setShowAddForm(false);
  };

  const handleDeleteCustomer = (id: string) => {
    if (userRole !== 'admin') {
      alert('Only admin can delete customers');
      return;
    }
    if (window.confirm('Are you sure you want to delete this customer?')) {
      setCustomers(customers.filter(customer => customer.id !== id));
    }
  };

  const getCustomerAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Management</h1>
            <p className="text-gray-600">
              Manage customer information, purchase history, and prescription records
            </p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              Add Customer
            </button>
            {userRole === 'admin' && (
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                <Download className="w-4 h-4" />
                Export
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Customers</p>
              <p className="text-3xl font-bold text-gray-900">{customers.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Active Customers</p>
              <p className="text-3xl font-bold text-green-600">{customers.filter(c => {
                const daysSinceLastVisit = Math.floor((Date.now() - new Date(c.lastVisit).getTime()) / (1000 * 60 * 60 * 24));
                return daysSinceLastVisit <= 30;
              }).length}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-purple-600">
                ₹{customers.reduce((sum, c) => sum + c.totalPurchases, 0).toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Prescriptions</p>
              <p className="text-3xl font-bold text-orange-600">
                {customers.reduce((sum, c) => sum + c.prescriptions, 0)}
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Gender Filter */}
          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>

          {/* Quick Actions */}
          <div className="flex gap-2">
            <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors">
              <Bell className="w-4 h-4" />
              Notify Refills
            </button>
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Customer Details</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Contact Info</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Purchase History</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Medical Info</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-900">Last Visit</th>
                <th className="text-center py-4 px-6 font-semibold text-gray-900">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="py-4 px-6">
                    <div>
                      <h4 className="font-semibold text-gray-900">{customer.name}</h4>
                      <p className="text-sm text-gray-600">ID: {customer.id}</p>
                      <p className="text-xs text-gray-500">
                        {customer.gender} • Age: {getCustomerAge(customer.dateOfBirth)}
                      </p>
                      <p className="text-xs text-gray-500">
                        Registered: {new Date(customer.registrationDate).toLocaleDateString()}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        <Phone className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-900">{customer.phone}</span>
                      </div>
                      <div className="flex items-center gap-1 mb-1">
                        <Mail className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-600">{customer.email}</span>
                      </div>
                      <div className="flex items-start gap-1">
                        <MapPin className="w-3 h-3 text-gray-400 mt-0.5" />
                        <span className="text-xs text-gray-500">{customer.address}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-semibold text-green-600">₹{customer.totalPurchases.toLocaleString()}</p>
                      <p className="text-sm text-gray-600">{customer.prescriptions} prescriptions</p>
                      <button className="text-xs text-blue-600 hover:text-blue-700 underline">
                        View History
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      {customer.medicalConditions.length > 0 ? (
                        <div className="space-y-1">
                          {customer.medicalConditions.slice(0, 2).map((condition, index) => (
                            <span key={index} className="inline-block bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full">
                              {condition}
                            </span>
                          ))}
                          {customer.medicalConditions.length > 2 && (
                            <span className="text-xs text-gray-500">+{customer.medicalConditions.length - 2} more</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">No conditions</span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-sm text-gray-900">{new Date(customer.lastVisit).toLocaleDateString()}</p>
                      <p className="text-xs text-gray-500">
                        {Math.floor((Date.now() - new Date(customer.lastVisit).getTime()) / (1000 * 60 * 60 * 24))} days ago
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {userRole === 'admin' && (
                        <button 
                          onClick={() => handleDeleteCustomer(customer.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No customers found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Add Customer Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Add New Customer</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={newCustomer.name || ''}
                  onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                <input
                  type="tel"
                  value={newCustomer.phone || ''}
                  onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={newCustomer.email || ''}
                  onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={newCustomer.dateOfBirth || ''}
                  onChange={(e) => setNewCustomer({...newCustomer, dateOfBirth: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  value={newCustomer.address || ''}
                  onChange={(e) => setNewCustomer({...newCustomer, address: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  value={newCustomer.gender || 'male'}
                  onChange={(e) => setNewCustomer({...newCustomer, gender: e.target.value as 'male' | 'female' | 'other'})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCustomer}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
