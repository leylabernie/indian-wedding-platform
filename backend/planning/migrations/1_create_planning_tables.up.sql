CREATE TABLE wedding_checklists (
  id BIGSERIAL PRIMARY KEY,
  customer_email VARCHAR(255) NOT NULL,
  wedding_date DATE,
  venue_city VARCHAR(100),
  budget_total INTEGER, -- Total budget in cents
  guest_count INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE checklist_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(50),
  sort_order INTEGER DEFAULT 0,
  timeline_months_before INTEGER, -- How many months before wedding to start
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE checklist_tasks (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT REFERENCES checklist_categories(id),
  title VARCHAR(300) NOT NULL,
  description TEXT,
  timeline_weeks_before INTEGER, -- How many weeks before wedding
  estimated_cost INTEGER, -- Estimated cost in cents
  is_essential BOOLEAN DEFAULT TRUE,
  tips TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customer_checklist_tasks (
  id BIGSERIAL PRIMARY KEY,
  checklist_id BIGINT REFERENCES wedding_checklists(id) ON DELETE CASCADE,
  task_id BIGINT REFERENCES checklist_tasks(id),
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  notes TEXT,
  actual_cost INTEGER, -- Actual cost spent
  vendor_name VARCHAR(200),
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(checklist_id, task_id)
);

CREATE TABLE budget_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  typical_percentage DOUBLE PRECISION, -- Typical % of total budget
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customer_budgets (
  id BIGSERIAL PRIMARY KEY,
  checklist_id BIGINT REFERENCES wedding_checklists(id) ON DELETE CASCADE,
  category_id BIGINT REFERENCES budget_categories(id),
  allocated_amount INTEGER NOT NULL, -- Allocated budget in cents
  spent_amount INTEGER DEFAULT 0, -- Amount spent so far
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(checklist_id, category_id)
);

CREATE TABLE guest_lists (
  id BIGSERIAL PRIMARY KEY,
  checklist_id BIGINT REFERENCES wedding_checklists(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  address TEXT,
  relationship VARCHAR(100),
  side VARCHAR(20) CHECK (side IN ('bride', 'groom', 'mutual')),
  invitation_sent BOOLEAN DEFAULT FALSE,
  rsvp_status VARCHAR(20) DEFAULT 'pending' CHECK (rsvp_status IN ('pending', 'attending', 'not_attending', 'maybe')),
  plus_one_allowed BOOLEAN DEFAULT FALSE,
  plus_one_name VARCHAR(200),
  dietary_restrictions TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default checklist categories
INSERT INTO checklist_categories (name, description, icon, sort_order, timeline_months_before) VALUES
('Venue & Catering', 'Book wedding venue and catering services', 'building', 1, 12),
('Photography & Videography', 'Hire wedding photographers and videographers', 'camera', 2, 10),
('Outfits & Styling', 'Shop for wedding outfits and styling', 'shirt', 3, 8),
('Jewelry & Accessories', 'Purchase wedding jewelry and accessories', 'gem', 4, 6),
('Invitations & Stationery', 'Design and send wedding invitations', 'mail', 5, 4),
('Decorations & Flowers', 'Plan wedding decorations and floral arrangements', 'flower', 6, 3),
('Music & Entertainment', 'Book DJs, bands, and entertainment', 'music', 7, 3),
('Transportation', 'Arrange wedding day transportation', 'car', 8, 2),
('Beauty & Wellness', 'Book beauty treatments and wellness services', 'sparkles', 9, 2),
('Legal & Documentation', 'Complete legal formalities and documentation', 'file-text', 10, 1);

-- Insert sample checklist tasks
INSERT INTO checklist_tasks (category_id, title, description, timeline_weeks_before, estimated_cost, is_essential, tips, sort_order) VALUES
-- Venue & Catering
(1, 'Book Wedding Venue', 'Research and book the main wedding venue', 48, 1500000, true, 'Book early for popular venues. Visit multiple options before deciding.', 1),
(1, 'Book Reception Venue', 'Book venue for wedding reception if different from main venue', 48, 800000, true, 'Consider proximity to main venue for guest convenience.', 2),
(1, 'Finalize Catering Menu', 'Select and finalize the wedding menu with caterer', 12, 750000, true, 'Include variety for different dietary preferences.', 3),
(1, 'Arrange Seating Layout', 'Plan seating arrangement for guests', 4, 0, true, 'Consider family dynamics and guest preferences.', 4),

-- Photography & Videography
(2, 'Book Wedding Photographer', 'Hire professional wedding photographer', 40, 450000, true, 'Check portfolio and previous work. Book early for popular photographers.', 1),
(2, 'Book Wedding Videographer', 'Hire professional wedding videographer', 40, 350000, true, 'Ensure they can cover all ceremonies and events.', 2),
(2, 'Plan Photo Sessions', 'Schedule pre-wedding and engagement photo sessions', 8, 150000, false, 'Great for save-the-date cards and wedding website.', 3),

-- Outfits & Styling
(3, 'Shop for Bridal Outfits', 'Purchase wedding dress and other outfits', 24, 600000, true, 'Allow time for alterations and fittings.', 1),
(3, 'Shop for Groom Outfits', 'Purchase suits and accessories for groom', 20, 250000, true, 'Coordinate colors with bridal outfits.', 2),
(3, 'Book Bridal Makeup Artist', 'Hire professional makeup artist for wedding day', 16, 100000, true, 'Schedule trial sessions before the wedding.', 3),
(3, 'Plan Hair Styling', 'Decide on hairstyles and book hair stylist', 12, 50000, true, 'Consider the outfit and jewelry when planning hairstyles.', 4);

-- Insert default budget categories
INSERT INTO budget_categories (name, description, typical_percentage, sort_order) VALUES
('Venue & Catering', 'Wedding venue rental and food costs', 40.0, 1),
('Photography & Videography', 'Professional photography and videography services', 10.0, 2),
('Outfits & Styling', 'Wedding outfits, makeup, and styling', 15.0, 3),
('Jewelry & Accessories', 'Wedding jewelry and accessories', 10.0, 4),
('Decorations & Flowers', 'Wedding decorations and floral arrangements', 8.0, 5),
('Music & Entertainment', 'DJ, band, and entertainment costs', 5.0, 6),
('Invitations & Stationery', 'Wedding invitations and stationery', 3.0, 7),
('Transportation', 'Wedding day transportation', 3.0, 8),
('Beauty & Wellness', 'Beauty treatments and wellness services', 3.0, 9),
('Miscellaneous', 'Other wedding-related expenses', 3.0, 10);

-- Create indexes for better performance
CREATE INDEX idx_wedding_checklists_customer ON wedding_checklists(customer_email);
CREATE INDEX idx_customer_checklist_tasks_checklist ON customer_checklist_tasks(checklist_id);
CREATE INDEX idx_customer_budgets_checklist ON customer_budgets(checklist_id);
CREATE INDEX idx_guest_lists_checklist ON guest_lists(checklist_id);
CREATE INDEX idx_checklist_tasks_category ON checklist_tasks(category_id);
CREATE INDEX idx_checklist_tasks_timeline ON checklist_tasks(timeline_weeks_before);
