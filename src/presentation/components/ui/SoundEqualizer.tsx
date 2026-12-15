import React from 'react';

export interface SoundEqualizerProps {
  isPlaying: boolean;
  className?: string;
}

/**
 * GPU-composited 4-bar audio equalizer using pure CSS transform (scaleY) and opacity.
 */
export const SoundEqualizer: React.FC<SoundEqualizerProps> = ({
  isPlaying,
  className = '',
}) => {
  const delays = ['0ms', '140ms', '280ms', '90ms'];
  const heights = ['h-3', 'h-4', 'h-3.5', 'h-2.5'];

  return (
    <span
      data-testid="sound-equalizer"
      aria-hidden="true"
      className={`inline-flex items-end gap-0.5 h-4 px-1 ${
        isPlaying ? 'opacity-100' : 'opacity-40'
      } transition-opacity duration-150 ${className}`.trim()}
    >
      {delays.map((delay, idx) => (
        <span
          key={idx}
          style={isPlaying ? { animationDelay: delay } : { transform: 'scaleY(0.35)' }}
          className={`w-1 rounded-full bg-primary ${heights[idx]} ${
            isPlaying ? 'eq-bar-animate' : 'transition-transform duration-150'
          }`}
        />
      ))}
    </span>
  );
};
