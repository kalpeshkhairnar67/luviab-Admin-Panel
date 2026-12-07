-- Standalone seed script for competitions
-- Run manually against the database when desired:

INSERT INTO competitions (name, type, tag, icon, image_url, description, event_date, event_time, venue, fee, status)
VALUES
('Miss Laviab 2025', 'Fashion Show', 'Fashion', 'crown', '/assets/c1.jpg', 'Unleash your poise, style and grace on our premier fashion runway.', '2025-11-15', '6:00 PM', 'Dubai, UAE', 1500.00, 'UPCOMING'),
('Beauty & Talent Show', 'Talent', 'Beauty', 'star', '/assets/c2.jpg', 'Showcase your singing, dance, and creative performing arts on the grand stage.', '2025-12-20', '9:00 AM', 'Abu Dhabi, UAE', 1000.00, 'UPCOMING'),
('Modeling Competition', 'Modeling', 'Modeling', 'user', '/assets/c3.jpg', 'Exclusive runway auditions and editorial photoshoots for aspiring professional models.', '2026-01-10', '5:00 PM', 'Sharjah, UAE', 1200.00, 'UPCOMING'),
('Makeup Artistry Competition', 'Makeup', 'Makeup', 'spark', '/assets/c4.jpg', 'Live makeup challenge featuring bridal, editorial, and special effects artistry.', '2026-01-25', '10:00 AM', 'Dubai, UAE', 1000.00, 'UPCOMING');
