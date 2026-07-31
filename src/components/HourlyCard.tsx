import React from 'react';
import { HourlyForecast } from '../types';
import { Weather3DIcon } from './Weather3DIcon';

interface Props {
  forecast: HourlyForecast;
  isActive?: boolean;
}

export const HourlyCard: React.FC<Props> = ({ forecast, isActive = false }) => {
  return (
    <div
      className={`shrink-0 w-20 py-3 px-2 rounded-2xl flex flex-col items-center justify-between transition-all duration-200 border ${
        isActive
          ? 'bg-white/15 border-white/30 shadow-lg shadow-black/20 backdrop-blur-md scale-105'
          : 'bg-white/8 border-white/10 hover:bg-white/12 backdrop-blur-sm'
      }`}
    >
      {/* Time Label */}
      <span className="text-[11px] font-medium text-slate-300/80 tracking-wide">
        {forecast.time}
      </span>

      {/* 3D Weather Icon */}
      <div className="my-1 flex items-center justify-center">
        <Weather3DIcon type={forecast.iconType} size={42} />
      </div>

      {/* Temperature */}
      <span className="text-sm font-bold text-white tracking-tight">
        {forecast.temperature}°C
      </span>
    </div>
  );
};
