import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingBag, Menu, X, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const vendorCategories = [
    { name: 'Photographers', href: '/vendors?category=photographers' },
    { name: 'Venues', href: '/vendors?category=venues' },
    { name: 'Makeup Artists', href: '/vendors?category=makeup-artists' },
    { name: 'Decorators', href: '/vendors?category=decorators' },
    { name: 'Caterers', href: '/vendors?category=caterers' },
    { name: 'Florists', href: '/vendors?category=florists' },
  ];

  const productCategories = [
    { name: 'Bridal Wear', href: '/products?category=bridal-wear' },
    { name: 'Groom Wear', href: '/products?category=groom-wear' },
    { name: 'Jewelry', href: '/products?category=jewelry' },
    { name: 'Accessories', href: '/products?category=accessories' },
    { name: 'Home Decor', href: '/products?category=home-decor' },
    { name: 'Gifts', href: '/products?category=gifts' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-sage-100">
      {/* Top Bar */}
      <div className="bg-gradient-to-r from-sage-600 to-dusty-rose-500 text-white py-2">
        <div className="container mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Phone className="h-3 w-3" />
              <span>+1 (555) 123-4567</span>
            </div>
            <div className="flex items-center space-x-1">
              <Mail className="h-3 w-3" />
              <span>hello@weddingdreams.com</span>
            </div>
          </div>
          <div className="hidden md:block">
            <span>Free shipping on orders above $150</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-sage-500 to-dusty-rose-500 rounded-full flex items-center justify-center">
              <Heart className="h-6 w-6 text-white fill-current" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-sage-600 to-dusty-rose-500 bg-clip-text text-transparent">
                Wedding Dreams
              </h1>
              <p className="text-xs text-gray-500">Your Perfect Wedding Awaits</p>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search vendors, products, venues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border-sage-200 focus:border-sage-400 focus:ring-sage-400"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="hidden md:flex items-center space-x-1 text-gray-700 hover:text-sage-600">
              <Heart className="h-4 w-4" />
              <span>Wishlist</span>
            </Button>
            <Button variant="ghost" size="sm" className="hidden md:flex items-center space-x-1 text-gray-700 hover:text-sage-600">
              <ShoppingBag className="h-4 w-4" />
              <span>Cart</span>
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center justify-center mt-4 space-x-8">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <Link 
                  to="/" 
                  className={`px-4 py-2 rounded-md transition-colors ${
                    isActive('/') 
                      ? 'bg-sage-100 text-sage-700' 
                      : 'text-gray-700 hover:text-sage-600 hover:bg-sage-50'
                  }`}
                >
                  Home
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger 
                  className={`px-4 py-2 ${
                    location.pathname.startsWith('/vendors') 
                      ? 'bg-sage-100 text-sage-700' 
                      : 'text-gray-700'
                  }`}
                >
                  Vendors
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[400px] gap-3 p-4">
                    <div className="row-span-3">
                      <NavigationMenuLink asChild>
                        <Link
                          to="/vendors"
                          className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-sage-500 to-dusty-rose-500 p-6 no-underline outline-none focus:shadow-md"
                        >
                          <div className="mb-2 mt-4 text-lg font-medium text-white">
                            All Vendors
                          </div>
                          <p className="text-sm leading-tight text-sage-100">
                            Discover trusted wedding vendors in your city
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {vendorCategories.map((category) => (
                        <NavigationMenuLink key={category.name} asChild>
                          <Link
                            to={category.href}
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-sage-50 hover:text-sage-700"
                          >
                            <div className="text-sm font-medium">{category.name}</div>
                          </Link>
                        </NavigationMenuLink>
                      ))}
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger 
                  className={`px-4 py-2 ${
                    location.pathname.startsWith('/products') 
                      ? 'bg-sage-100 text-sage-700' 
                      : 'text-gray-700'
                  }`}
                >
                  Shopping
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[400px] gap-3 p-4">
                    <div className="row-span-3">
                      <NavigationMenuLink asChild>
                        <Link
                          to="/products"
                          className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-dusty-rose-500 to-sage-500 p-6 no-underline outline-none focus:shadow-md"
                        >
                          <div className="mb-2 mt-4 text-lg font-medium text-white">
                            All Products
                          </div>
                          <p className="text-sm leading-tight text-dusty-rose-100">
                            Shop the finest wedding collection
                          </p>
                        </Link>
                      </NavigationMenuLink>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {productCategories.map((category) => (
                        <NavigationMenuLink key={category.name} asChild>
                          <Link
                            to={category.href}
                            className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-dusty-rose-50 hover:text-dusty-rose-700"
                          >
                            <div className="text-sm font-medium">{category.name}</div>
                          </Link>
                        </NavigationMenuLink>
                      ))}
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link 
                  to="/planning" 
                  className={`px-4 py-2 rounded-md transition-colors ${
                    isActive('/planning') 
                      ? 'bg-sage-100 text-sage-700' 
                      : 'text-gray-700 hover:text-sage-600 hover:bg-sage-50'
                  }`}
                >
                  Planning
                </Link>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <Link 
                  to="/inspiration" 
                  className={`px-4 py-2 rounded-md transition-colors ${
                    isActive('/inspiration') 
                      ? 'bg-sage-100 text-sage-700' 
                      : 'text-gray-700 hover:text-sage-600 hover:bg-sage-50'
                  }`}
                >
                  Inspiration
                </Link>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </nav>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-sage-100">
            <div className="flex flex-col space-y-2 mt-4">
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full"
                />
              </div>
              <Link to="/" className="px-4 py-2 text-gray-700 hover:bg-sage-50 rounded-md">
                Home
              </Link>
              <Link to="/vendors" className="px-4 py-2 text-gray-700 hover:bg-sage-50 rounded-md">
                Vendors
              </Link>
              <Link to="/products" className="px-4 py-2 text-gray-700 hover:bg-sage-50 rounded-md">
                Shopping
              </Link>
              <Link to="/planning" className="px-4 py-2 text-gray-700 hover:bg-sage-50 rounded-md">
                Planning
              </Link>
              <Link to="/inspiration" className="px-4 py-2 text-gray-700 hover:bg-sage-50 rounded-md">
                Inspiration
              </Link>
              <div className="flex space-x-4 px-4 pt-2">
                <Button variant="ghost" size="sm" className="flex items-center space-x-1">
                  <Heart className="h-4 w-4" />
                  <span>Wishlist</span>
                </Button>
                <Button variant="ghost" size="sm" className="flex items-center space-x-1">
                  <ShoppingBag className="h-4 w-4" />
                  <span>Cart</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
