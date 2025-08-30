"use client"

export default function SupplierManagement({ userRole }: { userRole: 'admin' | 'worker' }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Supplier Management</h1>
        <p className="text-gray-600">This section will contain the complete supplier management system.</p>
        <div className="mt-6 p-4 bg-orange-50 rounded-lg">
          <p className="text-sm text-orange-700">🚧 This component is under development and will include:</p>
          <ul className="mt-2 text-sm text-orange-600 space-y-1">
            <li>• Add and manage supplier details</li>
            <li>• Track purchase orders and payments</li>
            <li>• Reorder medicines from suppliers directly</li>
            <li>• Supplier performance analytics</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
