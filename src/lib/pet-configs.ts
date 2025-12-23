import type { PetType } from './types';

/**
 * Pet Configuration System
 * This file defines the configuration for different pet types,
 * making it easy to add new pets in the future.
 */

export interface PetSpriteConfig {
  idle: string;
  idle2?: string;
  dance: string;
  cry: string;
  excited: string;
  sad: string;
  sleepy: string;
  sleeping: string;
  eating: string;
  layDown: string;
  waiting: string;
  surprised: string;
  dead: string;
}

export interface PetAnimationDurations {
  eating: number;
  dance: number;
  cry: number;
  excited: number;
  sad: number;
  sleepy: number;
  layDown: number;
  waiting: number;
  surprised: number;
  default: number;
}

export interface PetConfig {
  name: string;
  displayName: string;
  sprites: PetSpriteConfig;
  animationDurations: PetAnimationDurations;
  defaultRoom: string;
}

/**
 * Pet Configurations
 * Add new pet types here with their sprite paths and animation settings
 */
export const PET_CONFIGS: Record<PetType, PetConfig> = {
  cat: {
    name: 'cat',
    displayName: 'Cat',
    sprites: {
      idle: 'Idlef10.png',
      idle2: 'Idle2f10.png',
      dance: 'Dancef4.png',
      cry: 'Cryf4.png',
      excited: 'Excitedf12.png',
      sad: 'Sadf9.png',
      sleepy: 'Sleepyf8.png',
      sleeping: 'Sleepf4.png',
      eating: 'Eatingf15.png',
      layDown: 'LayDownf12.png',
      waiting: 'Waitingf6.png',
      surprised: 'Surprisedf12.png',
      dead: 'DeadCat.png',
    },
    animationDurations: {
      eating: 1500,
      dance: 500,
      cry: 1000,
      excited: 1200,
      sad: 900,
      sleepy: 1000,
      layDown: 1200,
      waiting: 1200,
      surprised: 400,
      default: 1000,
    },
    defaultRoom: 'room1',
  },
  // Future pet types can be added here:
  // dog: { ... },
  // squirrel: { ... },
  // bunny: { ... },
  // bird: { ... },

  // Placeholder configs for future pets (using cat sprites temporarily)
  dog: {
    name: 'dog',
    displayName: 'Dog',
    sprites: {
      idle: 'Idlef10.png',
      idle2: 'Idle2f10.png',
      dance: 'Dancef4.png',
      cry: 'Cryf4.png',
      excited: 'Excitedf12.png',
      sad: 'Sadf9.png',
      sleepy: 'Sleepyf8.png',
      sleeping: 'Sleepf4.png',
      eating: 'Eatingf15.png',
      layDown: 'LayDownf12.png',
      waiting: 'Waitingf6.png',
      surprised: 'Surprisedf12.png',
      dead: 'DeadCat.png',
    },
    animationDurations: {
      eating: 1500,
      dance: 500,
      cry: 1000,
      excited: 1200,
      sad: 900,
      sleepy: 1000,
      layDown: 1200,
      waiting: 1200,
      surprised: 400,
      default: 1000,
    },
    defaultRoom: 'room1',
  },
  squirrel: {
    name: 'squirrel',
    displayName: 'Squirrel',
    sprites: {
      idle: 'Idlef10.png',
      idle2: 'Idle2f10.png',
      dance: 'Dancef4.png',
      cry: 'Cryf4.png',
      excited: 'Excitedf12.png',
      sad: 'Sadf9.png',
      sleepy: 'Sleepyf8.png',
      sleeping: 'Sleepf4.png',
      eating: 'Eatingf15.png',
      layDown: 'LayDownf12.png',
      waiting: 'Waitingf6.png',
      surprised: 'Surprisedf12.png',
      dead: 'DeadCat.png',
    },
    animationDurations: {
      eating: 1500,
      dance: 500,
      cry: 1000,
      excited: 1200,
      sad: 900,
      sleepy: 1000,
      layDown: 1200,
      waiting: 1200,
      surprised: 400,
      default: 1000,
    },
    defaultRoom: 'room1',
  },
  bunny: {
    name: 'bunny',
    displayName: 'Bunny',
    sprites: {
      idle: 'Idlef10.png',
      idle2: 'Idle2f10.png',
      dance: 'Dancef4.png',
      cry: 'Cryf4.png',
      excited: 'Excitedf12.png',
      sad: 'Sadf9.png',
      sleepy: 'Sleepyf8.png',
      sleeping: 'Sleepf4.png',
      eating: 'Eatingf15.png',
      layDown: 'LayDownf12.png',
      waiting: 'Waitingf6.png',
      surprised: 'Surprisedf12.png',
      dead: 'DeadCat.png',
    },
    animationDurations: {
      eating: 1500,
      dance: 500,
      cry: 1000,
      excited: 1200,
      sad: 900,
      sleepy: 1000,
      layDown: 1200,
      waiting: 1200,
      surprised: 400,
      default: 1000,
    },
    defaultRoom: 'room1',
  },
  bird: {
    name: 'bird',
    displayName: 'Bird',
    sprites: {
      idle: 'Idlef10.png',
      idle2: 'Idle2f10.png',
      dance: 'Dancef4.png',
      cry: 'Cryf4.png',
      excited: 'Excitedf12.png',
      sad: 'Sadf9.png',
      sleepy: 'Sleepyf8.png',
      sleeping: 'Sleepf4.png',
      eating: 'Eatingf15.png',
      layDown: 'LayDownf12.png',
      waiting: 'Waitingf6.png',
      surprised: 'Surprisedf12.png',
      dead: 'DeadCat.png',
    },
    animationDurations: {
      eating: 1500,
      dance: 500,
      cry: 1000,
      excited: 1200,
      sad: 900,
      sleepy: 1000,
      layDown: 1200,
      waiting: 1200,
      surprised: 400,
      default: 1000,
    },
    defaultRoom: 'room1',
  },
};

/**
 * Get pet configuration by type
 * Defaults to 'cat' if pet type is not found
 */
export function getPetConfig(petType: PetType = 'cat'): PetConfig {
  return PET_CONFIGS[petType] || PET_CONFIGS.cat;
}

/**
 * Get sprite path for a pet type
 * Future implementation will support pet-specific sprite folders
 */
export function getSpritePath(petType: PetType, spriteName: string): string {
  // Future: return `/sprites/${petType}/${spriteName}`;
  // For now, all pets use the same sprite folder
  return `/sprites/${spriteName}`;
}
