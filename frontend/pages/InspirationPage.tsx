import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Heart, Bookmark, Share2, Eye, Filter, Grid, List, Search, 
  ChevronDown, Palette, Calendar, MapPin, Users, DollarSign,
  Sparkles, TrendingUp, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useToast } from '@/components/ui/use-toast';
import backend from '~backend/client';

const InspirationPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [selectedStyle, setSelectedStyle] = useState(searchParams.get('style') || '');
  const [selectedColor, setSelectedColor] = useState(searchParams.get('color') || '');
  const [selectedBudget, setSelectedBudget] = useState(searchParams.get('budget') || '');
  const [selectedSeason, setSelectedSeason] = useState(searchParams.get('season') || '');
  const [selectedVenue, setSelectedVenue] = useState(searchParams.get('venue') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'likes');
  const [currentPage, setCurrentPage] = useState(1);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [userEmail] = useState('user@example.com'); // In real app, get from auth
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: collectionsData } = useQuery({
    queryKey: ['inspiration-collections'],
    queryFn: () => backend.inspiration.getCollections(),
  });

  const { data: inspirationData, isLoading } = useQuery({
    queryKey: [
      'inspiration', searchQuery, selectedCategory, selectedStyle, selectedColor,
      selectedBudget, selectedSeason, selectedVenue, sortBy, currentPage
    ],
    queryFn: () => backend.inspiration.searchInspiration({
      search: searchQuery || undefined,
      category: selectedCategory || undefined,
      style: selectedStyle || undefined,
      color: selectedColor || undefined,
      budgetRange: selectedBudget || undefined,
      season: selectedSeason || undefined,
      venueType: selectedVenue || undefined,
      sortBy: sortBy as any,
      page: currentPage,
      limit: 12,
    }),
  });

  const { data: savedPosts } = useQuery({
    queryKey: ['saved-inspiration', userEmail],
    queryFn: () => backend.inspiration.getSavedPosts({ userEmail }),
  });

  const likeMutation = useMutation({
    mutationFn: (postId: number) => backend.inspiration.toggleLike({ postId, userEmail }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspiration'] });
    },
    onError: (error) => {
      console.error('Error liking post:', error);
      toast({
        title: "Error",
        description: "Failed to like post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: (postId: number) => backend.inspiration.toggleSave({ postId, userEmail }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inspiration'] });
      queryClient.invalidateQueries({ queryKey: ['saved-inspiration'] });
    },
    onError: (error) => {
      console.error('Error saving post:', error);
      toast({
        title: "Error",
        description: "Failed to save post. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (selectedCategory) params.set('category', selectedCategory);
    if (selectedStyle) params.set('style', selectedStyle);
    if (selectedColor) params.set('color', selectedColor);
    if (selectedBudget) params.set('budget', selectedBudget);
    if (selectedSeason) params.set('season', selectedSeason);
    if (selectedVenue) params.set('venue', selectedVenue);
    if (sortBy) params.set('sortBy', sortBy);
    setSearchParams(params);
  }, [searchQuery, selectedCategory, selectedStyle, selectedColor, selectedBudget, selectedSeason, selectedVenue, sortBy, setSearchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSelectedStyle('');
    setSelectedColor('');
    setSelectedBudget('');
    setSelectedSeason('');
    setSelectedVenue('');
    setSortBy('likes');
    setCurrentPage(1);
  };

  const handleLike = (postId: number) => {
    likeMutation.mutate(postId);
  };

  const handleSave = (postId: number) => {
    saveMutation.mutate(postId);
  };

  const isPostSaved = (postId: number) => {
    return savedPosts?.posts.some(p => p.id === postId) || false;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Wedding Inspiration
          </h1>
          <p className="text-lg text-gray-600">
            Discover beautiful ideas and trends for your perfect wedding
          </p>
        </div>

        {/* Featured Collections */}
        {collectionsData?.collections && collectionsData.collections.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Featured Collections</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {collectionsData.collections.filter(c => c.isFeatured).slice(0, 3).map((collection) => (
                <Link key={collection.id} to={`/inspiration/collections/${collection.id}`} className="group">
                  <Card className="hover:shadow-lg transition-shadow duration-300 overflow-hidden">
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={collection.coverImageUrl || 'https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'}
                        alt={collection.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">{collection.name}</h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">{collection.description}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary">{collection.postCount} photos</Badge>
                        <span className="text-xs text-gray-500">by {collection.createdBy}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search inspiration..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button type="submit" className="bg-gradient-to-r from-sage-600 to-dusty-rose-500 hover:from-sage-700 hover:to-dusty-rose-600">
              Search
            </Button>
          </form>

          <Collapsible open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" className="mb-4">
                <Filter className="h-4 w-4 mr-2" />
                Filters
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Categories</SelectItem>
                      {inspirationData?.filters.categories.map((category) => (
                        <SelectItem key={category.name} value={category.name.toLowerCase()}>
                          {category.name} ({category.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Style</label>
                  <Select value={selectedStyle} onValueChange={setSelectedStyle}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Styles" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Styles</SelectItem>
                      {inspirationData?.filters.styles.map((style) => (
                        <SelectItem key={style.name} value={style.name}>
                          {style.name} ({style.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                  <Select value={selectedColor} onValueChange={setSelectedColor}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Colors" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Colors</SelectItem>
                      {inspirationData?.filters.colors.map((color) => (
                        <SelectItem key={color.name} value={color.name}>
                          {color.name} ({color.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Budget</label>
                  <Select value={selectedBudget} onValueChange={setSelectedBudget}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Budgets" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Budgets</SelectItem>
                      {inspirationData?.filters.budgetRanges.map((budget) => (
                        <SelectItem key={budget.name} value={budget.name}>
                          {budget.name} ({budget.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Season</label>
                  <Select value={selectedSeason} onValueChange={setSelectedSeason}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Seasons" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Seasons</SelectItem>
                      {inspirationData?.filters.seasons.map((season) => (
                        <SelectItem key={season.name} value={season.name}>
                          {season.name} ({season.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Venue Type</label>
                  <Select value={selectedVenue} onValueChange={setSelectedVenue}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Venues" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Venues</SelectItem>
                      {inspirationData?.filters.venueTypes.map((venue) => (
                        <SelectItem key={venue.name} value={venue.name}>
                          {venue.name} ({venue.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="likes">Most Liked</SelectItem>
                      <SelectItem value="views">Most Viewed</SelectItem>
                      <SelectItem value="newest">Newest</SelectItem>
                      <SelectItem value="trending">Trending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <div className="flex items-center space-x-2">
                    <Button
                      variant={viewMode === 'grid' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('grid')}
                    >
                      <Grid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === 'list' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setViewMode('list')}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                <Button variant="outline" onClick={clearFilters}>
                  Clear All Filters
                </Button>
                <span className="text-sm text-gray-600">
                  {inspirationData?.total || 0} posts found
                </span>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>

        {/* Content Tabs */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="trending">
              <TrendingUp className="h-4 w-4 mr-2" />
              Trending
            </TabsTrigger>
            <TabsTrigger value="featured">
              <Star className="h-4 w-4 mr-2" />
              Featured
            </TabsTrigger>
            <TabsTrigger value="saved">
              <Bookmark className="h-4 w-4 mr-2" />
              Saved ({savedPosts?.totalSaved || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            {/* Results */}
            {isLoading ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'grid-cols-1'
              }`}>
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className={`${viewMode === 'grid' ? 'aspect-square' : 'aspect-video'} bg-gray-200 rounded-t-lg`} />
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2" />
                      <div className="h-6 bg-gray-200 rounded mb-3" />
                      <div className="h-4 bg-gray-200 rounded" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${
                  viewMode === 'grid' 
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                    : 'grid-cols-1'
                }`}>
                  {inspirationData?.posts.map((post) => (
                    <Card key={post.id} className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
                      <div className={`${viewMode === 'grid' ? 'aspect-square' : 'aspect-video lg:aspect-[2/1]'} overflow-hidden relative`}>
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="absolute top-3 right-3 flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-white/90 hover:bg-white p-2"
                            onClick={() => handleLike(post.id)}
                            disabled={likeMutation.isPending}
                          >
                            <Heart className={`h-4 w-4 ${post.likesCount > 0 ? 'text-red-500 fill-current' : ''}`} />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="bg-white/90 hover:bg-white p-2"
                            onClick={() => handleSave(post.id)}
                            disabled={saveMutation.isPending}
                          >
                            <Bookmark className={`h-4 w-4 ${isPostSaved(post.id) ? 'text-blue-500 fill-current' : ''}`} />
                          </Button>
                        </div>
                        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1">
                          <Badge className="bg-black/70 text-white">
                            {post.categoryName}
                          </Badge>
                          {post.isFeatured && (
                            <Badge className="bg-gradient-to-r from-sage-500 to-dusty-rose-500 text-white">
                              <Sparkles className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                          {post.isTrending && (
                            <Badge className="bg-orange-500 text-white">
                              <TrendingUp className="h-3 w-3 mr-1" />
                              Trending
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                          {post.description}
                        </p>
                        
                        {/* Style and Color Tags */}
                        <div className="flex flex-wrap gap-1 mb-3">
                          {post.styleTags.slice(0, 2).map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {post.colorPalette.slice(0, 2).map((color, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              <Palette className="h-3 w-3 mr-1" />
                              {color}
                            </Badge>
                          ))}
                        </div>

                        {/* Additional Info */}
                        <div className="flex flex-wrap gap-2 mb-3 text-xs text-gray-500">
                          {post.budgetRange && (
                            <div className="flex items-center space-x-1">
                              <DollarSign className="h-3 w-3" />
                              <span>{post.budgetRange}</span>
                            </div>
                          )}
                          {post.season && (
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-3 w-3" />
                              <span>{post.season}</span>
                            </div>
                          )}
                          {post.venueType && (
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-3 w-3" />
                              <span>{post.venueType}</span>
                            </div>
                          )}
                          {post.guestCountRange && (
                            <div className="flex items-center space-x-1">
                              <Users className="h-3 w-3" />
                              <span>{post.guestCountRange}</span>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Heart className="h-4 w-4" />
                              <span>{post.likesCount}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Eye className="h-4 w-4" />
                              <span>{post.viewsCount}</span>
                            </div>
                          </div>
                          <Button variant="outline" size="sm">
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>

                        {post.createdBy && (
                          <div className="mt-2 text-xs text-gray-500">
                            by {post.createdBy}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {inspirationData && inspirationData.totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-2 mt-8">
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    
                    {[...Array(Math.min(5, inspirationData.totalPages))].map((_, i) => {
                      const pageNum = Math.max(1, Math.min(inspirationData.totalPages - 4, currentPage - 2)) + i;
                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? "default" : "outline"}
                          onClick={() => setCurrentPage(pageNum)}
                          className={currentPage === pageNum ? "bg-gradient-to-r from-sage-600 to-dusty-rose-500" : ""}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    
                    <Button
                      variant="outline"
                      onClick={() => setCurrentPage(Math.min(inspirationData.totalPages, currentPage + 1))}
                      disabled={currentPage === inspirationData.totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}

            {/* No Results */}
            {!isLoading && inspirationData?.posts.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Heart className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No inspiration found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your search or browse different categories
                </p>
                <Button onClick={clearFilters} variant="outline">
                  Clear Filters
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="trending">
            <div className="text-center py-12">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Trending Content</h3>
              <p className="text-gray-600">Most popular wedding inspiration this week</p>
            </div>
          </TabsContent>

          <TabsContent value="featured">
            <div className="text-center py-12">
              <Star className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Featured Content</h3>
              <p className="text-gray-600">Handpicked wedding inspiration by our editors</p>
            </div>
          </TabsContent>

          <TabsContent value="saved">
            {savedPosts && savedPosts.posts.length > 0 ? (
              <div className={`grid gap-6 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'grid-cols-1'
              }`}>
                {savedPosts.posts.map((post) => (
                  <Card key={post.id} className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
                    <div className={`${viewMode === 'grid' ? 'aspect-square' : 'aspect-video'} overflow-hidden relative`}>
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-blue-500 text-white">
                          <Bookmark className="h-3 w-3 mr-1 fill-current" />
                          Saved
                        </Badge>
                      </div>
                      <div className="absolute bottom-3 left-3">
                        <Badge className="bg-black/70 text-white">
                          {post.categoryName}
                        </Badge>
                      </div>
                    </div>
                    
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {post.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Heart className="h-4 w-4" />
                            <span>{post.likesCount}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Eye className="h-4 w-4" />
                            <span>{post.viewsCount}</span>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500">
                          Saved {new Date(post.savedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Bookmark className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No saved items</h3>
                <p className="text-gray-600">Start saving inspiration posts to see them here</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default InspirationPage;
