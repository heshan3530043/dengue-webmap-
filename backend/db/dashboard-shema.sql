-- NDCU official government data (manually updated weekly from PDF reports)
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

INSERT INTO ndcu_data (week_number, year, colombo_cases, gampaha_cases, kalutara_cases, island_total, deaths)
VALUES (24, 2026, 7017, 7602, 1984, 40633, 22);

-- Make sure reports table has the fields the dashboard needs
ALTER TABLE reports ADD COLUMN IF NOT EXISTS district VARCHAR(50);
ALTER TABLE reports ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;