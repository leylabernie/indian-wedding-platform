CREATE TABLE inspiration_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inspiration_posts (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(300) NOT NULL,
  description TEXT,
  category_id BIGINT REFERENCES inspiration_categories(id),
  image_url VARCHAR(500) NOT NULL,
  additional_images TEXT[], -- Array of additional image URLs
  tags TEXT[], -- Search tags
  style_tags TEXT[], -- Style-specific tags like "Traditional", "Modern", etc.
  color_palette TEXT[], -- Color tags
  budget_range VARCHAR(50), -- e.g., "Budget-Friendly", "Mid-Range", "Luxury"
  season VARCHAR(20), -- e.g., "Spring", "Summer", "Fall", "Winter"
  venue_type VARCHAR(100), -- e.g., "Outdoor", "Indoor", "Beach", "Garden"
  guest_count_range VARCHAR(50), -- e.g., "Intimate (0-50)", "Medium (51-150)", "Large (150+)"
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  is_featured BOOLEAN DEFAULT FALSE,
  is_trending BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_by VARCHAR(255), -- Creator/photographer name
  source_url VARCHAR(500), -- Original source if applicable
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inspiration_collections (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  cover_image_url VARCHAR(500),
  is_public BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  created_by VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE collection_posts (
  id BIGSERIAL PRIMARY KEY,
  collection_id BIGINT REFERENCES inspiration_collections(id) ON DELETE CASCADE,
  post_id BIGINT REFERENCES inspiration_posts(id) ON DELETE CASCADE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(collection_id, post_id)
);

CREATE TABLE user_saves (
  id BIGSERIAL PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  post_id BIGINT REFERENCES inspiration_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_email, post_id)
);

CREATE TABLE user_likes (
  id BIGSERIAL PRIMARY KEY,
  user_email VARCHAR(255) NOT NULL,
  post_id BIGINT REFERENCES inspiration_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_email, post_id)
);

-- Insert default categories
INSERT INTO inspiration_categories (name, description, icon, sort_order) VALUES
('Decor & Styling', 'Wedding decoration and styling inspiration', 'flower', 1),
('Bridal Fashion', 'Bridal wear and fashion inspiration', 'shirt', 2),
('Groom Fashion', 'Groom wear and styling ideas', 'user', 3),
('Ceremonies', 'Wedding ceremony setups and ideas', 'heart', 4),
('Reception', 'Reception decoration and setup ideas', 'music', 5),
('Photography', 'Wedding photography styles and poses', 'camera', 6),
('Venues', 'Beautiful wedding venue inspirations', 'building', 7),
('Flowers & Bouquets', 'Floral arrangements and bouquet ideas', 'flower', 8),
('Cakes & Desserts', 'Wedding cake and dessert inspirations', 'cake', 9),
('Jewelry & Accessories', 'Bridal jewelry and accessory ideas', 'gem', 10),
('Invitations', 'Wedding invitation design inspirations', 'mail', 11),
('Real Weddings', 'Complete real wedding stories and photos', 'heart', 12);

-- Insert sample inspiration posts
INSERT INTO inspiration_posts (
  title, description, category_id, image_url, tags, style_tags, 
  color_palette, budget_range, season, venue_type, guest_count_range,
  likes_count, views_count, created_by
) VALUES
(
  'Royal Rajasthani Palace Wedding Decor',
  'Stunning marigold and rose decorations with traditional Rajasthani elements, featuring intricate mandap designs and royal color schemes.',
  1, 
  'https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ARRAY['Traditional', 'Marigold', 'Royal', 'Rajasthani', 'Palace'],
  ARRAY['Traditional', 'Royal', 'Ethnic'],
  ARRAY['Gold', 'Red', 'Orange', 'Yellow'],
  'Luxury',
  'Winter',
  'Indoor',
  'Large (150+)',
  245, 1200,
  'Royal Events Co.'
),
(
  'Elegant Garden Party Reception',
  'Beautiful outdoor garden reception with fairy lights, floral centerpieces, and rustic wooden elements.',
  5,
  'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ARRAY['Garden', 'Outdoor', 'Fairy Lights', 'Rustic', 'Floral'],
  ARRAY['Rustic', 'Garden', 'Romantic'],
  ARRAY['Green', 'White', 'Pink', 'Gold'],
  'Mid-Range',
  'Spring',
  'Outdoor',
  'Medium (51-150)',
  189, 890,
  'Garden Dreams Photography'
),
(
  'Modern Minimalist Bridal Look',
  'Clean, contemporary bridal styling with sleek silhouettes and minimal accessories for the modern bride.',
  2,
  'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ARRAY['Modern', 'Minimalist', 'Contemporary', 'Sleek', 'Bridal'],
  ARRAY['Modern', 'Minimalist', 'Contemporary'],
  ARRAY['White', 'Ivory', 'Silver'],
  'Mid-Range',
  'All Seasons',
  'Indoor',
  'Any',
  203, 1100,
  'Modern Bride Studio'
),
(
  'Beach Wedding Ceremony Setup',
  'Romantic beachside ceremony with flowing fabrics, tropical flowers, and ocean views.',
  4,
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ARRAY['Beach', 'Ocean', 'Tropical', 'Romantic', 'Destination'],
  ARRAY['Beach', 'Tropical', 'Romantic'],
  ARRAY['Blue', 'White', 'Coral', 'Turquoise'],
  'Mid-Range',
  'Summer',
  'Outdoor',
  'Intimate (0-50)',
  156, 670,
  'Coastal Weddings'
),
(
  'Vintage Industrial Wedding Venue',
  'Converted warehouse space with exposed brick, Edison bulbs, and vintage industrial elements.',
  7,
  'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  ARRAY['Industrial', 'Vintage', 'Warehouse', 'Edison Bulbs', 'Brick'],
  ARRAY['Industrial', 'Vintage', 'Urban'],
  ARRAY['Black', 'Gold', 'Copper', 'White'],
  'Mid-Range',
  'Fall',
  'Indoor',
  'Medium (51-150)',
  178, 820,
  'Urban Loft Venues'
);

-- Insert sample collections
INSERT INTO inspiration_collections (name, description, cover_image_url, is_featured, created_by) VALUES
('Traditional Indian Weddings', 'Beautiful traditional Indian wedding inspirations', 
 'https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80', 
 true, 'Wedding Dreams Team'),
('Modern Minimalist Weddings', 'Clean and contemporary wedding inspirations',
 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
 true, 'Wedding Dreams Team'),
('Outdoor & Garden Weddings', 'Beautiful outdoor wedding ceremony and reception ideas',
 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
 false, 'Wedding Dreams Team');

-- Link posts to collections
INSERT INTO collection_posts (collection_id, post_id, sort_order) VALUES
(1, 1, 1),
(2, 3, 1),
(3, 2, 1),
(3, 4, 2);

-- Create indexes for better performance
CREATE INDEX idx_inspiration_posts_category ON inspiration_posts(category_id);
CREATE INDEX idx_inspiration_posts_featured ON inspiration_posts(is_featured, is_active);
CREATE INDEX idx_inspiration_posts_trending ON inspiration_posts(is_trending, is_active);
CREATE INDEX idx_inspiration_posts_tags ON inspiration_posts USING GIN(tags);
CREATE INDEX idx_inspiration_posts_style_tags ON inspiration_posts USING GIN(style_tags);
CREATE INDEX idx_inspiration_posts_color_palette ON inspiration_posts USING GIN(color_palette);
CREATE INDEX idx_inspiration_posts_likes ON inspiration_posts(likes_count DESC);
CREATE INDEX idx_inspiration_posts_views ON inspiration_posts(views_count DESC);
CREATE INDEX idx_user_saves_user ON user_saves(user_email);
CREATE INDEX idx_user_likes_user ON user_likes(user_email);
CREATE INDEX idx_collection_posts_collection ON collection_posts(collection_id);
