CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS reports (
  report_id SERIAL PRIMARY KEY,
  report_type VARCHAR(50) NOT NULL,
  description TEXT,
  image_url TEXT,
  location GEOMETRY(POINT, 4326),
  district VARCHAR(50),
  status VARCHAR(20) DEFAULT 'pending',
  submitted_date TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reports_location
  ON reports USING GIST(location);

CREATE INDEX IF NOT EXISTS idx_reports_status
  ON reports(status);

CREATE INDEX IF NOT EXISTS idx_reports_date
  ON reports(submitted_date DESC);

CREATE TABLE IF NOT EXISTS ndcu_data (
  id SERIAL PRIMARY KEY,
  week_number INTEGER,
  year INTEGER,
  colombo_cases INTEGER,
  gampaha_cases INTEGER,
  kalutara_cases INTEGER,
  island_total INTEGER,
  deaths INTEGER,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO ndcu_data
  (week_number, year, colombo_cases, gampaha_cases, kalutara_cases, island_total, deaths)
SELECT 24, 2026, 7017, 7602, 1984, 40633, 22
WHERE NOT EXISTS (SELECT 1 FROM ndcu_data LIMIT 1);

SELECT 'reports table: ' || COUNT(*)::text FROM reports;
SELECT 'ndcu_data table: ' || COUNT(*)::text FROM ndcu_data;