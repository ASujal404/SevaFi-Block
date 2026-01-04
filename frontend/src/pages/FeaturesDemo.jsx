import { useState } from 'react';
import { ExternalLink, TrendingUp, Lock, Unlock, Zap, Award, CheckCircle, XCircle } from 'lucide-react';

export default function FeaturesDemo() {
  const [activeTab, setActiveTab] = useState('immutable-records');

  const tabs = [
    { id: 'immutable-records', label: '📋 Immutable Records' },
    { id: 'fund-tracking', label: '💰 Fund Tracking' },
    { id: 'trust-score', label: '⭐ Trust Score' },
    { id: 'validator', label: '✅ Validator Dashboard' },
    { id: 'analytics', label: '📊 Analytics' }
  ];

  // Demo data
  const demoRecords = [
    { hash: '0x1234...', from: '0xDonor...', to: '0xNGO...', amount: 5.5, type: 'donation', date: '2024-01-15' },
    { hash: '0x5678...', from: '0xValidator...', to: '0xNGO...', amount: 3.2, type: 'funds_released', date: '2024-01-14' }
  ];

  const demoFunds = {
    raised: 450.5,
    released: 350.2,
    remaining: 100.3,
    frozen: 0
  };

  const demoNGOs = [
    { name: 'NGO 1', score: 85, status: 'good', milestones: 10, approved: 8, rejected: 2 },
    { name: 'NGO 2', score: 72, status: 'fair', milestones: 8, approved: 6, rejected: 2 }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">SevaFi Features Demo</h1>
          <p className="text-lg text-gray-600">
            Blockchain-powered transparency and fund management
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-6 py-4 font-semibold transition whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* Immutable Records */}
            {activeTab === 'immutable-records' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Immutable Records</h2>
                <p className="text-gray-600 mb-6">All blockchain transactions with verification links</p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left">Type</th>
                        <th className="px-4 py-3 text-left">From</th>
                        <th className="px-4 py-3 text-left">To</th>
                        <th className="px-4 py-3 text-right">Amount</th>
                        <th className="px-4 py-3 text-left">Date</th>
                        <th className="px-4 py-3 text-center">Verify</th>
                      </tr>
                    </thead>
                    <tbody>
                      {demoRecords.map((record, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                              {record.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs">{record.from}</td>
                          <td className="px-4 py-3 font-mono text-xs">{record.to}</td>
                          <td className="px-4 py-3 text-right font-semibold">{record.amount} ETH</td>
                          <td className="px-4 py-3">{record.date}</td>
                          <td className="px-4 py-3 text-center">
                            <a href="#" className="text-blue-600 hover:text-blue-800 flex items-center justify-center gap-1">
                              <ExternalLink size={16} />
                              View
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Fund Tracking */}
            {activeTab === 'fund-tracking' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Real-Time Fund Tracking</h2>
                <p className="text-gray-600 mb-6">Live fund status with real-time updates</p>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                    <p className="text-blue-100 text-sm font-semibold">Total Raised</p>
                    <p className="text-3xl font-bold mt-2">{demoFunds.raised} ETH</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg p-6 text-white">
                    <p className="text-green-100 text-sm font-semibold">Released</p>
                    <p className="text-3xl font-bold mt-2">{demoFunds.released} ETH</p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg p-6 text-white">
                    <p className="text-orange-100 text-sm font-semibold">Remaining</p>
                    <p className="text-3xl font-bold mt-2">{demoFunds.remaining} ETH</p>
                  </div>
                  <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg p-6 text-white">
                    <p className="text-red-100 text-sm font-semibold">Frozen</p>
                    <p className="text-3xl font-bold mt-2">{demoFunds.frozen} ETH</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="font-bold text-gray-800 mb-4">Fund Utilization</h3>
                  <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-green-400 to-green-600 h-full"
                      style={{ width: `${(demoFunds.released / demoFunds.raised) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {((demoFunds.released / demoFunds.raised) * 100).toFixed(1)}% of funds released
                  </p>
                </div>
              </div>
            )}

            {/* Trust Score */}
            {activeTab === 'trust-score' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Trust Score System</h2>
                <p className="text-gray-600 mb-6">Automatic NGO trust calculation based on performance</p>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left">NGO Name</th>
                        <th className="px-4 py-3 text-center">Trust Score</th>
                        <th className="px-4 py-3 text-center">Status</th>
                        <th className="px-4 py-3 text-center">Milestones</th>
                        <th className="px-4 py-3 text-center">Approved</th>
                        <th className="px-4 py-3 text-center">Rejected</th>
                      </tr>
                    </thead>
                    <tbody>
                      {demoNGOs.map((ngo, idx) => (
                        <tr key={idx} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 font-semibold">{ngo.name}</td>
                          <td className="px-4 py-3 text-center">
                            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold mx-auto"
                              style={{ backgroundColor: ngo.score >= 75 ? '#3b82f6' : '#f59e0b' }}>
                              {ngo.score}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              ngo.status === 'good' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {ngo.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center font-semibold">{ngo.milestones}</td>
                          <td className="px-4 py-3 text-center text-green-600 font-semibold">{ngo.approved}</td>
                          <td className="px-4 py-3 text-center text-red-600 font-semibold">{ngo.rejected}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Validator Dashboard */}
            {activeTab === 'validator' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Validator Dashboard</h2>
                <p className="text-gray-600 mb-6">Review and approve/reject milestone expenses</p>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <p className="text-sm text-gray-600">Pending</p>
                    <p className="text-2xl font-bold text-yellow-600">5</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-sm text-gray-600">Approved</p>
                    <p className="text-2xl font-bold text-green-600">20</p>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <p className="text-sm text-gray-600">Rejected</p>
                    <p className="text-2xl font-bold text-red-600">3</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <p className="text-sm text-gray-600">Approval Rate</p>
                    <p className="text-2xl font-bold text-blue-600">87%</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-6 rounded-lg border-2 border-blue-200">
                  <h3 className="font-bold text-gray-800 mb-3">Sample Pending Milestone</h3>
                  <p className="text-gray-700 mb-2"><strong>Description:</strong> Build water well in village</p>
                  <p className="text-gray-700 mb-2"><strong>Amount:</strong> 5.0 ETH</p>
                  <p className="text-gray-700 mb-4"><strong>NGO:</strong> Water for All (Trust Score: 85)</p>
                  <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                      <CheckCircle size={18} />
                      Approve
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                      <XCircle size={18} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Analytics */}
            {activeTab === 'analytics' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Analytics Dashboard</h2>
                <p className="text-gray-600 mb-6">Comprehensive reports and data export</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <p className="text-sm text-gray-600">Total Funds Raised</p>
                    <p className="text-2xl font-bold text-blue-600">450.5 ETH</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-sm text-gray-600">Total Expenses</p>
                    <p className="text-2xl font-bold text-green-600">350.2 ETH</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <p className="text-sm text-gray-600">Remaining Balance</p>
                    <p className="text-2xl font-bold text-purple-600">100.3 ETH</p>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="font-bold text-gray-800 mb-4">Expense Distribution</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Pending</p>
                      <p className="text-2xl font-bold text-yellow-600">5</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Approved</p>
                      <p className="text-2xl font-bold text-green-600">20</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Rejected</p>
                      <p className="text-2xl font-bold text-red-600">3</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Frozen</p>
                      <p className="text-2xl font-bold text-blue-600">2</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Feature Info Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">📋</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Immutable Records</h3>
            <p className="text-gray-600 text-sm">All transactions recorded on blockchain with verification links.</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">💰</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Real-Time Tracking</h3>
            <p className="text-gray-600 text-sm">Monitor fund status and milestone progress in real-time.</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">⭐</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Trust Score</h3>
            <p className="text-gray-600 text-sm">Automatic trust calculation based on performance metrics.</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Secure Control</h3>
            <p className="text-gray-600 text-sm">Role-based permissions with instant fund state changes.</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">✅</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Verification</h3>
            <p className="text-gray-600 text-sm">Validators approve/reject expenses with automatic fund release.</p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Analytics</h3>
            <p className="text-gray-600 text-sm">Generate reports and export data as CSV or PDF.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
