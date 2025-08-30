"use client"

import { 
  Package, 
  ShoppingCart, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  DollarSign,
  Calendar,
  Clock,
  ArrowUp,
  ArrowDown,
  Eye,
  Activity,
  BarChart3
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

export default function DashboardStats({ userRole }: { userRole: 'admin' | 'worker' }) {
  // Mock data - in real app, this would come from your API
  const stats = [
    {
      title: "Total Revenue",
      value: "₹1,24,500",
      change: "+12.5%",
      changeType: "increase",
      icon: DollarSign,
      bgColor: "bg-gradient-to-br from-green-500 to-green-600",
      period: "This Month"
    },
    {
      title: "Total Products",
      value: "2,847",
      change: "+23",
      changeType: "increase", 
      icon: Package,
      bgColor: "bg-gradient-to-br from-blue-500 to-blue-600",
      period: "In Stock"
    },
    {
      title: "Total Customers",
      value: "1,243",
      change: "+18",
      changeType: "increase",
      icon: Users,
      bgColor: "bg-gradient-to-br from-purple-500 to-purple-600",
      period: "Active"
    },
    {
      title: "Low Stock Alerts",
      value: "12",
      change: "+3",
      changeType: "decrease",
      icon: AlertTriangle,
      bgColor: "bg-gradient-to-br from-orange-500 to-red-500",
      period: "Critical"
    }
  ]

  const recentSales = [
    { id: "INV001", customer: "John Doe", amount: "₹450", time: "2 mins ago", items: "Paracetamol, Vitamin D" },
    { id: "INV002", customer: "Sarah Wilson", amount: "₹890", time: "8 mins ago", items: "Antibiotics, Cough Syrup" },
    { id: "INV003", customer: "Mike Johnson", amount: "₹320", time: "15 mins ago", items: "Band-aids, Antiseptic" },
    { id: "INV004", customer: "Emily Davis", amount: "₹1,200", time: "23 mins ago", items: "Insulin, Test Strips" },
    { id: "INV005", customer: "Robert Brown", amount: "₹180", time: "1 hour ago", items: "Aspirin, Throat Lozenges" }
  ]

  const lowStockItems = [
    { name: "Paracetamol 500mg", current: 15, minimum: 50, category: "Pain Relief" },
    { name: "Amoxicillin 250mg", current: 8, minimum: 30, category: "Antibiotics" },
    { name: "Vitamin D3", current: 12, minimum: 40, category: "Vitamins" },
    { name: "Insulin Glargine", current: 3, minimum: 15, category: "Diabetes" },
    { name: "Omeprazole 20mg", current: 18, minimum: 35, category: "Gastric" }
  ]

  const expiringItems = [
    { name: "Cough Syrup", batch: "BT001", expiry: "2025-09-15", days: 16 },
    { name: "Eye Drops", batch: "BT002", expiry: "2025-09-22", days: 23 },
    { name: "Antacid Tablets", batch: "BT003", expiry: "2025-10-05", days: 36 },
    { name: "Pain Relief Gel", batch: "BT004", expiry: "2025-10-12", days: 43 }
  ]

  // Chart data
  const salesChartData = [
    { name: 'Mon', sales: 24000, orders: 45 },
    { name: 'Tue', sales: 32000, orders: 67 },
    { name: 'Wed', sales: 28000, orders: 52 },
    { name: 'Thu', sales: 45000, orders: 78 },
    { name: 'Fri', sales: 52000, orders: 89 },
    { name: 'Sat', sales: 67000, orders: 124 },
    { name: 'Sun', sales: 38000, orders: 71 }
  ]

  const categoryData = [
    { name: 'Pain Relief', value: 35, color: '#3b82f6' },
    { name: 'Antibiotics', value: 25, color: '#10b981' },
    { name: 'Vitamins', value: 20, color: '#f59e0b' },
    { name: 'Diabetes Care', value: 12, color: '#8b5cf6' },
    { name: 'Others', value: 8, color: '#ef4444' }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">Welcome back, Admin!</h1>
        <p className="text-blue-100">Here's what's happening at your pharmacy today.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-xs text-gray-500 font-medium">{stat.period}</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>
                <p className="text-sm text-gray-600 mb-2">{stat.title}</p>
                <div className="flex items-center gap-1">
                  {stat.changeType === 'increase' ? (
                    <ArrowUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <ArrowDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className={`text-sm font-medium ${
                    stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-500">vs last month</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend Chart */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Weekly Sales Trend</h2>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-gray-600">Sales (₹)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Orders</span>
                </div>
              </div>
            </div>
          </div>
          <div className="p-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }} 
                  formatter={(value, name) => [
                    name === 'sales' ? `₹${value.toLocaleString()}` : value,
                    name === 'sales' ? 'Sales' : 'Orders'
                  ]}
                />
                <Line 
                  type="monotone" 
                  dataKey="sales" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">Sales by Category</h2>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                    formatter={(value) => [`${value}%`, 'Percentage']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-4 mt-4">
              {categoryData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                  <span className="text-sm font-semibold text-gray-900">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Sales</h2>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
                <Eye className="w-4 h-4" />
                View All
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {recentSales.map((sale, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900">{sale.customer}</span>
                      <span className="font-semibold text-green-600">{sale.amount}</span>
                    </div>
                    <p className="text-sm text-gray-600">{sale.items}</p>
                    <p className="text-xs text-gray-500 mt-1">{sale.id} • {sale.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Low Stock Alerts</h2>
              <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                {lowStockItems.length} Items
              </span>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {lowStockItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-600">{item.category}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-red-600 font-medium">
                        Current: {item.current}
                      </span>
                      <span className="text-xs text-gray-500">
                        Min: {item.minimum}
                      </span>
                    </div>
                  </div>
                  <div className="w-16 h-2 bg-gray-200 rounded-full">
                    <div 
                      className="h-2 bg-red-500 rounded-full"
                      style={{ width: `${(item.current / item.minimum) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Expiring Items */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Expiring Soon</h2>
            <span className="bg-orange-100 text-orange-800 text-xs font-medium px-2 py-1 rounded-full">
              {expiringItems.length} Items
            </span>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {expiringItems.map((item, index) => (
              <div key={index} className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                <h4 className="font-medium text-gray-900 mb-1">{item.name}</h4>
                <p className="text-sm text-gray-600 mb-2">Batch: {item.batch}</p>
                <p className="text-sm text-orange-600 font-medium">
                  Expires: {item.expiry}
                </p>
                <p className="text-xs text-orange-500 mt-1">
                  {item.days} days remaining
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow group">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Package className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Add Medicine</h3>
          <p className="text-sm text-gray-600">Add new inventory item</p>
        </button>
        
        <button className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow group">
          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <ShoppingCart className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">New Sale</h3>
          <p className="text-sm text-gray-600">Process a sale</p>
        </button>
        
        <button className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow group">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Add Customer</h3>
          <p className="text-sm text-gray-600">Register new customer</p>
        </button>
        
        <button className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow group">
          <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">View Reports</h3>
          <p className="text-sm text-gray-600">Sales analytics</p>
        </button>
      </div>
    </div>
  )
}
