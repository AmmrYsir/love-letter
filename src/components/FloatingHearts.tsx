import React, { useEffect, useState } from 'react';

interface Heart {
  id: number;
  x: number; // horizontal position percentage (0 - 100)
  size: number; // heart size in pixels (12 - 32)
  duration: number; // animation duration in seconds
  delay: number; // animation delay in seconds
  opacity: number; // opacity of the heart
}

export const FloatingHearts: React.FC = () => {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    // Generate initial set of hearts starting at different heights (negative delays)
    const initialHearts: Heart[] = Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 18 + 12,
      duration: Math.random() * 6 + 5,
      delay: Math.random() * -12, // Negative delay makes them start mid-air
      opacity: Math.random() * 0.4 + 0.15,
    }));
    setHearts(initialHearts);

    // Regularly spawn new hearts from the bottom
    const interval = setInterval(() => {
      setHearts((prev) => {
        const newHeart: Heart = {
          id: Date.now() + Math.random(),
          x: Math.random() * 100,
          size: Math.random() * 18 + 12,
          duration: Math.random() * 7 + 6,
          delay: 0,
          opacity: Math.random() * 0.4 + 0.15,
        };
        // Limit active hearts to prevent performance degradation
        return [...prev.slice(-35), newHeart];
      });
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="floating-hearts-container" aria-hidden="true">
      {hearts.map((heart) => (
        <svg
          key={heart.id}
          className="floating-heart"
          viewBox="0 0 24 24"
          style={{
            left: `${heart.x}%`,
            width: `${heart.size}px`,
            height: `${heart.size}px`,
            animationDuration: `${heart.duration}s`,
            animationDelay: `${heart.delay}s`,
            opacity: heart.opacity,
          }}
        >
          <path
            fill="currentColor"
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          />
        </svg>
      ))}
    </div>
  );
};
