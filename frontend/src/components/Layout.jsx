import PremiumNavbar from './PremiumNavbar';
import Web3Background from './Web3Background';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white overflow-hidden">
      {/* Global Web3 Background */}
      <Web3Background />

      {/* Premium Navigation */}
      <PremiumNavbar />      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-400">
              SevaFi - Service Meets Blockchain
            </p>
            <p className="text-gray-500 text-sm mt-2">
              © 2024 SevaFi. Transparent NGO fund tracking powered by blockchain.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;

