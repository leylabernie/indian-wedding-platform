import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Star, Heart, Camera, Building, Palette, Utensils, Music, Flower } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import backend from '~backend/client';

const HomePage = () => {
  const { data: vendorCategories } = useQuery({
    queryKey: ['vendor-categories'],
    queryFn: () => backend.vendor.listCategories(),
  });

  const { data: productCategories } = useQuery({
    queryKey: ['product-categories'],
    queryFn: () => backend.product.listCategories(),
  });

  const { data: featuredProducts } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => backend.product.searchProducts({ featured: true, limit: 8 }),
  });

  const { data: topVendors } = useQuery({
    queryKey: ['top-vendors'],
    queryFn: () => backend.vendor.searchVendors({ sortBy: 'rating', limit: 6 }),
  });

  const categoryIcons: Record<string, React.ComponentType<any>> = {
    camera: Camera,
    building: Building,
    palette: Palette,
    utensils: Utensils,
    music: Music,
    flower: Flower,
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sage-600/20 via-dusty-rose-500/20 to-charcoal-500/20" />
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')"
          }}
        />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-sage-600 via-dusty-rose-500 to-charcoal-600 bg-clip-text text-transparent">
            Your Dream Wedding
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8 max-w-2xl mx-auto">
            Discover the perfect vendors, shop exquisite collections, and plan your magical wedding journey
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-gradient-to-r from-sage-600 to-dusty-rose-500 hover:from-sage-700 hover:to-dusty-rose-600 text-white px-8 py-3">
              <Link to="/vendors" className="flex items-center space-x-2">
                <span>Find Vendors</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="border-sage-300 text-sage-700 hover:bg-sage-50 px-8 py-3">
              <Link to="/products" className="flex items-center space-x-2">
                <span>Shop Collection</span>
                <Heart className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Vendor Categories */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Find Your Perfect Wedding Vendors
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Connect with verified and trusted wedding professionals in your city
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {vendorCategories?.categories.slice(0, 10).map((category) => {
              const IconComponent = categoryIcons[category.icon] || Building;
              return (
                <Link
                  key={category.id}
                  to={`/vendors?category=${encodeURIComponent(category.name.toLowerCase())}`}
                  className="group"
                >
                  <Card className="h-full hover:shadow-lg transition-all duration-300 group-hover:scale-105 border-sage-100">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-sage-100 to-dusty-rose-100 rounded-full flex items-center justify-center group-hover:from-sage-200 group-hover:to-dusty-rose-200 transition-colors">
                        <IconComponent className="h-8 w-8 text-sage-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                      <p className="text-sm text-gray-600">{category.vendorCount || 0} vendors</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
          
          <div className="text-center mt-8">
            <Button variant="outline" size="lg" className="border-sage-300 text-sage-700 hover:bg-sage-50">
              <Link to="/vendors">View All Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gradient-to-br from-sage-50 to-dusty-rose-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Wedding Collection
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Discover our handpicked selection of the finest wedding attire and accessories
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts?.products.slice(0, 8).map((product) => (
              <Link key={product.id} to={`/products/${product.id}`} className="group">
                <Card className="h-full hover:shadow-lg transition-all duration-300 group-hover:scale-105 overflow-hidden">
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={product.images[0] || 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary" className="bg-sage-100 text-sage-700">
                        {product.categoryName}
                      </Badge>
                      {product.isFeatured && (
                        <Badge className="bg-gradient-to-r from-sage-500 to-dusty-rose-500 text-white">
                          Featured
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{product.name}</h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.shortDescription}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-lg font-bold text-gray-900">
                          ${(product.price / 100).toLocaleString()}
                        </span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-500 line-through">
                            ${(product.originalPrice / 100).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">{product.rating.toFixed(1)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Button size="lg" className="bg-gradient-to-r from-dusty-rose-500 to-sage-500 hover:from-dusty-rose-600 hover:to-sage-600 text-white">
              <Link to="/products">Shop All Products</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Top Vendors */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Top Rated Vendors
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Work with the most trusted and highly rated wedding professionals
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {topVendors?.vendors.slice(0, 6).map((vendor) => (
              <Link key={vendor.id} to={`/vendors/${vendor.id}`} className="group">
                <Card className="h-full hover:shadow-lg transition-all duration-300 group-hover:scale-105">
                  <div className="aspect-video overflow-hidden rounded-t-lg">
                    <img
                      src={vendor.portfolioImages[0] || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'}
                      alt={vendor.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="border-sage-200 text-sage-700">
                        {vendor.categoryName}
                      </Badge>
                      {vendor.isVerified && (
                        <Badge className="bg-green-100 text-green-700">
                          Verified
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{vendor.name}</h3>
                    <p className="text-gray-600 mb-3 line-clamp-2">{vendor.description}</p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-gray-500">
                        {vendor.locationCity}, {vendor.locationState}
                      </span>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{vendor.rating.toFixed(1)}</span>
                        <span className="text-sm text-gray-500">({vendor.reviewCount})</span>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      Starting from ${(vendor.minBudget / 100).toLocaleString()}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
          
          <div className="text-center mt-8">
            <Button variant="outline" size="lg" className="border-sage-300 text-sage-700 hover:bg-sage-50">
              <Link to="/vendors">View All Vendors</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-sage-600 to-dusty-rose-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Plan Your Dream Wedding?
          </h2>
          <p className="text-xl text-sage-100 mb-8 max-w-2xl mx-auto">
            Start your wedding planning journey today with our comprehensive tools and expert guidance
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white text-sage-600 hover:bg-sage-50">
              <Link to="/planning">Start Planning</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-sage-600">
              <Link to="/inspiration">Get Inspired</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
