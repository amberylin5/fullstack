import React, { useState } from 'react';
import { Search, ShoppingCart, User, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', href: '#home' },
    { name: 'About Us', href: '#about' },
    { name: 'Our Products', href: '#products' },
    { name: 'Our Partners', href: '#partners' },
    { name: 'Contact Us', href: '#contact' },
    { name: 'Reviews', href: '#reviews' }
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    console.log('Searching for:', searchQuery);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="bg-white">
      {/* Top section with logo, search, and icons */}
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          {/* Logo */}
          <div className="flex-shrink-0">
            <div className="w-24 h-16 bg-white border-2 border-red-600 flex items-center justify-center">
              <div className="text-red-600 font-bold text-2xl">MM</div>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-xl mx-12">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(e)}
                placeholder="Search by part number, model"
                className="w-full px-6 py-3 pr-12 border-2 border-gray-300 rounded-full text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleSearch}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <Search size={24} />
              </button>
            </div>
          </div>

          {/* Right side icons */}
          <div className="flex items-center space-x-2">
            <button className="p-3 text-gray-600 hover:text-gray-900 transition-colors">
              <ShoppingCart size={28} />
            </button>
            <button className="p-3 text-gray-600 hover:text-gray-900 transition-colors">
              <User size={28} />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Menu - Always visible horizontally */}
      <div className="bg-blue-600">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex">
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-white hover:bg-blue-700 px-6 py-4 text-lg font-medium transition-colors duration-200 border-r border-blue-500 last:border-r-0"
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

// App component that uses the Navbar
function App() {
  return (
    <div className="App">
      <Navbar />
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-800">Welcome to MM Store</h1>
        <p className="text-gray-600 mt-2">Your navbar is now working correctly!</p>
      </div>
    </div>
  );
}

export default App;