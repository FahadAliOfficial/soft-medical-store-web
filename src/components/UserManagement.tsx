"use client"

export default function UserManagement({ userRole }: { userRole: 'admin' | 'worker' }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">User Management</h1>
        <p className="text-gray-600">This section will contain the complete user management system.</p>
        <div className="mt-6 p-4 bg-red-50 rounded-lg">
          <p className="text-sm text-red-700">🚧 This component is under development and will include:</p>
          <ul className="mt-2 text-sm text-red-600 space-y-1">
            <li>• Role-based access control (Admin, Staff)</li>
            <li>• User authentication and authorization</li>
            <li>• Password management</li>
            <li>• User activity logs</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
