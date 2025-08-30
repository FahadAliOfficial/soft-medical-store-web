"use client"

export default function PrescriptionManagement({ userRole }: { userRole: 'admin' | 'worker' }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Prescription Management</h1>
        <p className="text-gray-600">This section will contain the complete prescription management system.</p>
        <div className="mt-6 p-4 bg-indigo-50 rounded-lg">
          <p className="text-sm text-indigo-700">🚧 This component is under development and will include:</p>
          <ul className="mt-2 text-sm text-indigo-600 space-y-1">
            <li>• Upload and store customer prescriptions</li>
            <li>• Verify and validate prescriptions before sales</li>
            <li>• Prescription history tracking</li>
            <li>• Digital prescription management</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
