CREATE TABLE vendor_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vendors (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  description TEXT,
  category_id BIGINT REFERENCES vendor_categories(id),
  location_city VARCHAR(100),
  location_state VARCHAR(100),
  location_address TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  min_budget INTEGER,
  max_budget INTEGER,
  rating DOUBLE PRECISION DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  portfolio_images TEXT[], -- Array of image URLs
  services_offered TEXT[],
  years_experience INTEGER,
  website_url VARCHAR(255),
  instagram_handle VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vendor_packages (
  id BIGSERIAL PRIMARY KEY,
  vendor_id BIGINT REFERENCES vendors(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price INTEGER NOT NULL, -- Price in cents
  duration_hours INTEGER,
  includes TEXT[],
  excludes TEXT[],
  is_customizable BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vendor_reviews (
  id BIGSERIAL PRIMARY KEY,
  vendor_id BIGINT REFERENCES vendors(id) ON DELETE CASCADE,
  customer_name VARCHAR(200) NOT NULL,
  customer_email VARCHAR(255),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  wedding_date DATE,
  photos TEXT[], -- Array of review photo URLs
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vendor_availability (
  id BIGSERIAL PRIMARY KEY,
  vendor_id BIGINT REFERENCES vendors(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  notes TEXT,
  UNIQUE(vendor_id, date)
);

-- Insert default categories
INSERT INTO vendor_categories (name, description, icon) VALUES
('Photographers', 'Wedding photography and videography services', 'camera'),
('Venues', 'Wedding venues and banquet halls', 'building'),
('Makeup Artists', 'Bridal makeup and styling services', 'palette'),
('Decorators', 'Wedding decoration and event styling', 'flower'),
('Caterers', 'Wedding catering and food services', 'utensils'),
('Florists', 'Wedding flowers and arrangements', 'flower'),
('DJs & Music', 'Wedding music and entertainment services', 'music'),
('Wedding Planners', 'Complete wedding planning services', 'calendar'),
('Jewelry', 'Bridal and wedding jewelry', 'gem'),
('Transportation', 'Wedding transportation services', 'car');

-- Create indexes for better performance
CREATE INDEX idx_vendors_category ON vendors(category_id);
CREATE INDEX idx_vendors_location ON vendors(location_city, location_state);
CREATE INDEX idx_vendors_budget ON vendors(min_budget, max_budget);
CREATE INDEX idx_vendors_rating ON vendors(rating DESC);
CREATE INDEX idx_vendor_reviews_vendor ON vendor_reviews(vendor_id);
CREATE INDEX idx_vendor_availability_vendor_date ON vendor_availability(vendor_id, date);
