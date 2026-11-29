import React from 'react';
import { WeatherType } from '../game/types';

interface WeatherParticlesProps {
  actualWeather: WeatherType;
  paused?: boolean;
  isFestivalEnding?: boolean;
  className?: string;
}

const RAIN_DROPS = [
  'left-[2%] h-5 [animation-duration:0.85s] [animation-delay:-0.1s]',
  'left-[5%] h-4 [animation-duration:1.05s] [animation-delay:-0.6s]',
  'left-[8%] h-6 [animation-duration:0.78s] [animation-delay:-0.3s]',
  'left-[11%] h-4 [animation-duration:0.95s] [animation-delay:-0.8s]',
  'left-[14%] h-5 [animation-duration:0.88s] [animation-delay:-0.2s]',
  'left-[17%] h-6 [animation-duration:1.12s] [animation-delay:-0.5s]',
  'left-[20%] h-4 [animation-duration:0.82s] [animation-delay:-0.9s]',
  'left-[23%] h-5 [animation-duration:0.98s] [animation-delay:-0.4s]',
  'left-[26%] h-6 [animation-duration:0.76s] [animation-delay:-0.7s]',
  'left-[29%] h-4 [animation-duration:1.08s] [animation-delay:-0.15s]',
  'left-[32%] h-5 [animation-duration:0.9s] [animation-delay:-0.55s]',
  'left-[35%] h-5 [animation-duration:0.84s] [animation-delay:-0.35s]',
  'left-[38%] h-6 [animation-duration:1.02s] [animation-delay:-0.85s]',
  'left-[41%] h-4 [animation-duration:0.79s] [animation-delay:-0.25s]',
  'left-[44%] h-5 [animation-duration:0.94s] [animation-delay:-0.65s]',
  'left-[47%] h-6 [animation-duration:0.87s] [animation-delay:-0.05s]',
  'left-[50%] h-4 [animation-duration:1.1s] [animation-delay:-0.45s]',
  'left-[53%] h-5 [animation-duration:0.81s] [animation-delay:-0.75s]',
  'left-[56%] h-6 [animation-duration:0.96s] [animation-delay:-0.2s]',
  'left-[59%] h-4 [animation-duration:0.89s] [animation-delay:-0.5s]',
  'left-[62%] h-5 [animation-duration:1.04s] [animation-delay:-0.95s]',
  'left-[65%] h-6 [animation-duration:0.77s] [animation-delay:-0.3s]',
  'left-[68%] h-4 [animation-duration:0.92s] [animation-delay:-0.6s]',
  'left-[71%] h-5 [animation-duration:1.07s] [animation-delay:-0.1s]',
  'left-[74%] h-6 [animation-duration:0.83s] [animation-delay:-0.4s]',
  'left-[77%] h-4 [animation-duration:0.99s] [animation-delay:-0.8s]',
  'left-[80%] h-5 [animation-duration:0.86s] [animation-delay:-0.25s]',
  'left-[83%] h-6 [animation-duration:1.14s] [animation-delay:-0.7s]',
  'left-[86%] h-4 [animation-duration:0.8s] [animation-delay:-0.35s]',
  'left-[89%] h-5 [animation-duration:0.95s] [animation-delay:-0.55s]',
  'left-[92%] h-6 [animation-duration:0.91s] [animation-delay:-0.15s]',
  'left-[95%] h-4 [animation-duration:1.03s] [animation-delay:-0.65s]',
  'left-[98%] h-5 [animation-duration:0.85s] [animation-delay:-0.45s]',
  'left-[7%] h-4 [animation-duration:0.93s] [animation-delay:-0.52s]',
  'left-[19%] h-5 [animation-duration:0.81s] [animation-delay:-0.18s]',
  'left-[34%] h-4 [animation-duration:1.06s] [animation-delay:-0.72s]',
  'left-[49%] h-5 [animation-duration:0.86s] [animation-delay:-0.38s]',
  'left-[64%] h-4 [animation-duration:0.97s] [animation-delay:-0.88s]',
  'left-[79%] h-5 [animation-duration:0.79s] [animation-delay:-0.12s]',
  'left-[91%] h-4 [animation-duration:1.01s] [animation-delay:-0.62s]',
];

const RAIN_SPLASHES = [
  'left-[15%] top-[62%] [animation-duration:1.2s] [animation-delay:-0.2s]',
  'left-[28%] top-[74%] [animation-duration:1.4s] [animation-delay:-0.7s]',
  'left-[39%] top-[58%] [animation-duration:1.1s] [animation-delay:-0.4s]',
  'left-[46%] top-[81%] [animation-duration:1.35s] [animation-delay:-0.9s]',
  'left-[55%] top-[68%] [animation-duration:1.25s] [animation-delay:-0.1s]',
  'left-[67%] top-[76%] [animation-duration:1.45s] [animation-delay:-0.55s]',
  'left-[74%] top-[61%] [animation-duration:1.15s] [animation-delay:-0.85s]',
  'left-[83%] top-[72%] [animation-duration:1.3s] [animation-delay:-0.3s]',
  'left-[22%] top-[84%] [animation-duration:1.5s] [animation-delay:-0.65s]',
  'left-[61%] top-[88%] [animation-duration:1.2s] [animation-delay:-0.45s]',
];

const FOG_BANKS = [
  'top-[16%] w-[48vw] h-28 bg-[#F2F8FA]/45 [animation-duration:26s] [animation-delay:-4s]',
  'top-[28%] w-[56vw] h-36 bg-[#E6F2F6]/40 [animation-duration:34s] [animation-delay:-16s]',
  'top-[42%] w-[52vw] h-32 bg-[#F4FAFC]/42 [animation-duration:29s] [animation-delay:-9s]',
  'top-[54%] w-[60vw] h-40 bg-[#EBF5F8]/38 [animation-duration:38s] [animation-delay:-22s]',
  'top-[68%] w-[46vw] h-32 bg-[#F2F8FA]/40 [animation-duration:31s] [animation-delay:-13s]',
  'top-[78%] w-[54vw] h-36 bg-[#E3EFF4]/35 [animation-duration:27s] [animation-delay:-6s]',
];

const WIND_STREAKS = [
  'top-[14%] w-24 [animation-duration:2.2s] [animation-delay:-0.3s]',
  'top-[24%] w-32 [animation-duration:2.7s] [animation-delay:-1.4s]',
  'top-[34%] w-20 [animation-duration:1.9s] [animation-delay:-0.8s]',
  'top-[44%] w-36 [animation-duration:2.5s] [animation-delay:-1.9s]',
  'top-[54%] w-28 [animation-duration:2.1s] [animation-delay:-0.5s]',
  'top-[64%] w-32 [animation-duration:2.8s] [animation-delay:-1.2s]',
  'top-[74%] w-24 [animation-duration:2.0s] [animation-delay:-1.6s]',
  'top-[84%] w-28 [animation-duration:2.4s] [animation-delay:-0.9s]',
  'top-[19%] w-20 [animation-duration:2.3s] [animation-delay:-1.1s]',
  'top-[49%] w-24 [animation-duration:1.85s] [animation-delay:-0.2s]',
  'top-[69%] w-36 [animation-duration:2.6s] [animation-delay:-2.1s]',
  'top-[39%] w-28 [animation-duration:2.15s] [animation-delay:-1.5s]',
];

const WIND_LEAVES = [
  'top-[18%] bg-[#82C382] [animation-duration:4.1s] [animation-delay:-0.4s]',
  'top-[27%] bg-[#F4B482] [animation-duration:4.8s] [animation-delay:-2.1s]',
  'top-[35%] bg-[#82C382] [animation-duration:3.7s] [animation-delay:-1.3s]',
  'top-[43%] bg-[#F4B482] [animation-duration:4.5s] [animation-delay:-3.2s]',
  'top-[52%] bg-[#82C382] [animation-duration:3.9s] [animation-delay:-0.9s]',
  'top-[61%] bg-[#F4B482] [animation-duration:5.0s] [animation-delay:-2.6s]',
  'top-[69%] bg-[#82C382] [animation-duration:4.2s] [animation-delay:-1.7s]',
  'top-[77%] bg-[#F4B482] [animation-duration:3.6s] [animation-delay:-0.2s]',
  'top-[23%] bg-[#F4B482] [animation-duration:4.4s] [animation-delay:-2.8s]',
  'top-[47%] bg-[#82C382] [animation-duration:4.0s] [animation-delay:-1.9s]',
  'top-[65%] bg-[#F4B482] [animation-duration:4.7s] [animation-delay:-3.5s]',
  'top-[82%] bg-[#82C382] [animation-duration:3.8s] [animation-delay:-1.1s]',
];

const SUN_MOTES = [
  'left-[12%] top-[22%] w-1.5 h-1.5 [animation-duration:4.2s] [animation-delay:-0.5s]',
  'left-[24%] top-[38%] w-2 h-2 [animation-duration:5.1s] [animation-delay:-1.8s]',
  'left-[36%] top-[28%] w-1.5 h-1.5 [animation-duration:4.6s] [animation-delay:-2.4s]',
  'left-[48%] top-[46%] w-2 h-2 [animation-duration:5.5s] [animation-delay:-0.9s]',
  'left-[61%] top-[32%] w-1.5 h-1.5 [animation-duration:4.4s] [animation-delay:-3.1s]',
  'left-[73%] top-[24%] w-2 h-2 [animation-duration:5.3s] [animation-delay:-1.2s]',
  'left-[84%] top-[42%] w-1.5 h-1.5 [animation-duration:4.8s] [animation-delay:-2.7s]',
  'left-[18%] top-[64%] w-1.5 h-1.5 [animation-duration:5.0s] [animation-delay:-1.5s]',
  'left-[42%] top-[68%] w-2 h-2 [animation-duration:4.3s] [animation-delay:-2.9s]',
  'left-[66%] top-[62%] w-1.5 h-1.5 [animation-duration:5.4s] [animation-delay:-0.3s]',
  'left-[79%] top-[74%] w-2 h-2 [animation-duration:4.7s] [animation-delay:-2.0s]',
  'left-[54%] top-[19%] w-1.5 h-1.5 [animation-duration:4.9s] [animation-delay:-3.6s]',
];

export const WeatherParticles: React.FC<WeatherParticlesProps> = ({
  actualWeather,
  paused = false,
  isFestivalEnding = false,
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${
        paused ? 'weather-paused' : ''
      } ${className}`}
    >
      {/* RAIN PARTICLES & SPLASHES */}
      {actualWeather === 'RAIN' && (
        <>
          <div className="absolute inset-0 bg-[#486C8A]/12" />
          {RAIN_DROPS.map((cls, idx) => (
            <span
              key={`rain-${idx}`}
              className={`weather-rain-drop absolute -top-8 w-[1.5px] rounded-full bg-gradient-to-b from-[#DCF0FF]/10 via-[#DCF0FF]/75 to-[#FFFFFF]/85 ${cls}`}
            />
          ))}
          {RAIN_SPLASHES.map((cls, idx) => (
            <span
              key={`splash-${idx}`}
              className={`weather-rain-splash absolute w-3 h-1 rounded-full border border-[#FFFFFF]/40 ${cls}`}
            />
          ))}
        </>
      )}

      {/* FOG MIST BANKS */}
      {actualWeather === 'FOG' && (
        <>
          <div
            className={`absolute inset-0 ${
              isFestivalEnding ? 'bg-[#162440]/10' : 'bg-[#E1EDF2]/26'
            }`}
          />
          {FOG_BANKS.map((cls, idx) => (
            <div
              key={`fog-${idx}`}
              className={`weather-fog-bank absolute left-0 rounded-full blur-2xl ${
                isFestivalEnding ? 'opacity-35' : ''
              } ${cls}`}
            />
          ))}
        </>
      )}

      {/* WIND STREAKS & FLUTTERING LEAVES */}
      {actualWeather === 'WIND' && (
        <>
          {WIND_STREAKS.map((cls, idx) => (
            <span
              key={`wind-${idx}`}
              className={`weather-wind-streak absolute left-0 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#FFFFFF]/70 to-transparent ${cls}`}
            />
          ))}
          {WIND_LEAVES.map((cls, idx) => (
            <span
              key={`leaf-${idx}`}
              className={`weather-leaf absolute left-0 w-2.5 h-1.5 rounded-full opacity-85 ${cls}`}
            />
          ))}
        </>
      )}

      {/* SUNNY WARM MOTES OR NIGHT FESTIVAL GLOW MOTES */}
      {(actualWeather === 'SUNNY' || isFestivalEnding) && (
        <>
          {!isFestivalEnding && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#FFEEAD]/14 via-transparent to-transparent" />
          )}
          {SUN_MOTES.map((cls, idx) => (
            <span
              key={`mote-${idx}`}
              className={`weather-sun-mote absolute rounded-full ${
                isFestivalEnding ? 'bg-[#FFD97D]/65' : 'bg-[#FFF4C4]/70'
              } ${cls}`}
            />
          ))}
        </>
      )}
    </div>
  );
};
