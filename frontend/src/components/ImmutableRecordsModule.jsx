import { useState, useEffect } from 'react';
import { ExternalLink, RefreshCw, Filter, Loader, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';

export default function ImmutableRecordsModule() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [liveUpdates, setLiveUpdates] = useState(true);
  const [stats, setStats] = useState({ total: 0, confirmed: 0, pending: 0 });

  useEffect(() => {
    fetchRecords();
  }, [filter, page]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams({
        limit: 20,
        offset: page * 20,
        ...(filter !== 'all' && { type: filter })
      });

      const response = await api.get(`/immutable-records?${query}`);
      setRecords(response.data.records);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Error fetching records:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      donation: 'bg-green-100 text-green-800',
      funds_released: 'bg-blue-100 text-blue-800',
      funds_frozen: 'bg-red-100 text-red-800',
      milestone_approved: 'bg-emerald-100 text-emerald-800',
      milestone_rejected: 'bg-orange-100 text-orange-800'
    };
    return colors[type] || 'bg-gray-100 text-gray-800';
  };

  const formatAddress = (address) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getExplorerUrl = (hash) => {
    const network = process.env.VITE_BLOCKCHAIN_NETWORK || 'polygon';
    const explorers = {
      ethereum: `https://etherscan.io/tx/${hash}`,
      polygon: `https://polygonscan.com/tx/${hash}`,
      sepolia: `https://sepolia.etherscan.io/tx/${hash}`,
      mumbai: `https://mumbai.polygonscan.com/tx/${hash}`
    };
    return explorers[network] || `https://etherscan.io/tx/${hash}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Immutable Records</h2>
        <button
          onClick={fetchRecords}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* Filter */}
      <div className="mb-6 flex gap-2 flex-wrap">
        {['all', 'donation', 'funds_released', 'funds_frozen', 'milestone_approved'].map(type => (
          <button
            key={type}
            onClick={() => {
              setFilter(type);
              setPage(0);
            }}
            className={`px-4 py-2 rounded-lg transition ${
              filter === type
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {type === 'all' ? 'All Records' : type.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Records Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 border-b-2 border-gray-300">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Type</th>
              <th className="px-4 py-3 text-left font-semibold">From</th>
              <th className="px-4 py-3 text-left font-semibold">To</th>
              <th className="px-4 py-3 text-right font-semibold">Amount (ETH)</th>
              <th className="px-4 py-3 text-left font-semibold">Timestamp</th>
              <th className="px-4 py-3 text-center font-semibold">Verify</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  Loading records...
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  No records found
                </td>
              </tr>
            ) : (
              records.map((record) => (
                <tr key={record._id} className="border-b hover:bg-gray-50 transition">
                  <td className="px-4 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getTypeColor(record.type)}`}>
                      {record.type.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{formatAddress(record.from)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatAddress(record.to)}</td>
                  <td className="px-4 py-3 text-right font-semibold">{record.valueInEth.toFixed(4)}</td>
                  <td className="px-4 py-3 text-gray-600">{formatDate(record.timestamp)}</td>
                  <td className="px-4 py-3 text-center">
                    <a
                      href={getExplorerUrl(record.transactionHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 transition"
                    >
                      <ExternalLink size={16} />
                      View
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-6 flex justify-between items-center">
        <div className="text-sm text-gray-600">
          Showing {page * 20 + 1} to {Math.min((page + 1) * 20, total)} of {total} records
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-300 transition"
          >
            Previous
          </button>
          <button
            onClick={() => setPage(page + 1)}
            disabled={(page + 1) * 20 >= total}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg disabled:opacity-50 hover:bg-gray-300 transition"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
