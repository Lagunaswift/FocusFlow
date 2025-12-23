
"use client";

import React, { useMemo, useState, useEffect, useRef } from 'react';
import type { TamagotchiState } from "@/lib/types";
import { useWeeklyPlanner } from "./weekly-planner-state-provider";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Image from 'next/image';
import { PawPrint, Heart, Droplet, Beef, Sparkles, AlertCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getRoomById } from "@/lib/room-data";
import { cn } from "@/lib/utils";

// Helper function to get sprite info from the filename convention SpriteNameF#Frames.png
const getSpriteInfo = (fileNameWithFrames: string, defaultFrames: number = 1): { src: string, frames: number } => {
    // Regex to match "f" followed by one or more digits, right before ".png"
    const regex = /f(\d+)\.png$/i; 
    const match = fileNameWithFrames.match(regex);
    
    let frames = defaultFrames;
    if (match) {
        frames = parseInt(match[1], 10);
    }
    
    // The src is simply the filename as provided, as the physical files include f#Frames.png
    return { src: `/sprites/${fileNameWithFrames}`, frames: frames };
};

const selectRandomMessage = (messages: string[]) => {
    return messages[Math.floor(Math.random() * messages.length)];
};

const statusMessages = {
    criticalHunger: [
        "I'm SO hungry! Please feed me soon, I can barely purr!",
        "My stomach is growling louder than a thundercloud! Food, please!",
        "Fainting from hunger here! A snack would be a lifesaver!"
    ],
    criticalThirst: [
        "My bowl is empty! Please get me some water!",
        "I'm so thirsty I could drink a whole river!",
        "Feeling a bit like a raisin... some water would be amazing."
    ],
    criticalCleanliness: [
        "It's getting messy in here! A 'Chores' task would make me so happy.",
        "I think I saw a dust bunny the size of a mouse... help!",
        "A clean space is a happy space. Hint, hint!"
    ],
    criticalPlayfulness: [
        "I'm so bored... I could really use some playtime.",
        "Are we going to do something fun soon? I've got all this energy!",
        "I've counted all the pixels in this room. Twice. Let's play!"
    ],
    lowHappiness: [
        "Feeling really down right now...",
        "I could really use a win right now. Feeling a bit blue.",
        "A little encouragement would go a long way."
    ],
    neglectedHunger: [
        "My tummy is starting to rumble...",
        "Is it lunchtime yet? Asking for a friend.",
        "I'm dreaming of a full food bowl."
    ],
    neglectedThirst: [
        "Feeling a bit parched.",
        "A little water would really hit the spot right now.",
        "My throat is feeling a bit dry."
    ],
    neglectedCleanliness: [
        "Things could be a bit tidier.",
        "A little tidying up would make this place feel so much better.",
        "Is it just me, or is it getting a little cluttered?"
    ],
    neglectedPlayfulness: [
        "I could really use some playtime soon.",
        "Feeling a bit restless. A 'Personal' or 'Social' task sounds fun!",
        "Ready for an adventure when you are!"
    ],
    mediumHappiness: [
        "Feeling a bit lonely.",
        "Just hanging out, waiting for our next accomplishment together.",
        "You're doing great, but I could use a little attention."
    ],
    highHappiness: [
        "Purrrr. Feeling great and ready for your next task! You're doing amazing!",
        "I'm so proud of you! We're the best team!",
        "Feeling on top of the world! Let's keep this momentum going!"
    ],
    default: [
        "All purrs here! What's next on your list?",
        "Ready and waiting for the next challenge!",
        "Feeling content and cozy. Thanks for taking care of me."
    ]
};

function getStatusMessage(state: TamagotchiState | null): string {
  if (!state) return "Loading...";

  const { happinessLevel, hunger, thirst, playfulness, cleanliness } = state;
  const criticalThreshold = 80;
  const neglectedThreshold = 50;
  
  if (hunger > criticalThreshold) return selectRandomMessage(statusMessages.criticalHunger);
  if (thirst > criticalThreshold) return selectRandomMessage(statusMessages.criticalThirst);
  if (cleanliness > criticalThreshold) return selectRandomMessage(statusMessages.criticalCleanliness);
  if (playfulness > criticalThreshold) return selectRandomMessage(statusMessages.criticalPlayfulness);
  if (happinessLevel < 20) return selectRandomMessage(statusMessages.lowHappiness);
  
  if (hunger > neglectedThreshold) return selectRandomMessage(statusMessages.neglectedHunger);
  if (thirst > neglectedThreshold) return selectRandomMessage(statusMessages.neglectedThirst);
  if (cleanliness > neglectedThreshold) return selectRandomMessage(statusMessages.neglectedCleanliness);
  if (playfulness > neglectedThreshold) return selectRandomMessage(statusMessages.neglectedPlayfulness);
  if (happinessLevel < 50) return selectRandomMessage(statusMessages.mediumHappiness);
  
  if (happinessLevel > 80) return selectRandomMessage(statusMessages.highHappiness);

  return selectRandomMessage(statusMessages.default);
}

// --- UPDATED getSpriteForState FUNCTION ---
function getSpriteForState(state: TamagotchiState | null, isDancing: boolean): { src: string, frames: number } {
    if (!state) return getSpriteInfo("Idlef10.png");

    const { happinessLevel, hunger, thirst, playfulness } = state;
    const criticalThreshold = 80;
    const severeThreshold = 90; 
    const neglectedThreshold = 50; 

    // Placeholders for other actions
    const isEating = false; 
    const isSleeping = false; 
    const isSurprised = false; 
    const isLayingDown = false; 
    const isWaiting = false; 

    // 1. HIGHEST PRIORITY: DEATH
    if (hunger >= 100 || thirst >= 100) {
        return getSpriteInfo("DeadCat.png"); 
    }

    // 2. IMMEDIATE ACTION-BASED OVERRIDES (Short-duration animations)
    if (isDancing) {
        return getSpriteInfo("Dancef4.png"); 
    }
    if (isEating) {
        return getSpriteInfo("Eatingf15.png"); 
    }
    if (isSurprised) {
        return getSpriteInfo("Surprisedf12.png"); 
    }

    // 3. SEVERE DISTRESS / EMERGENCY
    if (happinessLevel < 10 || hunger > severeThreshold || thirst > severeThreshold || playfulness > severeThreshold) {
        return getSpriteInfo("Cryf4.png"); 
    }

    // 4. SLEEPING / RESTING STATES
    if (isSleeping) { 
        return getSpriteInfo("Sleepf4.png"); 
    }
    if (playfulness > 70) { 
        return getSpriteInfo("Sleepyf8.png"); 
    }
    if (isLayingDown) { 
        return getSpriteInfo("LayDownf12.png"); 
    }

    // 5. HIGH HAPPINESS
    if (happinessLevel > 80) {
        return getSpriteInfo("Excitedf12.png"); 
    }

    // 6. MODERATE DISTRESS / NEGLECTED
    if (happinessLevel < 50 || hunger > neglectedThreshold || thirst > neglectedThreshold || playfulness > neglectedThreshold) {
        return getSpriteInfo("Sadf9.png"); 
    }
    
    // 7. NEUTRAL / CONTENT IDLE STATES
    if (isWaiting) { 
       return getSpriteInfo("Waitingf6.png"); 
    }

    // Randomly select between IdleF10.png and Idle2F10.png for variety in neutral state
    if (Math.random() < 0.5) {
        return getSpriteInfo("Idlef10.png"); 
    } else {
        return getSpriteInfo("Idle2f10.png"); 
    }
}

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

export default function TamagotchiWidget() {
  const { tamagotchiState, loading, isDancing, setIsDancing } = useWeeklyPlanner();
  const [currentFrame, setCurrentFrame] = useState(0);
  const [statusMessage, setStatusMessage] = useState("Loading...");
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const animationRef = useRef<number>();
  const lastFrameTimeRef = useRef<number>(0);
  const widgetRef = useRef<HTMLDivElement>(null);


  const needs = useMemo(() => [
    { name: 'Happiness', value: tamagotchiState?.happinessLevel ?? 0, icon: Heart, color: 'text-red-500' },
    { name: 'Hunger', value: 100 - (tamagotchiState?.hunger ?? 0), icon: Beef, color: 'text-orange-500' },
    { name: 'Thirst', value: 100 - (tamagotchiState?.thirst ?? 0), icon: Droplet, color: 'text-blue-500' },
    { name: 'Playfulness', value: 100 - (tamagotchiState?.playfulness ?? 0), icon: Sparkles, color: 'text-yellow-500' }
  ], [tamagotchiState]);

  const { src: catSpriteSrc, frames: numFrames } = useMemo(() => getSpriteForState(tamagotchiState, isDancing), [tamagotchiState, isDancing]);
  
  useEffect(() => {
      if (tamagotchiState) {
          setStatusMessage(getStatusMessage(tamagotchiState));
      }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tamagotchiState]);
  
  // Effect to manage temporary dancing state
  useEffect(() => {
    if (isDancing) {
        const timer = setTimeout(() => {
            setIsDancing(false);
        }, 5000); // Dance for 5 seconds
        return () => clearTimeout(timer);
    }
  }, [isDancing, setIsDancing]);

  // Effect to handle animation
  useEffect(() => {
    // Reset frame when sprite changes
    setCurrentFrame(0); 

    let animationDurationMs: number; 
    
    if (catSpriteSrc.includes("Eatingf")) {
        animationDurationMs = 1500;
    } else if (catSpriteSrc.includes("Dancef")) {
        animationDurationMs = 500;
    } else if (catSpriteSrc.includes("Cryf")) {
        animationDurationMs = 1000;
    } else if (catSpriteSrc.includes("Excitedf")) {
        animationDurationMs = 1200;
    } else if (catSpriteSrc.includes("Sadf")) {
        animationDurationMs = 900;
    } else if (catSpriteSrc.includes("Sleepyf")) {
        animationDurationMs = 1000;
    } else if (catSpriteSrc.includes("LayDownf")) {
        animationDurationMs = 1200;
    } else if (catSpriteSrc.includes("Waitingf")) {
        animationDurationMs = 1200;
    } else if (catSpriteSrc.includes("Surprisedf")) {
        animationDurationMs = 400;
    } else if (catSpriteSrc.includes("DeadCat.png")) {
        animationDurationMs = 0; 
        if(animationRef.current) cancelAnimationFrame(animationRef.current);
        setCurrentFrame(0);
        return; 
    } else {
        animationDurationMs = 1000;
    }

    const currentFrameRate = numFrames > 0 ? animationDurationMs / numFrames : 0;

    const animate = (time: number) => {
      if (currentFrameRate > 0 && time - lastFrameTimeRef.current >= currentFrameRate) { 
        setCurrentFrame(prevFrame => (prevFrame + 1) % numFrames);
        lastFrameTimeRef.current = time;
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    if (numFrames > 1) {
        animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [catSpriteSrc, numFrames]); 
  
  const handleCatClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!widgetRef.current) return;
    const rect = widgetRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - 16; // Adjust for heart size
    const y = e.clientY - rect.top - 16; // Adjust for heart size
    setHearts(prev => [...prev, { id: Date.now(), x, y }]);
  };
  
  const handleAnimationEnd = (heartId: number) => {
    setHearts(prev => prev.filter(h => h.id !== heartId));
  };


  if (loading || !tamagotchiState) {
    return (
      <div className="relative w-full aspect-[1/1] flex items-center justify-center overflow-hidden bg-secondary/30 rounded-2xl border border-border">
        <div className="flex flex-col items-center gap-3 p-6">
          <div className="sprite-frame-viewport static transform-none">
            <img
              src="/sprites/Idlef10.png"
              alt="Loading companion"
              className="w-full h-full object-cover image-pixelated animate-pulse"
            />
          </div>
          <p className="text-sm font-medium text-muted-foreground animate-pulse">Your companion is waking up...</p>
        </div>
      </div>
    );
  }

  const { cleanliness, selectedRoomId } = tamagotchiState;
  const currentRoom = getRoomById(selectedRoomId);
  const translateX = numFrames > 1 ? -(currentFrame * (100 / numFrames)) : 0;

  return (
        <div ref={widgetRef} className="relative w-full aspect-[1/1] flex items-center justify-center overflow-hidden">
            {currentRoom && (
                <Image
                    src={currentRoom.imagePath}
                    alt={currentRoom.name}
                    fill
                    style={{objectFit: 'cover'}}
                    className="z-0"
                    data-ai-hint="room background"
                    priority
                />
            )}
            {hearts.map(heart => (
                <div
                    key={heart.id}
                    className="floating-heart"
                    style={{ left: heart.x, top: heart.y }}
                    onAnimationEnd={() => handleAnimationEnd(heart.id)}
                >
                    <img src="/sprites/heart.png" alt="heart" width={32} height={32} className="image-pixelated"/>
                </div>
            ))}
             <div className="absolute top-2 left-2 p-2 space-y-2 z-20">
                <div className="w-48">
                    <div className="flex flex-col gap-2.5 p-3 bg-card/90 backdrop-blur-sm rounded-xl border border-primary/20 shadow-lg">
                      {needs.map(need => (
                        <TooltipProvider key={need.name}>
                          <Tooltip>
                              <TooltipTrigger asChild>
                              <div className="flex items-center gap-2 w-full">
                                <need.icon className={cn("h-5 w-5 drop-shadow-lg flex-shrink-0", need.color)} />
                                <div className="flex-1 flex gap-0.5">
                                  {/* Pixel-art style progress: show filled hearts/icons */}
                                  {[...Array(10)].map((_, i) => (
                                    <div
                                      key={i}
                                      className={cn(
                                        "h-3 w-3 rounded-sm transition-all duration-200",
                                        i < Math.floor(need.value / 10)
                                          ? need.color.replace('text-', 'bg-').replace('-500', '-400')
                                          : "bg-muted/40"
                                      )}
                                    />
                                  ))}
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="font-headline">
                              <p>{need.name}: {need.value}%</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ))}
                    </div>
                </div>
            </div>
            <div className="sprite-frame-viewport cursor-pointer" onClick={handleCatClick}>
              <div 
                className="sprite-image-animated-wrapper"
                style={{
                  width: `${numFrames * 100}%`,
                  transform: `translateX(${translateX}%)`,
                  transition: `transform 0s linear`,
                }}
              >
                <Image
                    src={catSpriteSrc}
                    alt="Companion Sprite"
                    fill
                    style={{objectFit: "cover"}}
                    priority
                    className={cn("image-pixelated")}
                />
              </div>
            </div>
            {cleanliness > 80 && (
                <div className="absolute top-2 right-2 text-red-500 bg-background/80 rounded-full p-1 z-20">
                    <AlertCircle className="h-6 w-6" />
                    <span className="sr-only">Needs cleaning!</span>
                </div>
            )}
             <div className="absolute bottom-0 left-0 right-0 p-3">
                <div className="text-center text-sm font-medium bg-card/95 backdrop-blur-sm text-foreground rounded-xl p-3 max-w-sm mx-auto border border-primary/20 shadow-lg">
                  <p className="italic leading-relaxed">"{statusMessage}"</p>
                </div>
            </div>
        </div>
  );
}

    

    




    