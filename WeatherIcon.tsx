import React from 'react';
import { WeatherType } from '../game/types';

interface WeatherIconProps {
  weather: WeatherType;
  size?: number;
  className?: string;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  weather,
  size = 28,
  className = '',
}) => {
  if (weather === 'SUNNY') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <circle cx="18" cy="18" r="7.5" fill="#FFD166" stroke="#D97706" strokeWidth="2" />
        <g stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round">
          <line x1="18" y1="3" x2="18" y2="7" />
          <line x1="18" y1="29" x2="18" y2="33" />
          <line x1="3" y1="18" x2="7" y2="18" />
          <line x1="29" y1="18" x2="33" y2="18" />
          <line x1="7.4" y1="7.4" x2="10.2" y2="10.2" />
          <line x1="25.8" y1="25.8" x2="28.6" y2="28.6" />
          <line x1="28.6" y1="7.4" x2="25.8" y2="10.2" />
          <line x1="10.2" y1="25.8" x2="7.4" y2="28.6" />
        </g>
      </svg>
    );
  }

  if (weather === 'RAIN') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M10.5 22H26.5C29 22 31 20 31 17.5C31 15.1 29.2 13.2 26.8 13C25.8 9.5 22.6 7 18.8 7C14.3 7 10.6 10.6 10.5 15.1C7.9 15.5 6 17.7 6 20.3C6 21.2 8 22 10.5 22Z"
          fill="#CFE4F2"
          stroke="#2E6F95"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <g stroke="#2B8CBE" strokeWidth="2.2" strokeLinecap="round">
          <line x1="12" y1="25.5" x2="10" y2="30.5" />
          <line x1="18.5" y1="25.5" x2="16.5" y2="30.5" />
          <line x1="25" y1="25.5" x2="23" y2="30.5" />
        </g>
      </svg>
    );
  }

  if (weather === 'WIND') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M4 13H24.5C27 13 28.8 11.4 28.8 9.3C28.8 7.3 27.1 5.8 25.1 5.8C23.5 5.8 22.1 6.8 21.6 8.2"
          stroke="#2A9D8F"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M4 19H28.5C30.8 19 32.5 20.6 32.5 22.7C32.5 24.8 30.8 26.4 28.7 26.4C27 26.4 25.6 25.3 25.2 23.8"
          stroke="#264653"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M6 25H17.5C19.2 25 20.5 26.2 20.5 27.8C20.5 29.3 19.2 30.5 17.6 30.5"
          stroke="#52B788"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // FOG
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M9 17.5H27C29 17.5 30.5 16 30.5 14C30.5 12.1 29 10.6 27.1 10.5C26.2 7.8 23.6 6 20.5 6C16.7 6 13.7 8.9 13.5 12.6C11.1 12.8 9 14.8 9 17.5Z"
        fill="#E2ECEF"
        stroke="#6B7D8D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <g stroke="#6B7D8D" strokeWidth="2.2" strokeLinecap="round">
        <line x1="6" y1="22" x2="30" y2="22" />
        <line x1="9" y1="26.5" x2="27" y2="26.5" />
        <line x1="12" y1="31" x2="24" y2="31" />
      </g>
    </svg>
  );
};
