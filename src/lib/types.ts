
export interface SubTask {
  id: string;
  text: string;
  isCompleted: boolean;
}

export type TaskType = 'General' | 'Health' | 'Work' | 'Personal' | 'Learning' | 'Social' | 'Finance' | 'Appointments' | 'Chores' | 'Hydration';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  dueDate: Date;
  priority: 'High' | 'Medium' | 'Low';
  isCompleted: boolean;
  createdAt: Date;
  subTasks: SubTask[];
  taskType?: TaskType;
}

export interface BrainDump {
  userId: string;
  content: string;
  lastUpdated: Date;
}

export interface EnergyLog {
  id: string;
  userId: string;
  timestamp: Date;
  energy: number;
  mood: number;
  stress: number;
  focus: number;
}

export type PetType = 'cat' | 'dog' | 'squirrel' | 'bunny' | 'bird';

export interface TamagotchiState {
    userId: string;
    petType: PetType; // Pet type for future multi-pet support
    lastFed: Date;
    lastPlayed: Date;
    lastWatered: Date;
    lastCleaned: Date;
    hunger: number;
    thirst: number;
    playfulness: number;
    cleanliness: number;
    happinessLevel: number;
    lastStateUpdate: Date;
    selectedRoomId: string;
    coins: number;
}
