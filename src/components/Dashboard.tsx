"use client"

import { useState } from 'react'
import { 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Plus,
  Search,
  Bell,
  Settings,
  User,
  Home,
  Clipboard,
  FileText,
  BarChart3,
  Shield,
  Menu,
  X
} from 'lucide-react'
import DashboardStats from '@/components/DashboardStats'
import InventoryManagement from '@/components/InventoryManagement'
import SalesManagement from '@/components/SalesManagement'
import CustomerManagement from '@/components/CustomerManagement'
import SupplierManagement from '@/components/SupplierManagement'
import PrescriptionManagement from '@/components/PrescriptionManagement'
import ReportsAnalytics from '@/components/ReportsAnalytics'
import UserManagement from '@/components/UserManagement'

export default function Dashboard({ userRole }: { userRole: 'admin' | 'staff' }) {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = async () => {
    try {
      // Call logout API
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
      
      // Clear localStorage
      localStorage.removeItem('user');
      
      // Refresh the page to reset the app state
      window.location.reload();
    } catch (error) {
      console.error('Logout error:', error);
      // Force reload even if API call fails
      localStorage.removeItem('user');
      window.location.reload();
    }
  }

  // Admin has access to all features, Staff has limited access
  const adminNavigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'sales', label: 'Sales & Billing', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'suppliers', label: 'Suppliers', icon: TrendingUp },
    { id: 'prescriptions', label: 'Prescriptions', icon: Clipboard },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'users', label: 'User Management', icon: Shield }
  ]

  const staffNavigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'sales', label: 'Sales & Billing', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'prescriptions', label: 'Prescriptions', icon: Clipboard },
    { id: 'inventory', label: 'View Inventory', icon: Package }
  ]

  const navigationItems = userRole === 'admin' ? adminNavigationItems : staffNavigationItems

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardStats userRole={userRole} />
      case 'inventory':
        return <InventoryManagement userRole={userRole} />
      case 'sales':
        return <SalesManagement userRole={userRole} />
      case 'customers':
        return <CustomerManagement userRole={userRole} />
      case 'suppliers':
        return userRole === 'admin' ? <SupplierManagement userRole={userRole} /> : <div className="p-6 text-center text-gray-500">Access Denied</div>
      case 'prescriptions':
        return <PrescriptionManagement userRole={userRole} />
      case 'reports':
        return userRole === 'admin' ? <ReportsAnalytics userRole={userRole} /> : <div className="p-6 text-center text-gray-500">Access Denied</div>
      case 'users':
        return userRole === 'admin' ? <UserManagement userRole={userRole} /> : <div className="p-6 text-center text-gray-500">Access Denied</div>
      default:
        return <DashboardStats userRole={userRole} />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:relative inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transition-transform duration-300 ease-in-out flex flex-col lg:${sidebarOpen ? 'w-64' : 'w-16'}`}>
        {/* Logo */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            {(sidebarOpen || window.innerWidth >= 1024) && (
              <div>
                <h1 className="font-bold text-lg text-gray-900">PharmaCare</h1>
                <p className="text-xs text-gray-500">Management System</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      activeTab === item.id
                        ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white font-medium shadow-md'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {(sidebarOpen || window.innerWidth >= 1024) && <span>{item.label}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Sidebar Toggle */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              
              <h2 className="text-xl font-semibold text-gray-900 capitalize">
                {navigationItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
              </h2>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Search */}
              <div className="relative hidden sm:block">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                />
              </div>

              {/* Notifications */}
              <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
              </button>

              {/* User Menu */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-700 capitalize">{userRole} User</p>
                  <p className="text-xs text-gray-500">
                    {userRole === 'admin' ? 'Full Access' : 'Sales Team'}
                  </p>
                </div>
              </div>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors border border-red-200 hover:border-red-300"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {renderActiveComponent()}
        </main>
      </div>
    </div>
  )
}
