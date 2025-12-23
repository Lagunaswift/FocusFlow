
"use client";

import React, { createContext, useState, useEffect, useMemo, useCallback, useContext, ReactNode } from "react";
import { add, sub, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, startOfDay, isAfter, isBefore, addDays } from "date-fns";
import type { Task, BrainDump, SubTask, EnergyLog, TaskType, TamagotchiState } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { convertBrainDumpToTask as convertBrainDumpToTaskFlow } from "@/ai/flows/brain-dump-flow";
import { analyzeEnergyPatterns } from "@/ai/flows/analyze-energy-patterns-flow";
import { generateGogginsMotivation } from "@/ai/flows/generate-motivation-flow";
import { Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { 
    collection,
    query,
    where,
    onSnapshot,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    writeBatch,
    serverTimestamp,
    Timestamp,
    getDoc,
    setDoc,
    FirestoreError,
    increment,
} from "firebase/firestore";


type MotivationMode = 'gentle' | 'assertive' | 'extreme_assertive';

export interface RewardPayload {
    amount: number;
    key: number;
}

// Context Type
interface WeeklyPlannerContextType {
    tasks: Task[];
    brainDump: BrainDump | null;
    energyLogs: EnergyLog[];
    tamagotchiState: TamagotchiState | null;
    loading: boolean;
    isAiLoading: boolean;
    isInsightLoading: boolean;
    aiInsight: string | null;
    currentDate: Date;
    week: { start: Date; end: Date; days: Date[] };
    isFormOpen: boolean;
    isReframeDialogOpen: boolean;
    isCheckInDialogOpen: boolean;
    motivationMode: MotivationMode;
    isDancing: boolean;
    rewardPayload: RewardPayload | null;
    setIsDancing: React.Dispatch<React.SetStateAction<boolean>>;
    setIsCheckInDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setMotivationMode: (mode: MotivationMode) => void;
    selectedTask: Task | null;
    taskToReframe: Task | null;
    todaysTasks: Task[];
    upcomingTasks: Task[];
    weeklyProgress: number;
    setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
    setBrainDump: React.Dispatch<React.SetStateAction<BrainDump | null>>;
    setCurrentDate: React.Dispatch<React.SetStateAction<Date>>;
    setIsFormOpen: React.Dispatch<React.SetStateAction<boolean>>;
    setSelectedTask: React.Dispatch<React.SetStateAction<Task | null>>;
    changeWeek: (direction: 'prev' | 'next') => void;
    handleDateSelect: (date: Date | undefined) => void;
    handleTaskSave: (taskData: any) => void;
    handleTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
    handleTaskDelete: (taskId: string) => void;
    handleBrainDumpSave: (content: string) => void;
    handleConvertToTask: (content: string) => void;
    handleEnergyLogSave: (logData: Omit<EnergyLog, 'id' | 'userId'>) => void;
    handleAnalyzePatterns: () => void;
    openReframeDialog: (task: Task) => void;
    closeReframeDialog: () => void;
    getMotivationalMessage: (taskType?: TaskType, taskTitle?: string) => Promise<string>;
    fulfillTamagotchiNeed: (task: Task) => Promise<void>;
}

const motivationMessages: Omit<Record<MotivationMode, Record<Lowercase<TaskType | 'default'>, string[]>>, 'extreme_assertive'> = {
    gentle: {
        health: [
            "Brilliant! Taking care of your health is a huge accomplishment, and you're doing great with '{taskTitle}'.",
            "Excellent work on your health task! Prioritizing your well-being, like '{taskTitle}', is a massive win.",
            "You crushed it with '{taskTitle}'! Every step you take for your health makes a difference."
        ],
        work: [
            "Great focus on '{taskTitle}'! You're making real progress and moving things forward.",
            "Task '{taskTitle}' complete! That's another solid step in your work. Well done!",
            "You tackled '{taskTitle}' with impressive dedication. Keep that momentum going!"
        ],
        personal: [
            "Awesome! You took care of something important for yourself with '{taskTitle}'. That's self-care in action!",
            "Hooray for completing '{taskTitle}'! Prioritizing your personal needs is a big win.",
            "You did it! '{taskTitle}' is done, and you've shown up for yourself in a meaningful way."
        ],
        learning: [
            "Incredible! You just expanded your knowledge by completing '{taskTitle}'. Keep that curious mind going!",
            "Learning task '{taskTitle}' done! Every bit of new information builds your amazing brain.",
            "You mastered '{taskTitle}'! That's a fantastic step in your personal growth journey."
        ],
        social: [
            "Wonderful! Connecting with others is so important, and you did it with '{taskTitle}'.",
            "You nurtured your relationships by completing '{taskTitle}'. Great job reaching out!",
            "Social task '{taskTitle}' complete! You're building valuable connections."
        ],
        finance: [
            "Nice one! Managing finances like '{taskTitle}' is a big step towards peace of mind.",
            "Great job on '{taskTitle}'! You're taking control of your financial well-being.",
            "Financial task done! You're building a solid foundation for your future.",
        ],
        appointments: [
            "You made it to '{taskTitle}'! Showing up is a huge accomplishment. Well done.",
            "Appointment '{taskTitle}' is done and dusted. That's fantastic self-advocacy!",
            "Great work getting '{taskTitle}' sorted. You're on top of it!",
        ],
        chores: [
            "Boom! '{taskTitle}' is done. Your space (and mind) is clearer for it.",
            "You tackled '{taskTitle}' and made your environment better. That's a win!",
            "Another chore off the list! Enjoy the feeling of accomplishment.",
        ],
        hydration: [
            "Fantastic! You just gave your body the hydration it needed to thrive. Keep up that amazing self-care!",
            "Way to go! Drinking water is such a crucial step, and you nailed it. Your body thanks you!",
            "Hydration complete! That's a vital win for your well-being, and you made it happen."
        ],
        default: [
            "Task completed, nice! You're making fantastic progress!",
            "Great job! Another task checked off the list. You're on a roll!",
            "Boom! Task done. Look at you getting things accomplished!"
        ]
    },
    assertive: {
         health: [
            "Health task '{taskTitle}' completed. You committed, you delivered. That's how progress happens.",
            "You finished '{taskTitle}'. No excuses, just results. Keep pushing your limits.",
            "Done. '{taskTitle}' is behind you. Focus on the next actionable step."
        ],
        work: [
            "Work task '{taskTitle}' is finished. That's what dedication looks like. Now, what's next?",
            "You crushed '{taskTitle}'. Efficiency. Get ready for the next challenge.",
            "Completed: '{taskTitle}'. You said you'd do it, and you did. Expect that from yourself."
        ],
        personal: [
            "Personal task '{taskTitle}' done. Self-care isn't optional, it's essential. Prioritize it.",
            "You handled '{taskTitle}'. Good. Remember why this matters to your overall well-being.",
            "Done. '{taskTitle}' is complete. Keep that momentum for yourself."
        ],
        learning: [
            "Learning task '{taskTitle}' completed. You invested in yourself. Keep that intellectual hunger alive.",
            "Knowledge gained. '{taskTitle}' is mastered. Now, apply it or build on it.",
            "Finished '{taskTitle}'. You absorbed new information. Use it."
        ],
        social: [
            "Social connection made. '{taskTitle}' is done. Remember the value of these interactions.",
            "You completed '{taskTitle}'. Good. Maintaining your network is crucial.",
            "Done. '{taskTitle}' is handled. Keep those connections strong."
        ],
        finance: [
            "Financial task '{taskTitle}' done. You controlled your assets. Maintain that discipline.",
            "You handled '{taskTitle}'. Good. Financial stability is built on these actions.",
            "Done. '{taskTitle}' complete. On to the next financial objective.",
        ],
        appointments: [
            "Appointment '{taskTitle}' handled. Punctuality is a discipline. You met the standard.",
            "You showed up for '{taskTitle}'. That's the expectation. Meet it every time.",
            "Done. '{taskTitle}' is complete. Keep your schedule tight.",
        ],
        chores: [
            "Chore '{taskTitle}' is done. A clean environment fosters a clear mind. Maintain order.",
            "You completed '{taskTitle}'. Good. Control your environment.",
            "Done. '{taskTitle}' is finished. What's the next task?",
        ],
        hydration: [
            "Hydration done. That's a non-negotiable win for your focus. Stay consistent.",
            "Water intake complete. You fueled your body. Now, maintain that discipline.",
            "Task: Drink water. Status: Accomplished. Good. Keep moving."
        ],
        default: [
            "Task completed. Good. Keep the momentum.",
            "Done. Another one checked off. What's next on the list?",
            "Accomplished. That's how it's done. Now, focus on the next step."
        ]
    }
};

const MOCK_USER_ID = "mock-user-id";
const today = new Date();
const weekStart = startOfWeek(today, { weekStartsOn: 1 });

const mockTasks: Task[] = [
    { id: '1', userId: MOCK_USER_ID, title: 'Drink Water', description: 'Stay hydrated', dueDate: weekStart, priority: 'Medium', isCompleted: true, createdAt: new Date(), subTasks: [], taskType: 'Health' },
    { id: '2', userId: MOCK_USER_ID, title: 'Plan Q3 Roadmap', description: 'Outline key initiatives', dueDate: weekStart, priority: 'High', isCompleted: false, createdAt: new Date(), subTasks: [ { id: 's1', text: 'Review Q2 results', isCompleted: true }, { id: 's2', text: 'Draft initial proposal', isCompleted: false } ], taskType: 'Work' },
    { id: '3', userId: MOCK_USER_ID, title: 'Morning Walk', description: '15 minutes outside', dueDate: addDays(weekStart, 1), priority: 'Low', isCompleted: true, createdAt: new Date(), subTasks: [], taskType: 'Health' },
    { id: '4', userId: MOCK_USER_ID, title: 'Reply to Mom', description: 'Call or text back', dueDate: addDays(weekStart, 1), priority: 'Medium', isCompleted: false, createdAt: new Date(), subTasks: [], taskType: 'Social' },
    { id: '5', userId: MOCK_USER_ID, title: 'Finish Genkit tutorial', description: 'Focus on flows', dueDate: addDays(weekStart, 2), priority: 'High', isCompleted: false, createdAt: new Date(), subTasks: [], taskType: 'Learning' },
    { id: '6', userId: MOCK_USER_ID, title: 'Weekly grocery shopping', dueDate: addDays(weekStart, 3), priority: 'Medium', isCompleted: false, createdAt: new Date(), subTasks: [], taskType: 'Chores' },
    { id: '7', userId: MOCK_USER_ID, title: 'Team Sync Meeting', dueDate: addDays(weekStart, 4), priority: 'Medium', isCompleted: true, createdAt: new Date(), subTasks: [], taskType: 'Appointments' },
    { id: '8', userId: MOCK_USER_ID, title: 'Pay electricity bill', dueDate: addDays(weekStart, 5), priority: 'High', isCompleted: false, createdAt: new Date(), subTasks: [], taskType: 'Finance' },
];

const mockEnergyLogs: EnergyLog[] = [
    { id: 'e1', userId: MOCK_USER_ID, timestamp: sub(today, { hours: 4 }), energy: 4, mood: 5, stress: 7, focus: 3 },
    { id: 'e2', userId: MOCK_USER_ID, timestamp: sub(today, { hours: 2 }), energy: 6, mood: 6, stress: 5, focus: 7 },
    { id: 'e3', userId: MOCK_USER_ID, timestamp: sub(today, { minutes: 30 }), energy: 8, mood: 7, stress: 3, focus: 8 },
];

const mockBrainDump: BrainDump = {
    userId: MOCK_USER_ID,
    content: "Remember to book flights for vacation. Also need to check on the car's oil change. And what was that book recommendation from Sarah?",
    lastUpdated: new Date()
};

// Context Creation
const WeeklyPlannerContext = createContext<WeeklyPlannerContextType | undefined>(undefined);

// Provider Component
export function WeeklyPlannerStateProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const { db, userId, isAuthReady } = useAuth();
  const appId = "focusflow-6wozr";

  const [tasks, setTasks] = useState<Task[]>([]);
  const [brainDump, setBrainDump] = useState<BrainDump | null>(null);
  const [energyLogs, setEnergyLogs] = useState<EnergyLog[]>([]);
  const [tamagotchiState, setTamagotchiState] = useState<TamagotchiState | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const [isInsightLoading, setIsInsightLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [isReframeDialogOpen, setIsReframeDialogOpen] = useState(false);
  const [taskToReframe, setTaskToReframe] = useState<Task | null>(null);
  
  const [isCheckInDialogOpen, setIsCheckInDialogOpen] = useState(false);
  
  const [motivationMode, setMotivationModeState] = useState<MotivationMode>('gentle');
  
  const [isDancing, setIsDancing] = useState(false);
  const [rewardPayload, setRewardPayload] = useState<RewardPayload | null>(null);


  const week = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 });
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });
    return { start, end, days: eachDayOfInterval({ start, end }) };
  }, [currentDate]);

  const handleFirestoreError = (error: FirestoreError, context: string) => {
    console.error(`Firestore error fetching ${context}:`, error);
    if (error.code === 'permission-denied') {
        toast({
            variant: 'destructive',
            title: 'Permission Error',
            description: `Could not fetch ${context}. Check your Firestore security rules.`,
        });
    } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: `Could not fetch ${context}.`,
        });
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const lastCheckIn = localStorage.getItem('lastEnergyCheckIn');
        if (!lastCheckIn || !isSameDay(new Date(lastCheckIn), new Date())) {
            setIsCheckInDialogOpen(true);
        }
        const savedMode = localStorage.getItem('motivationMode') as MotivationMode;
        if (savedMode && ['gentle', 'assertive', 'extreme_assertive'].includes(savedMode)) {
            setMotivationModeState(savedMode);
        }
    }
  }, []);

  const setMotivationMode = (mode: MotivationMode) => {
    setMotivationModeState(mode);
    if (typeof window !== 'undefined') {
        localStorage.setItem('motivationMode', mode);
    }
  }
  
  const getMotivationalMessage = useCallback(async (taskType?: TaskType, taskTitle?: string): Promise<string> => {
    if (motivationMode === 'extreme_assertive') {
        try {
            const result = await generateGogginsMotivation({
                taskType: taskType || 'default',
                taskTitle: taskTitle || 'a task'
            });
            return result.message;
        } catch (error) {
            console.error("Goggins motivation generation failed, falling back.", error);
            // Fallback to assertive if AI fails
            const modeMessages = motivationMessages['assertive'];
            const typeKey = (taskType || 'default').toLowerCase() as keyof typeof modeMessages;
            const typeMessages = modeMessages[typeKey] || modeMessages.default;
            const randomIndex = Math.floor(Math.random() * typeMessages.length);
            let message = typeMessages[randomIndex];
            if (taskTitle) {
                message = message.replace(/{taskTitle}/g, taskTitle);
            }
            return message;
        }
    }
    
    const modeMessages = motivationMessages[motivationMode] || motivationMessages.gentle;
    const typeKey = (taskType || 'default').toLowerCase() as keyof typeof modeMessages;
    const typeMessages = modeMessages[typeKey] || modeMessages.default;

    const randomIndex = Math.floor(Math.random() * typeMessages.length);
    let message = typeMessages[randomIndex];

    if (taskTitle) {
      message = message.replace(/{taskTitle}/g, taskTitle);
    }
    return message;
  }, [motivationMode]);

  // --- Tamagotchi Logic ---
  const initializeTamagotchi = useCallback(async (uid: string) => {
    if (!db) return;
    const tamagotchiRef = doc(db, `artifacts/${appId}/users/${uid}/tamagotchiStatus`, "currentCompanion");
    const initialData: Omit<TamagotchiState, 'lastFed' | 'lastPlayed' | 'lastWatered' | 'lastCleaned' | 'lastStateUpdate'> & { lastFed: any, lastPlayed: any, lastWatered: any, lastCleaned: any, lastStateUpdate: any } = {
        userId: uid,
        lastFed: serverTimestamp(),
        lastPlayed: serverTimestamp(),
        lastWatered: serverTimestamp(),
        lastCleaned: serverTimestamp(),
        hunger: 0,
        thirst: 0,
        playfulness: 0,
        cleanliness: 0,
        happinessLevel: 100,
        lastStateUpdate: serverTimestamp(),
        selectedRoomId: "Room1",
        coins: 0,
    };
    await setDoc(tamagotchiRef, initialData);
  }, [db, appId]);
  
  const fulfillTamagotchiNeed = useCallback(async (task: Task) => {
    if (!userId || !db || !tamagotchiState) return;

    const tamagotchiRef = doc(db, `artifacts/${appId}/users/${userId}/tamagotchiStatus`, "currentCompanion");
    const updates: any = {};
    let happinessBoost = 0;
    
    // --- Coin Reward Logic ---
    let coinReward = 5; // Base reward
    if (tamagotchiState.happinessLevel > 80) {
        coinReward += 2; // Bonus for happy companion
    }
    updates.coins = increment(coinReward);
    setRewardPayload({ amount: coinReward, key: Date.now() });
    
    const isTodayTask = isSameDay(task.dueDate, new Date());
    
    happinessBoost += isTodayTask ? (Math.floor(Math.random() * 6) + 15) : (Math.floor(Math.random() * 6) + 5);

    switch (task.taskType) {
        case 'Health':
             updates.hunger = Math.max(0, tamagotchiState.hunger - (Math.floor(Math.random() * 11) + 20));
             updates.thirst = Math.max(0, tamagotchiState.thirst - (Math.floor(Math.random() * 11) + 15));
             updates.lastFed = serverTimestamp();
             updates.lastWatered = serverTimestamp();
            break;
        case 'Personal':
        case 'Social':
        case 'Learning':
             updates.playfulness = Math.max(0, tamagotchiState.playfulness - (Math.floor(Math.random() * 16) + 25));
             updates.lastPlayed = serverTimestamp();
            break;
        case 'Chores':
            updates.cleanliness = Math.max(0, tamagotchiState.cleanliness - (Math.floor(Math.random() * 21) + 40));
            happinessBoost += 10;
            updates.lastCleaned = serverTimestamp();
            break;
        default:
             happinessBoost += 5;
            break;
    }
    
    const newHappiness = Math.min(100, tamagotchiState.happinessLevel + happinessBoost);
    updates.happinessLevel = newHappiness;
    
    if (newHappiness === 100) {
        setIsDancing(true);
    }

    await updateDoc(tamagotchiRef, updates);
    
  }, [db, userId, tamagotchiState, appId]);

  useEffect(() => {
    if (!isAuthReady) {
        setLoading(true);
        return;
    }
    
    if (!userId) {
        setTasks(mockTasks);
        setBrainDump(mockBrainDump);
        setEnergyLogs(mockEnergyLogs);
        setLoading(false);
        return;
    }
    
    setLoading(true);

    const tasksQuery = query(collection(db, `artifacts/${appId}/users/${userId}/tasks`), where("userId", "==", userId));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
        const fetchedTasks = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                ...data,
                id: doc.id,
                dueDate: (data.dueDate as Timestamp).toDate(),
                createdAt: (data.createdAt as Timestamp)?.toDate(),
            } as Task;
        });
        setTasks(fetchedTasks);
        setLoading(false);
    }, (error) => {
        handleFirestoreError(error as FirestoreError, 'tasks');
        setLoading(false);
    });

    const brainDumpRef = doc(db, `artifacts/${appId}/users/${userId}/brainDumps`, userId);
    const unsubscribeBrainDump = onSnapshot(brainDumpRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            setBrainDump({
                ...data,
                userId: userId, 
                lastUpdated: (data.lastUpdated as Timestamp)?.toDate() || new Date(),
            } as BrainDump);
        } else {
            const newBrainDump = { userId, content: "", lastUpdated: serverTimestamp() };
            setDoc(brainDumpRef, newBrainDump);
        }
    }, (error) => {
        handleFirestoreError(error as FirestoreError, 'brain dump');
    });
    
    const energyLogsQuery = query(collection(db, `artifacts/${appId}/users/${userId}/energyLogs`), where("userId", "==", userId));
    const unsubscribeEnergyLogs = onSnapshot(energyLogsQuery, (snapshot) => {
        const fetchedLogs = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                ...data,
                id: doc.id,
                timestamp: (data.timestamp as Timestamp).toDate(),
            } as EnergyLog;
        });
        setEnergyLogs(fetchedLogs);
    }, (error) => {
        handleFirestoreError(error as FirestoreError, 'energy logs');
    });

    const tamagotchiRef = doc(db, `artifacts/${appId}/users/${userId}/tamagotchiStatus`, "currentCompanion");
    const unsubscribeTamagotchi = onSnapshot(tamagotchiRef, (docSnap) => {
        if (docSnap.exists()) {
             const data = docSnap.data();
             const convertedState: TamagotchiState = {
                ...data,
                userId: data.userId,
                lastFed: data.lastFed ? (data.lastFed as Timestamp).toDate() : new Date(),
                lastPlayed: data.lastPlayed ? (data.lastPlayed as Timestamp).toDate() : new Date(),
                lastWatered: data.lastWatered ? (data.lastWatered as Timestamp).toDate() : new Date(),
                lastCleaned: data.lastCleaned ? (data.lastCleaned as Timestamp).toDate() : new Date(),
                lastStateUpdate: data.lastStateUpdate ? (data.lastStateUpdate as Timestamp).toDate() : new Date(),
                coins: data.coins ?? 0,
             } as TamagotchiState;
             setTamagotchiState(convertedState);
        } else {
            initializeTamagotchi(userId);
        }
    }, (error) => {
        handleFirestoreError(error as FirestoreError, 'companion status');
    });

    return () => {
        unsubscribeTasks();
        unsubscribeBrainDump();
        unsubscribeEnergyLogs();
        unsubscribeTamagotchi();
    };
  }, [isAuthReady, userId, db, toast, initializeTamagotchi, appId]);
  

  const changeWeek = (direction: 'prev' | 'next') => {
    const newDate = direction === 'prev' ? sub(currentDate, { weeks: 1 }) : add(currentDate, { weeks: 1 });
    setCurrentDate(newDate);
  };
  
  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setCurrentDate(date);
    }
  };

  const handleTaskSave = async (taskData: Omit<Task, 'id' | 'createdAt' | 'userId' | 'subTasks'> & { dueDate: Date, subTasks: Omit<SubTask, 'id'>[], id?: string }) => {
    if (!userId || !db) return;
    
    const subTasksWithIds = taskData.subTasks?.map(st => ({...st, id: st.id || crypto.randomUUID()})) || [];
    
    const dataToSave = {
        ...taskData,
        subTasks: subTasksWithIds,
        userId: userId,
    };

    try {
        if (taskData.id) {
          const taskRef = doc(db, `artifacts/${appId}/users/${userId}/tasks`, taskData.id);
          await updateDoc(taskRef, dataToSave);
          toast({ title: "Success", description: "Task updated successfully." });
        } else {
          const { id, ...newTaskData } = dataToSave;
          await addDoc(collection(db, `artifacts/${appId}/users/${userId}/tasks`), {
              ...newTaskData,
              createdAt: serverTimestamp(),
          });
          toast({ title: "Success", description: "Task created successfully." });
        }
        setIsFormOpen(false);
        setSelectedTask(null);
    } catch (error) {
        console.error("Error saving task:", error);
        toast({ variant: "destructive", title: "Error", description: "Failed to save task." });
    }
  };
  
  const displayPositiveReinforcement = async (task: Task) => {
    const message = await getMotivationalMessage(task.taskType, task.title);
    toast({
        title: message,
        action: <Sparkles className="h-5 w-5 text-yellow-400" />,
    });
  };

  const handleTaskUpdate = useCallback(async (taskId: string, updates: Partial<Task>) => {
    const taskToUpdate = tasks.find(t => t.id === taskId);
    if (!taskToUpdate) return;
    
    if (!userId || !db) {
        setTasks(prevTasks => prevTasks.map(t => t.id === taskId ? { ...t, ...updates } : t));
        if (updates.isCompleted && !taskToUpdate.isCompleted) {
             const completedTask = { ...taskToUpdate, ...updates };
             await displayPositiveReinforcement(completedTask);
        }
        return;
    }
    
    const taskRef = doc(db, `artifacts/${appId}/users/${userId}/tasks`, taskId);
    try {
        await updateDoc(taskRef, updates);
        if(updates.isCompleted && !taskToUpdate.isCompleted) {
             const completedTask = { ...taskToUpdate, ...updates };
             await displayPositiveReinforcement(completedTask);
             await fulfillTamagotchiNeed(completedTask);
        }
    } catch (error) {
        console.error("Error updating task:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update task.' });
    }
  }, [db, toast, tasks, userId, getMotivationalMessage, fulfillTamagotchiNeed, appId]);

  const handleTaskDelete = async (taskId: string) => {
    if (!userId || !db) {
        setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
        toast({ title: "Task deleted", description: "The task has been removed." });
        return;
    }
    try {
        await deleteDoc(doc(db, `artifacts/${appId}/users/${userId}/tasks`, taskId));
        toast({ title: "Task deleted", description: "The task has been removed." });
    } catch(error) {
        console.error("Error deleting task:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not delete task.' });
    }
  };
  
  const handleBrainDumpSave = async (content: string) => {
    if (!userId || !db) {
        setBrainDump(prev => prev ? {...prev, content} : { userId: MOCK_USER_ID, content, lastUpdated: new Date() });
        return;
    }
    const brainDumpRef = doc(db, `artifacts/${appId}/users/${userId}/brainDumps`, userId);
    try {
        await setDoc(brainDumpRef, { userId, content, lastUpdated: serverTimestamp() }, { merge: true });
    } catch (error) {
        console.error("Error saving brain dump:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save brain dump.' });
    }
  };

  const handleConvertToTask = async (content: string) => {
    const effectiveUserId = userId || MOCK_USER_ID;
    setIsAiLoading(true);
    try {
      const result = await convertBrainDumpToTaskFlow({ content });
      setSelectedTask({
        id: '',
        title: result.title,
        description: '',
        priority: 'Medium',
        isCompleted: false,
        dueDate: new Date(),
        createdAt: new Date(),
        subTasks: result.subTasks.map(st => ({id: crypto.randomUUID(), text: st, isCompleted: false})),
        userId: effectiveUserId,
        taskType: 'General',
      });
      setIsFormOpen(true);
      handleBrainDumpSave('');
    } catch (error) {
      console.error("AI Task conversion failed:", error);
      toast({ variant: 'destructive', title: 'AI Assistant Error', description: 'Could not generate task. Please try again.'});
       setSelectedTask({
        id: '',
        title: content,
        description: '',
        priority: 'Medium',
        isCompleted: false,
        dueDate: new Date(),
        createdAt: new Date(),
        subTasks: [],
        userId: effectiveUserId,
        taskType: 'General',
      });
      setIsFormOpen(true);
    } finally {
      setIsAiLoading(false);
    }
  };
  
  const handleEnergyLogSave = async (logData: Omit<EnergyLog, 'id' | 'userId'>) => {
    if (!userId || !db) {
        const newLog: EnergyLog = { ...logData, id: crypto.randomUUID(), userId: MOCK_USER_ID };
        setEnergyLogs(prev => [...prev, newLog]);
        return;
    }
    try {
        await addDoc(collection(db, `artifacts/${appId}/users/${userId}/energyLogs`), {
            ...logData,
            userId,
            timestamp: Timestamp.fromDate(logData.timestamp),
        });
        if (typeof window !== 'undefined') {
            localStorage.setItem('lastEnergyCheckIn', new Date().toISOString());
        }
        setIsCheckInDialogOpen(false);
    } catch (error) {
        console.error("Error saving energy log:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save energy log.' });
    }
  };

  const handleAnalyzePatterns = async () => {
    if (energyLogs.length < 2) {
        toast({
            variant: 'destructive',
            title: "Not Enough Data",
            description: "Please log your energy a few more times to find patterns.",
        });
        return;
    }
    setIsInsightLoading(true);
    setAiInsight(null);
    try {
        const logsForAI = energyLogs.map(log => ({
            timestamp: log.timestamp.toISOString(),
            energy: log.energy,
            mood: log.mood,
            stress: log.stress,
            focus: log.focus,
        }));
        const result = await analyzeEnergyPatterns({ logs: logsForAI });
        setAiInsight(result.insight);
    } catch (error) {
        console.error("AI Insight analysis failed:", error);
        toast({
            variant: 'destructive',
            title: 'AI Assistant Error',
            description: 'Could not analyze patterns. Please try again.',
        });
    } finally {
        setIsInsightLoading(false);
    }
  };

  const openReframeDialog = (task: Task) => {
    setTaskToReframe(task);
    setIsReframeDialogOpen(true);
  };

  const closeReframeDialog = () => {
    setTaskToReframe(null);
    setIsReframeDialogOpen(false);
  };

  const todaysTasks = useMemo(() => tasks.filter(task => isSameDay(task.dueDate, new Date())), [tasks]);
  
  const upcomingTasks = useMemo(() => {
    const today = startOfDay(new Date());
    const threeDaysFromNow = addDays(today, 3);
    return tasks.filter(task => !task.isCompleted && isAfter(task.dueDate, today) && isBefore(task.dueDate, threeDaysFromNow));
  }, [tasks]);

  const weeklyProgress = useMemo(() => {
    const weeklyTasks = tasks.filter(task => {
        const dueDate = task.dueDate;
        return dueDate >= week.start && dueDate <= week.end;
    });
    if(weeklyTasks.length === 0) return 0;
    const completedTasks = weeklyTasks.filter(task => task.isCompleted).length;
    return (completedTasks / weeklyTasks.length) * 100;
  }, [tasks, week]);

  const value = {
    tasks,
    brainDump,
    energyLogs,
    tamagotchiState,
    loading,
    isAiLoading,
    isInsightLoading,
    aiInsight,
    currentDate,
    week,
    isFormOpen,
    isReframeDialogOpen,
    isCheckInDialogOpen,
    motivationMode,
    isDancing,
    rewardPayload,
    setIsDancing,
    setIsCheckInDialogOpen,
    setMotivationMode,
    selectedTask,
    taskToReframe,
    todaysTasks,
    upcomingTasks,
    weeklyProgress,
    setTasks,
    setBrainDump,
    setCurrentDate,
    setIsFormOpen,
    setSelectedTask,
    changeWeek,
    handleDateSelect,
    handleTaskSave,
    handleTaskUpdate,
    handleTaskDelete,
    handleBrainDumpSave,
    handleConvertToTask,
    handleEnergyLogSave,
    handleAnalyzePatterns,
    openReframeDialog,
    closeReframeDialog,
    getMotivationalMessage,
    fulfillTamagotchiNeed,
  };

  return (
    <WeeklyPlannerContext.Provider value={value}>
      {children}
    </WeeklyPlannerContext.Provider>
  );
}

// Custom Hook
export const useWeeklyPlanner = (): WeeklyPlannerContextType => {
  const context = useContext(WeeklyPlannerContext);
  if (context === undefined) {
    throw new Error('useWeeklyPlanner must be used within a WeeklyPlannerStateProvider');
  }
  return context;
};

    

    



