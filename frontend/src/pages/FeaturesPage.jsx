import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/Tabs';
import ImmutableRecordsModule from '../components/ImmutableRecordsModule';
import RealTimeFundTracking from '../components/RealTimeFundTracking';
import TrustScoreModule from '../components/TrustScoreModule';
import ValidatorDashboardModule from '../components/ValidatorDashboardModule';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import { useAuth } from '../contexts/AuthContext';

export default function FeaturesPage() {
  const { userData } = useAuth();
  const [activeTab, setActiveTab] = useState('immutable-records');

  const tabs = [
    {
      id: 'immutable-records',
      label: '📋 Immutable Records',
      description: 'Blockchain transaction history',
      component: ImmutableRecordsModule,
      roles: ['donor', 'ngo', 'validator', 'admin']
    },
    {
      id: 'fund-tracking',
      label: '💰 Fund Tracking',
      description: 'Real-time fund status',
      component: RealTimeFundTracking,
      roles: ['donor', 'ngo', 'validator', 'admin']
    },
    {
      id: 'trust-score',
      label: '⭐ Trust Score',
      description: 'NGO trust metrics',
      component: TrustScoreModule,
      roles: ['donor', 'ngo', 'validator', 'admin']
    },
    {
      id: 'validator',
      label: '✅ Validator Dashboard',
      description: 'Milestone verification',
      component: ValidatorDashboardModule,
      roles: ['validator', 'admin']
    },
    {
      id: 'analytics',
      label: '📊 Analytics',
      description: 'Comprehensive reports',
      component: AnalyticsDashboard,
      roles: ['donor', 'ngo', 'validator', 'admin']
    }
  ];

  // Show all tabs if not authenticated, otherwise filter by role
  const availableTabs = userData ? tabs.filter(tab => 
    tab.roles.includes(userData?.role) || userData?.role === 'admin'
  ) : tabs;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">SevaFi Features</h1>
          <p className="text-lg text-gray-600">
            Blockchain-powered transparency and fund management
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {availableTabs.map((tab) => (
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
            {availableTabs.map((tab) => {
              const Component = tab.component;
              return (
                <div
                  key={tab.id}
                  className={activeTab === tab.id ? 'block' : 'hidden'}
                >
                  <div className="mb-6">
                    <p className="text-gray-600">{tab.description}</p>
                  </div>
                  <Component />
                </div>
              );
            })}
          </div>
        </div>

        {/* Feature Info Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">📋</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Immutable Records</h3>
            <p className="text-gray-600 text-sm">
              All transactions are recorded on the blockchain with links to Etherscan/Polygonscan for verification.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">💰</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Real-Time Tracking</h3>
            <p className="text-gray-600 text-sm">
              Monitor fund status, milestone progress, and fund allocation in real-time with automatic updates.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">⭐</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Trust Score System</h3>
            <p className="text-gray-600 text-sm">
              Automatic trust calculation based on milestone completion, approval rates, and transaction history.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">🔒</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Secure Fund Control</h3>
            <p className="text-gray-600 text-sm">
              Role-based permissions with instant fund state changes (locked, released, frozen) via smart contract.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">✅</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Instant Verification</h3>
            <p className="text-gray-600 text-sm">
              Validators can approve/reject expenses with IPFS proof preview and automatic fund release.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-3xl mb-3">📊</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Analytics Dashboard</h3>
            <p className="text-gray-600 text-sm">
              Generate comprehensive reports with charts, export to PDF/CSV, and filter by date range and NGO.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
