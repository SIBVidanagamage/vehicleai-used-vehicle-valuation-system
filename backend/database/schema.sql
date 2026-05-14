-- VehicleAI database-ready schema.
-- Current prototype can run without a database by using local JSON fallback
-- files in backend/database/*.json. Production deployment can migrate these
-- repository tables to MySQL or PostgreSQL while keeping API endpoints stable.

CREATE DATABASE IF NOT EXISTS vehicleai;
USE vehicleai;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash VARCHAR(255),
  role ENUM('client','admin') DEFAULT 'client',
  status ENUM('active','disabled') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vehicle_evaluations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  user_name VARCHAR(100),
  brand VARCHAR(100),
  model VARCHAR(100),
  yom INT,
  mileage_km INT,
  fuel_type VARCHAR(50),
  engine_cc INT,
  gear VARCHAR(50),
  vehicle_condition VARCHAR(50),
  predicted_price_lkr DECIMAL(15,2),
  min_price_lkr DECIMAL(15,2),
  max_price_lkr DECIMAL(15,2),
  confidence_score DECIMAL(5,2),
  model_name VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evaluation_id INT NOT NULL,
  report_code VARCHAR(50) UNIQUE,
  notes TEXT,
  status ENUM('completed','draft') DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluation_id) REFERENCES vehicle_evaluations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS damage_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evaluation_id INT NOT NULL,
  damage_status VARCHAR(100),
  damage_type VARCHAR(100),
  damaged_area VARCHAR(150),
  repair_cost_estimate VARCHAR(100),
  vehicle_value_impact VARCHAR(150),
  severity_score DECIMAL(5,2),
  uploaded_images_count INT,
  detected_issues TEXT,
  recommendation TEXT,
  prototype_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluation_id) REFERENCES vehicle_evaluations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS paint_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  evaluation_id INT NOT NULL,
  paint_result VARCHAR(150),
  repaint_probability DECIMAL(5,2),
  paint_uniformity_score DECIMAL(5,2),
  uploaded_images_count INT,
  suspected_panels TEXT,
  recommendation TEXT,
  prototype_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (evaluation_id) REFERENCES vehicle_evaluations(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS model_metrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  model_name VARCHAR(100),
  r2_score DECIMAL(5,3),
  mae DECIMAL(15,2),
  rmse DECIMAL(15,2),
  training_records INT,
  model_version VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dataset_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  brand VARCHAR(100),
  model VARCHAR(100),
  yom INT,
  engine_cc INT,
  gear VARCHAR(50),
  fuel_type VARCHAR(50),
  mileage_km INT,
  vehicle_condition VARCHAR(50),
  price DECIMAL(15,2)
);

INSERT INTO users (full_name, email, phone, password_hash, role)
VALUES
  ('Admin Account', 'admin@vehicleai.com', NULL, 'seed-admin-password-hash', 'admin'),
  ('User Account', 'user@vehicleai.com', '+94 77 123 4567', 'seed-client-password-hash', 'client')
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO model_metrics (model_name, r2_score, mae, rmse, training_records, model_version)
VALUES ('Random Forest Regressor', 0.876, 492425.00, 1489883.00, 9788, 'v1.0');
