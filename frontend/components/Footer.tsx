import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const Footer = () => {
  return (
    <footer className="bg-charcoal-900 text-white">
      {/* Newsletter Section */}
      <div className="bg-gradient-to-r from-sage-600 to-dusty-rose-500 py-12">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-2">Stay Updated with Wedding Trends</h3>
          <p className="text-sage-100 mb-6">Get the latest wedding inspiration, vendor updates, and exclusive offers</p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <Input 
              type="email" 
              placeholder="Enter your email" 
              className="bg-white text-gray-900 border-0 flex-1"
            />
            <Button variant="secondary" className="bg-white text-sage-600 hover:bg-sage-50">
              Subscribe
            </Button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-sage-500 to-dusty-rose-500 rounded-full flex items-center justify-center">
                <Heart className="h-5 w-5 text-white fill-current" />
              </div>
              <h3 className="text-xl font-bold">Wedding Dreams</h3>
            </div>
            <p className="text-gray-400 mb-4">
              Your one-stop destination for planning the perfect wedding. 
              From vendors to shopping, we make your dream wedding a reality.
            </p>
            <div className="flex space-x-4">
              <Button variant="ghost" size="sm" className="p-2 hover:bg-charcoal-800 text-gray-400 hover:text-white">
                <Facebook className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="p-2 hover:bg-charcoal-800 text-gray-400 hover:text-white">
                <Instagram className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="p-2 hover:bg-charcoal-800 text-gray-400 hover:text-white">
                <Twitter className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" className="p-2 hover:bg-charcoal-800 text-gray-400 hover:text-white">
                <Youtube className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/vendors" className="text-gray-400 hover:text-white transition-colors">
                  Find Vendors
                </Link>
              </li>
              <li>
                <Link to="/products" className="text-gray-400 hover:text-white transition-colors">
                  Shop Wedding Items
                </Link>
              </li>
              <li>
                <Link to="/planning" className="text-gray-400 hover:text-white transition-colors">
                  Wedding Planning
                </Link>
              </li>
              <li>
                <Link to="/inspiration" className="text-gray-400 hover:text-white transition-colors">
                  Wedding Inspiration
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-gray-400 hover:text-white transition-colors">
                  Wedding Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Popular Categories</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/vendors?category=photographers" className="text-gray-400 hover:text-white transition-colors">
                  Wedding Photographers
                </Link>
              </li>
              <li>
                <Link to="/vendors?category=venues" className="text-gray-400 hover:text-white transition-colors">
                  Wedding Venues
                </Link>
              </li>
              <li>
                <Link to="/products?category=bridal-wear" className="text-gray-400 hover:text-white transition-colors">
                  Bridal Dresses
                </Link>
              </li>
              <li>
                <Link to="/products?category=jewelry" className="text-gray-400 hover:text-white transition-colors">
                  Wedding Jewelry
                </Link>
              </li>
              <li>
                <Link to="/vendors?category=makeup-artists" className="text-gray-400 hover:text-white transition-colors">
                  Makeup Artists
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-sage-400" />
                <span className="text-gray-400">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-sage-400" />
                <span className="text-gray-400">hello@weddingdreams.com</span>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-sage-400 mt-1" />
                <span className="text-gray-400">
                  123 Wedding Street,<br />
                  New York, NY 10001
                </span>
              </div>
            </div>
            <div className="mt-6">
              <h5 className="font-semibold mb-2">Business Hours</h5>
              <p className="text-gray-400 text-sm">
                Monday - Saturday: 9:00 AM - 8:00 PM<br />
                Sunday: 10:00 AM - 6:00 PM
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-charcoal-800 py-6">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 Wedding Dreams. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="/privacy" className="text-gray-400 hover:text-white text-sm transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-white text-sm transition-colors">
                Terms of Service
              </Link>
              <Link to="/support" className="text-gray-400 hover:text-white text-sm transition-colors">
                Support
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
