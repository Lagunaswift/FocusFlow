
"use client";

import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import type { RewardPayload } from './weekly-planner-state-provider';

interface CoinRewardPopupProps {
  payload: RewardPayload | null;
}

const COIN_SPRITE_SRC = '/sprites/coins/coinspinf7.png';
const FRAME_WIDTH = 34; // Each frame is 34px wide
const FRAME_HEIGHT = 34; // Each frame is 34px high
const NUM_FRAMES = 7;
const ANIMATION_DURATION_MS = 500; // 0.5s for the whole spin
const SCALE_FACTOR = 3; // Increase this to make the coin larger

export default function CoinRewardPopup({ payload }: CoinRewardPopupProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [amount, setAmount] = useState(0);
  const [currentFrame, setCurrentFrame] = useState(0);

  const animationRef = useRef<number>();
  const lastFrameTimeRef = useRef<number>(0);
  const frameRate = ANIMATION_DURATION_MS / NUM_FRAMES; // Time per frame

  useEffect(() => {
    if (payload?.key) {
      setAmount(payload.amount);
      setIsVisible(true);

      // Reset animation to first frame when showing
      setCurrentFrame(0); 
      lastFrameTimeRef.current = performance.now(); // Reset last frame time

      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 2500); // Popup visible for 2.5 seconds

      return () => clearTimeout(timer);
    }
  }, [payload?.key, payload]);
  
  // Animation loop for the coin sprite
  useEffect(() => {
    if (!isVisible) {
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
            animationRef.current = undefined; // Clear ref when not visible
        }
        return;
    }

    const animate = (time: number) => {
      // Ensure time advances sufficiently before changing frame
      if (time - lastFrameTimeRef.current >= frameRate) {
        setCurrentFrame(prevFrame => (prevFrame + 1) % NUM_FRAMES);
        lastFrameTimeRef.current = time; // Update lastFrameTimeRef with the current time
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    // Initial call to start the animation loop
    animationRef.current = requestAnimationFrame(animate);

    // Cleanup function when component unmounts or isVisible becomes false
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isVisible, frameRate]);

  // Calculate the background-position based on the current frame
  const backgroundPositionX = -(currentFrame * FRAME_WIDTH * SCALE_FACTOR);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center transition-all duration-500 pointer-events-none",
        isVisible ? "opacity-100 scale-100" : "opacity-0 scale-90",
      )}
      aria-live="polite"
    >
      <div className={cn(
        "flex flex-col items-center pointer-events-auto p-6 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/50 dark:to-orange-950/50 border-2 border-amber-300 dark:border-amber-700 shadow-2xl",
        isVisible && "animate-bounce-in"
      )}>
         {/* This div will display the sprite frame using background-image */}
        <div
          style={{
            width: `${FRAME_WIDTH * SCALE_FACTOR}px`,
            height: `${FRAME_HEIGHT * SCALE_FACTOR}px`,
            backgroundImage: `url(${COIN_SPRITE_SRC})`,
            backgroundSize: `${NUM_FRAMES * FRAME_WIDTH * SCALE_FACTOR}px ${FRAME_HEIGHT * SCALE_FACTOR}px`,
            backgroundPosition: `${backgroundPositionX}px 0px`,
            imageRendering: 'pixelated',
            animation: isVisible ? 'coinHover 1.5s ease-in-out infinite' : 'none'
          }}
          className="relative"
        >
        </div>
        <p className="font-headline font-bold text-3xl text-amber-600 dark:text-amber-400 drop-shadow-lg mt-3">
          +{amount} coins
        </p>
        <p className="text-sm text-muted-foreground mt-1">Great work!</p>
      </div>
       {/* Define the hover animation using keyframes */}
       <style jsx>{`
        @keyframes coinHover {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
}
