SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS stepandrepeat
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE stepandrepeat;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS addresses;
DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS swiper;
DROP TABLE IF EXISTS questions;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(100) NOT NULL,
  lastName VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL DEFAULT '',
  memberSince TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  newsletter BOOLEAN NOT NULL DEFAULT FALSE,
  passwordHash VARCHAR(255) NOT NULL
);

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  categoryId INT UNSIGNED NULL,
  brand ENUM('Nike', 'Adidas', 'New Balance') NOT NULL,
  size ENUM('8', '9', '10', '11') NOT NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  color ENUM('Black', 'White', 'Red', 'Blue') NOT NULL,
  image VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category
    FOREIGN KEY (categoryId) REFERENCES categories (id) ON DELETE SET NULL
);

CREATE TABLE reviews (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  userId INT UNSIGNED NOT NULL,
  productId INT UNSIGNED NULL,
  title VARCHAR(100) NOT NULL,
  text VARCHAR(500) NOT NULL DEFAULT '',
  recommended BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reviews_product
    FOREIGN KEY (productId) REFERENCES products (id) ON DELETE CASCADE,
  CONSTRAINT fk_reviews_user
    FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
  INDEX idx_reviews_product (productId)
);

CREATE TABLE addresses (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  userId INT UNSIGNED NOT NULL,
  label ENUM('Home', 'Office', 'Other') NOT NULL,
  street VARCHAR(100) NOT NULL,
  details VARCHAR(100) NOT NULL DEFAULT '',
  city VARCHAR(100) NOT NULL,
  postalCode CHAR(6) NOT NULL,
  country VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  isDefault BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_addresses_user
    FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
  INDEX idx_addresses_user (userId)
);

CREATE TABLE orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  userId INT UNSIGNED NOT NULL,
  number VARCHAR(100) NOT NULL UNIQUE,
  date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('Order placed', 'Shipped', 'In transit', 'Delivered') NOT NULL DEFAULT 'Order placed',
  deliveryTitle VARCHAR(100) NOT NULL,
  deliveryPrice DECIMAL(10, 2) NOT NULL CHECK (deliveryPrice >= 0),
  payment VARCHAR(100) NOT NULL,
  address VARCHAR(600) NOT NULL,
  contactName VARCHAR(205) NULL,
  contactEmail VARCHAR(100) NULL,
  contactPhone VARCHAR(30) NULL,
  CONSTRAINT fk_orders_user
    FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE,
  INDEX idx_orders_user (userId)
);

CREATE TABLE order_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  orderId INT UNSIGNED NOT NULL,
  productId INT UNSIGNED NULL,
  name VARCHAR(100) NOT NULL,
  variant VARCHAR(100) NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  quantity INT UNSIGNED NOT NULL CHECK (quantity > 0),
  image VARCHAR(500) NULL,
  CONSTRAINT fk_order_items_order
    FOREIGN KEY (orderId) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product
    FOREIGN KEY (productId) REFERENCES products (id) ON DELETE SET NULL,
  INDEX idx_order_items_order (orderId)
);

CREATE TABLE swiper (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(100) NULL,
  image VARCHAR(500) NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE questions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  question VARCHAR(255) NOT NULL,
  answer VARCHAR(1000) NOT NULL
);

INSERT INTO categories (id, name) VALUES
  (1, 'Running'),
  (2, 'Lifestyle'),
  (3, 'New Arrivals');

INSERT INTO products (id, title, categoryId, brand, size, price, color, image) VALUES
  (1, 'Nike 03 Air Force', 2, 'Nike', '8', 120, 'Black', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Nike+03+Air+Force'),
  (2, 'Adidas Ultraboost', 1, 'Adidas', '9', 140, 'White', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Adidas+Ultraboost'),
  (3, 'New Balance 574', 2, 'New Balance', '10', 90, 'Red', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=New+Balance+574'),
  (4, 'Nike Pegasus', 1, 'Nike', '11', 160, 'Blue', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Nike+Pegasus'),
  (5, 'Adidas Stan Smith', 2, 'Adidas', '8', 95, 'White', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Adidas+Stan+Smith'),
  (6, 'Nike ZoomX', 3, 'Nike', '9', 180, 'Black', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Nike+ZoomX'),
  (7, 'New Balance Fresh Foam', 1, 'New Balance', '10', 130, 'Blue', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=New+Balance+Fresh+Foam'),
  (8, 'Adidas Forum', 3, 'Adidas', '11', 110, 'Red', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Adidas+Forum'),
  (9, 'Nike Blazer Mid', 2, 'Nike', '8', 105, 'Black', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Nike+Blazer+Mid'),
  (10, 'Adidas Samba OG', 2, 'Adidas', '9', 100, 'Black', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Adidas+Samba+OG'),
  (11, 'New Balance 550', 3, 'New Balance', '10', 115, 'White', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=New+Balance+550'),
  (12, 'Nike Air Max 90', 2, 'Nike', '11', 130, 'Red', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Nike+Air+Max+90'),
  (13, 'Adidas Adizero Boston', 1, 'Adidas', '8', 150, 'Blue', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Adidas+Adizero+Boston'),
  (14, 'Adidas Adizero Boston', 1, 'Adidas', '8', 150, 'Blue', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Adidas+Adizero+Boston');

INSERT INTO swiper (id, name, color, image, price) VALUES
  (101, 'Nike Air Force 1 ''07', 'White', 'https://placehold.co/600x400/f4f4f5/18181b/png?text=Nike+Air+Force+1', 119.99),
  (102, 'Nike Dunk Low Retro', 'Grey', 'https://placehold.co/600x400/e4e4e7/18181b/png?text=Nike+Dunk+Low', 109.99),
  (103, 'Air Jordan 1 Mid', 'Red', 'https://placehold.co/600x400/fee2e2/991b1b/png?text=Air+Jordan+1+Mid', 139.99),
  (104, 'Nike Air Max 90', 'Blue', 'https://placehold.co/600x400/dbeafe/1e40af/png?text=Nike+Air+Max+90', 129.5),
  (105, 'Adidas Samba OG', 'Green', 'https://placehold.co/600x400/dcfce7/166534/png?text=Adidas+Samba+OG', 99.99),
  (106, 'New Balance 550', 'Yellow', 'https://placehold.co/600x400/fef3c7/92400e/png?text=New+Balance+550', 114.99);

INSERT INTO questions (id, question, answer) VALUES
  (1, 'How do I choose the right size?', 'Compare your foot measurements with any sizing guidance provided for the product. If you are unsure about the fit, contact our team before placing your order.'),
  (2, 'Where can I find a specific product?', 'Browse the Shop and Collection pages to explore sneakers. For questions about a particular model or size, contact our team to confirm availability.'),
  (3, 'What payment methods do you accept?', 'Review the payment options shown at checkout before placing your order. Contact our team if you need clarification about an available method.'),
  (4, 'How long does shipping take?', 'Review the available delivery information before completing your order. For questions about delivery estimates or an existing order, contact our team with your order details.'),
  (5, 'Can I return or exchange an order?', 'Contact our team with your order details to confirm the applicable return or exchange conditions and next steps before sending an item back.'),
  (6, 'How can I contact the Step & Repeat team?', 'Reach us by email at contact@stepandrepeat.com or call +40 766 542 882. You can also use the contact form below and we will get back to you as soon as possible.');

INSERT INTO users (id, firstName, lastName, email, phone, memberSince, newsletter, passwordHash) VALUES
  (1, 'Alex', 'Morgan', 'alex.morgan@example.com', '+40 712 345 678', '2026-03-02 10:00:00', FALSE, '$2b$10$Oyh6GNDzb0PokxsrEeE9AetszdyqhfXycGnPLb/EDlJx3CYXpxcaG'),
  (2, 'Bianca', 'Pop', 'bianca.pop@example.com', '+40 723 456 789', '2026-05-14 10:00:00', TRUE, '$2b$10$Oyh6GNDzb0PokxsrEeE9AetszdyqhfXycGnPLb/EDlJx3CYXpxcaG');

INSERT INTO addresses (id, userId, label, street, details, city, postalCode, country, phone, isDefault) VALUES
  (1, 1, 'Home', 'Strada Polonă 24', 'apartment 8, floor 2', 'Bucharest', '010493', 'Romania', '+40 712 345 678', TRUE),
  (2, 1, 'Office', 'Bulevardul Dacia 99', 'floor 1', 'Bucharest', '020055', 'Romania', '+40 712 345 678', FALSE),
  (3, 2, 'Home', 'Strada Memorandumului 12', '', 'Cluj-Napoca', '400114', 'Romania', '+40 723 456 789', TRUE);

INSERT INTO orders (id, userId, number, date, status, deliveryTitle, deliveryPrice, payment, address) VALUES
  (1, 1, 'SR-2026-0317', '2026-03-17 12:00:00', 'Delivered', 'Express delivery', 35, 'Card ending in 4242', 'Strada Polonă 24, apartment 8, floor 2, Bucharest, 010493, Romania'),
  (2, 1, 'SR-2026-0412', '2026-06-18 12:00:00', 'Delivered', 'Standard delivery', 20, 'Cash on delivery', 'Bulevardul Dacia 99, floor 1, Bucharest, 020055, Romania'),
  (3, 1, 'SR-2026-0826', '2026-09-12 12:00:00', 'Delivered', 'Standard delivery', 20, 'Card ending in 4242', 'Strada Polonă 24, apartment 8, floor 2, Bucharest, 010493, Romania'),
  (4, 1, 'SR-2026-1048', '2026-10-20 12:00:00', 'In transit', 'Standard delivery', 20, 'Card ending in 4242', 'Strada Polonă 24, apartment 8, floor 2, Bucharest, 010493, Romania');

INSERT INTO order_items (orderId, productId, name, variant, price, quantity, image) VALUES
  (1, NULL, 'Nike Air Force 1 ’07', 'White / White · EU 42', 599, 2, '/images/order-air-force.png'),
  (2, NULL, 'New Balance 530', 'White / Silver · EU 39', 649, 1, '/images/order-new-balance.png'),
  (3, NULL, 'Nike Air Force 1 ’07', 'White / White · EU 42', 599, 1, '/images/order-air-force.png'),
  (4, NULL, 'Nike Air Force 1 ’07', 'White / White · EU 42', 599, 1, '/images/order-air-force.png'),
  (4, NULL, 'New Balance 530', 'White / Silver · EU 39', 649, 1, '/images/order-new-balance.png');

INSERT INTO reviews (userId, productId, title, text, recommended) VALUES
  (1, 1, 'Very comfortable shoes', 'Wore them all day without any pain.', TRUE),
  (1, 2, 'Great for running', 'Light and bouncy.', FALSE),
  (2, 1, 'Runs a bit small', 'Go half a size up.', FALSE),
  (2, 4, 'My favourite pair', 'Perfect for long runs.', TRUE);
