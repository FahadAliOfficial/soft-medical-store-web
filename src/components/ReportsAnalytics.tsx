"use client"

export default function ReportsAnalytics({ userRole }: { userRole: 'admin' | 'worker' }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Reports & Analytics</h1>
        <p className="text-gray-600">This section will contain comprehensive reports and analytics.</p>
        <div className="mt-6 p-4 bg-teal-50 rounded-lg">
          <p className="text-sm text-teal-700">🚧 This component is under development and will include:</p>
          <ul className="mt-2 text-sm text-teal-600 space-y-1">
            <li>• Generate sales reports</li>
            <li>• View inventory reports (nearing expiry, out-of-stock items)</li>
            <li>• Analyze customer buying trends</li>
            <li>• Financial analytics and insights</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
