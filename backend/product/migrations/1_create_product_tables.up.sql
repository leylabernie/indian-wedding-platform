CREATE TABLE product_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  parent_id BIGINT REFERENCES product_categories(id),
  image_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE brands (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  logo_url VARCHAR(500),
  website_url VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(300) NOT NULL,
  description TEXT,
  short_description VARCHAR(500),
  category_id BIGINT REFERENCES product_categories(id),
  brand_id BIGINT REFERENCES brands(id),
  sku VARCHAR(100) UNIQUE,
  price INTEGER NOT NULL, -- Price in cents
  original_price INTEGER, -- Original price before discount
  is_customizable BOOLEAN DEFAULT FALSE,
  customization_note TEXT,
  material VARCHAR(200),
  color VARCHAR(100),
  size_guide TEXT,
  care_instructions TEXT,
  images TEXT[] NOT NULL, -- Array of image URLs
  tags TEXT[], -- Search tags
  is_featured BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  stock_quantity INTEGER DEFAULT 0,
  min_order_quantity INTEGER DEFAULT 1,
  weight_grams INTEGER,
  dimensions_cm VARCHAR(50), -- "L x W x H"
  rating DOUBLE PRECISION DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product_variants (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL, -- e.g., "Size M, Red"
  sku VARCHAR(100) UNIQUE,
  price INTEGER, -- If different from base product
  attributes JSONB, -- {"size": "M", "color": "Red"}
  stock_quantity INTEGER DEFAULT 0,
  images TEXT[], -- Variant-specific images
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE product_reviews (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
  customer_name VARCHAR(200) NOT NULL,
  customer_email VARCHAR(255),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_title VARCHAR(200),
  review_text TEXT,
  photos TEXT[], -- Array of review photo URLs
  is_verified_purchase BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wishlists (
  id BIGSERIAL PRIMARY KEY,
  customer_email VARCHAR(255) NOT NULL,
  product_id BIGINT REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(customer_email, product_id)
);

-- Insert default categories
INSERT INTO product_categories (name, description, sort_order) VALUES
('Bridal Wear', 'Wedding outfits for brides', 1),
('Groom Wear', 'Wedding outfits for grooms', 2),
('Jewelry', 'Wedding and bridal jewelry', 3),
('Accessories', 'Wedding accessories and add-ons', 4),
('Home Decor', 'Wedding and home decoration items', 5),
('Gifts', 'Wedding gifts and favors', 6);

-- Insert subcategories for Bridal Wear
INSERT INTO product_categories (name, description, parent_id, sort_order) VALUES
('Wedding Dresses', 'Traditional wedding dresses', 1, 1),
('Bridesmaid Dresses', 'Bridesmaid and party dresses', 1, 2),
('Cocktail Dresses', 'Cocktail and reception dresses', 1, 3),
('Bridal Shoes', 'Wedding shoes and footwear', 1, 4),
('Bridal Lingerie', 'Bridal undergarments and lingerie', 1, 5);

-- Insert subcategories for Groom Wear
INSERT INTO product_categories (name, description, parent_id, sort_order) VALUES
('Suits & Tuxedos', 'Wedding suits and tuxedos', 2, 1),
('Dress Shirts', 'Formal dress shirts', 2, 2),
('Ties & Bowties', 'Neckties and bow ties', 2, 3),
('Groom Shoes', 'Formal shoes for grooms', 2, 4);

-- Insert subcategories for Jewelry
INSERT INTO product_categories (name, description, parent_id, sort_order) VALUES
('Engagement Rings', 'Engagement rings', 3, 1),
('Wedding Bands', 'Wedding rings and bands', 3, 2),
('Necklaces', 'Wedding necklaces', 3, 3),
('Earrings', 'Wedding earrings', 3, 4),
('Bracelets', 'Wedding bracelets', 3, 5),
('Watches', 'Wedding watches', 3, 6);

-- Insert some sample brands
INSERT INTO brands (name, description) VALUES
('Vera Wang', 'Luxury bridal designer'),
('David''s Bridal', 'Affordable bridal wear'),
('Tiffany & Co.', 'Premium jewelry brand'),
('Hugo Boss', 'Designer menswear'),
('Kleinfeld', 'Bridal boutique'),
('Blue Nile', 'Online jewelry retailer');

-- Create indexes for better performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_price ON products(price);
CREATE INDEX idx_products_featured ON products(is_featured, is_active);
CREATE INDEX idx_products_rating ON products(rating DESC);
CREATE INDEX idx_product_variants_product ON product_variants(product_id);
CREATE INDEX idx_product_reviews_product ON product_reviews(product_id);
CREATE INDEX idx_wishlists_customer ON wishlists(customer_email);
CREATE INDEX idx_products_tags ON products USING GIN(tags);
