'use client';
import { useState, useEffect } from 'react';

interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windspeed: number;
}

interface PredictionResult {
  riskScore: number;
  riskLevel: string;
  riskColor: string;
  factors: { label: string; value: string; impact: string; color: string }[];
  nextMonthWarning: string;
}

function calculateRisk(weather: WeatherData, month: number): PredictionResult {
  // Monsoon season logic based on NDCU + PMC research
  const swMonsoon = month >= 4 && month <= 8; // Apr–Aug
  const neMonsoon = month >= 10 || month <= 1; // Oct–Jan
  const peakRisk = month === 5 || month === 6 || month === 10 || month === 11;

  // Risk factors (weighted scoring)
  let score = 0;

  // Rainfall factor (2-month lag model from PMC research)
  if (weather.rainfall > 200) score += 35;
  else if (weather.rainfall > 100) score += 25;
  else if (weather.rainfall > 50) score += 15;
  else score += 5;

  // Temperature factor (ideal 26–32°C for Aedes)
  if (weather.temperature >= 26 && weather.temperature <= 32) score += 25;
  else if (weather.temperature >= 22) score += 15;
  else score += 5;

  // Humidity factor (>70% ideal for breeding)
  if (weather.humidity >= 80) score += 20;
  else if (weather.humidity >= 70) score += 15;
  else score += 5;

  // Monsoon season bonus
  if (peakRisk) score += 20;
  else if (swMonsoon || neMonsoon) score += 10;

  score = Math.min(score, 100);

  const riskLevel = score >= 80 ? 'Very High' : score >= 60 ? 'High' : score >= 40 ? 'Medium' : 'Low';
  const riskColor = score >= 80 ? '#dc2626' : score >= 60 ? '#ea580c' : score >= 40 ? '#d97706' : '#16a34a';

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const nextMonth = monthNames[(month) % 12];
  const nextScore = Math.min(score + (swMonsoon ? 8 : neMonsoon ? 5 : -5), 100);
  const nextLevel = nextScore >= 80 ? 'Very High' : nextScore >= 60 ? 'High' : nextScore >= 40 ? 'Medium' : 'Low';

  return {
    riskScore: score,
    riskLevel,
    riskColor,
    factors: [
      {
        label: 'Rainfall (Colombo)',
        value: `${weather.rainfall.toFixed(1)} mm`,
        impact: weather.rainfall > 100 ? 'High breeding risk' : 'Moderate risk',
        color: weather.rainfall > 100 ? '#dc2626' : '#d97706'
      },
      {
        label: 'Temperature',
        value: `${weather.temperature.toFixed(1)}°C`,
        impact: weather.temperature >= 26 ? 'Ideal for Aedes' : 'Below ideal range',
        color: weather.temperature >= 26 ? '#ea580c' : '#16a34a'
      },
      {
        label: 'Humidity',
        value: `${weather.humidity.toFixed(0)}%`,
        impact: weather.humidity >= 70 ? 'Favourable breeding' : 'Low breeding risk',
        color: weather.humidity >= 70 ? '#dc2626' : '#16a34a'
      },
      {
        label: 'Monsoon Season',
        value: swMonsoon ? 'SW Monsoon' : neMonsoon ? 'NE Monsoon' : 'Inter-monsoon',
        impact: swMonsoon || neMonsoon ? 'Peak season active' : 'Lower risk period',
        color: swMonsoon || neMonsoon ? '#dc2626' : '#16a34a'
      },
    ],
    nextMonthWarning: `${nextMonth} forecast: ${nextLevel} risk (${nextScore}%)`
  };
}

export default function LivePrediction() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        // Open-Meteo API — completely free, no API key needed
        // Colombo coordinates: 6.9271° N, 79.8612° E
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=6.9271&longitude=79.8612&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=Asia/Colombo'
        );
        const data = await res.json();
        const w: WeatherData = {
          temperature: data.current.temperature_2m,
          humidity: data.current.relative_humidity_2m,
          rainfall: data.current.precipitation * 30, // daily to monthly estimate
          windspeed: data.current.wind_speed_10m,
        };
        setWeather(w);
        const currentMonth = new Date().getMonth(); // 0-indexed
        setPrediction(calculateRisk(w, currentMonth));
        setLastUpdated(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
      } catch (err) {
        // Fallback to seasonal estimate if weather API fails
        const month = new Date().getMonth();
        const fallback: WeatherData = { temperature: 29, humidity: 85, rainfall: 180, windspeed: 15 };
        setWeather(fallback);
        setPrediction(calculateRisk(fallback, month));
        setLastUpdated('Seasonal estimate');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    // Refresh every 30 minutes
    const interval = setInterval(fetchWeather, 30 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '3rem', color: 'rgba(255,255,255,0.3)' }}>
      <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⏳</div>
      <div style={{ fontSize: '0.85rem' }}>Fetching live weather data from Colombo...</div>
    </div>
  );

  if (!prediction || !weather) return null;

  return (
    <div>
      {/* Live risk score */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', marginBottom: '1.5rem' }}>

        {/* Score circle */}
        <div style={{
          background: 'rgba(255,255,255,0.02)', border: `1px solid ${prediction.riskColor}30`,
          borderRadius: '16px', padding: '2rem', textAlign: 'center',
          backdropFilter: 'blur(20px)', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center'
        }}>
          {/* SVG circle progress */}
          <div style={{ position: 'relative', width: 130, height: 130, marginBottom: '1rem' }}>
            <svg width="130" height="130" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="65" cy="65" r="55" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
              <circle
                cx="65" cy="65" r="55" fill="none"
                stroke={prediction.riskColor}
                strokeWidth="10"
                strokeDasharray={`${2 * Math.PI * 55}`}
                strokeDashoffset={`${2 * Math.PI * 55 * (1 - prediction.riskScore / 100)}`}
                strokeLinecap="round"
                style={{ filter: `drop-shadow(0 0 8px ${prediction.riskColor})`, transition: 'stroke-dashoffset 1s ease' }}
              />
            </svg>
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: prediction.riskColor, lineHeight: 1 }}>
                {prediction.riskScore}
              </div>
              <div style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>RISK SCORE</div>
            </div>
          </div>

          <div style={{
            fontSize: '1.1rem', fontWeight: 800, color: prediction.riskColor,
            textShadow: `0 0 20px ${prediction.riskColor}60`, marginBottom: '4px'
          }}>{prediction.riskLevel} Risk</div>
          <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)' }}>
            🔄 Updated {lastUpdated}
          </div>
          <div style={{ marginTop: '0.75rem', fontSize: '0.68rem', color: 'rgba(255,255,255,0.3)', textAlign: 'center' }}>
            {prediction.nextMonthWarning}
          </div>
        </div>

        {/* Weather factors */}
        <div style={{
          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '16px', padding: '1.5rem', backdropFilter: 'blur(20px)'
        }}>
          <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '1rem' }}>
            Live Factors — Colombo · Open-Meteo API
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {prediction.factors.map((f, i) => (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.75rem 1rem',
                background: 'rgba(255,255,255,0.02)',
                border: `1px solid ${f.color}20`,
                borderLeft: `3px solid ${f.color}`,
                borderRadius: '10px'
              }}>
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.6)', marginBottom: '2px' }}>{f.label}</div>
                  <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)' }}>{f.impact}</div>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: f.color }}>{f.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* What this means */}
      <div style={{
        background: `linear-gradient(135deg, ${prediction.riskColor}10, ${prediction.riskColor}05)`,
        border: `1px solid ${prediction.riskColor}25`,
        borderRadius: '14px', padding: '1.2rem 1.5rem',
        display: 'flex', gap: '1rem', alignItems: 'flex-start'
      }}>
        <div style={{ fontSize: '1.3rem', flexShrink: 0 }}>
          {prediction.riskScore >= 80 ? '🚨' : prediction.riskScore >= 60 ? '⚠️' : prediction.riskScore >= 40 ? '🟡' : '✅'}
        </div>
        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'white', marginBottom: '4px' }}>
            What this means for Western Province right now
          </div>
          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>
            {prediction.riskScore >= 80
              ? 'CRITICAL: Current weather conditions are highly favourable for Aedes aegypti breeding. Combined with SW monsoon season, this is the highest-risk period. Eliminate all standing water immediately and report any breeding sites.'
              : prediction.riskScore >= 60
              ? 'HIGH ALERT: Weather conditions support active mosquito breeding. Check your surroundings for stagnant water weekly. Report any breeding sites you find.'
              : prediction.riskScore >= 40
              ? 'MODERATE: Some risk factors present. Stay vigilant and take preventive measures around your home.'
              : 'LOWER RISK: Current conditions are less favourable for dengue transmission. Continue basic prevention measures.'}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '0.75rem', fontSize: '0.62rem', color: 'rgba(255,255,255,0.15)', textAlign: 'center' }}>
        Weather: Open-Meteo API (Colombo 6.9°N 79.8°E) · Risk model: NDCU seasonal data + PMC rainfall-lag research · Updates every 30 minutes
      </div>
    </div>
  );
}