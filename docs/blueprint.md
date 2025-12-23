ADHD-Friendly Weekly Planner: Full Application Function Blueprint
This document provides a comprehensive blueprint of all functions required for the fully released ADHD-Friendly Weekly Planner application, integrating MVP features with all proposed future enhancements. It is organized by functional areas, detailing purpose, inputs, outputs, and dependencies for each function.

I. Core Application Initialization & Authentication
This section covers the foundational functions for application setup, user authentication, and global state management.

initializeFirebaseApp()

Purpose: Initializes the Firebase application instance using the provided configuration.

Inputs: firebaseConfig (object, from __firebase_config).

Outputs: Returns Firebase app instance.

Dependencies: Firebase SDK (initializeApp).

Notes: Called once at application startup.

setupFirebaseAuthListener()

Purpose: Sets up an authentication state listener to manage user sessions and update userId.

Inputs: auth (Firebase Auth instance), setUserId (React state setter), setIsAuthReady (React state setter).

Outputs: None (side effect: updates React state).

Dependencies: Firebase Auth SDK (onAuthStateChanged).

Notes: Essential for managing user context and ensuring Firestore operations only occur after authentication is ready.

signInUser()

Purpose: Authenticates the user, either via custom token or anonymously.

Inputs: auth (Firebase Auth instance), initialAuthToken (string, from __initial_auth_token).

Outputs: None (side effect: user signs in).

Dependencies: Firebase Auth SDK (signInWithCustomToken, signInAnonymously).

Notes: Called once after Firebase app initialization.

getFirestoreInstance()

Purpose: Retrieves the Firestore database instance.

Inputs: app (Firebase app instance).

Outputs: Returns Firebase db instance.

Dependencies: Firebase Firestore SDK (getFirestore).

AuthContext.Provider

Purpose: Provides db, auth, userId, isAuthReady to all descendant components.

Inputs: children (React nodes).

Outputs: React Context Provider.

Dependencies: React Context API.

II. Core Planning Functionality
These functions manage the creation, retrieval, updating, and deletion of tasks, along with weekly navigation.

fetchTasksForWeek(userId, db, weekOffset)

Purpose: Retrieves all tasks for a specific week relative to the current date.

Inputs: userId (string), db (Firestore instance), weekOffset (number, e.g., 0 for current, -1 for previous).

Outputs: Returns a Promise resolving to an array of task objects.

Dependencies: Firestore (collection, query, where, onSnapshot).

Notes: Uses onSnapshot for real-time updates. Filters by userId and dueDate range for the given week.

addTask(userId, db, taskData)

Purpose: Adds a new task to Firestore.

Inputs: userId (string), db (Firestore instance), taskData (object: title, description, dueDate, priority, subTasks, etc.).

Outputs: Returns a Promise resolving to the new document reference.

Dependencies: Firestore (collection, addDoc).

Notes: Automatically sets createdAt and isCompleted: false.

updateTask(userId, db, taskId, updatedFields)

Purpose: Updates specific fields of an existing task.

Inputs: userId (string), db (Firestore instance), taskId (string), updatedFields (object).

Outputs: Returns a Promise resolving when update is complete.

Dependencies: Firestore (doc, updateDoc).

deleteTask(userId, db, taskId)

Purpose: Deletes a task from Firestore.

Inputs: userId (string), db (Firestore instance), taskId (string).

Outputs: Returns a Promise resolving when deletion is complete.

Dependencies: Firestore (doc, deleteDoc).

markTaskComplete(userId, db, taskId, isCompleted)

Purpose: Toggles the completion status of a task.

Inputs: userId (string), db (Firestore instance), taskId (string), isCompleted (boolean).

Outputs: Returns a Promise.

Dependencies: updateTask.

Notes: Triggers displayPositiveReinforcement() upon completion.

addOrUpdateSubTask(userId, db, taskId, subTaskData)

Purpose: Adds a new sub-task or updates an existing one for a given task.

Inputs: userId (string), db (Firestore instance), taskId (string), subTaskData (object: {id, text, isCompleted}).

Outputs: Returns a Promise.

Dependencies: updateTask (by updating the subTasks array within the parent task).

Notes: Handles nested sub-tasks if multi-level breakdown is implemented.

deleteSubTask(userId, db, taskId, subTaskId)

Purpose: Removes a sub-task from a given task.

Inputs: userId (string), db (Firestore instance), taskId (string), subTaskId (string).

Outputs: Returns a Promise.

Dependencies: updateTask.

III. ADHD-Specific Enhancements
These functions implement the core features designed to support ADHD challenges.

saveBrainDumpContent(userId, db, content)

Purpose: Saves the current content of the brain dump area to Firestore.

Inputs: userId (string), db (Firestore instance), content (string).

Outputs: Returns a Promise.

Dependencies: Firestore (doc, setDoc).

Notes: Uses setDoc with merge: true to prevent overwriting other fields.

loadBrainDumpContent(userId, db)

Purpose: Retrieves the brain dump content for the current user.

Inputs: userId (string), db (Firestore instance).

Outputs: Returns a Promise resolving to a string (content) or null.

Dependencies: Firestore (doc, getDoc).

Notes: Uses onSnapshot for real-time updates.

convertBrainDumpToTask(userId, db, brainDumpText)

Purpose: Converts a selected portion of brain dump text into a new task.

Inputs: userId (string), db (Firestore instance), brainDumpText (string).

Outputs: None (side effect: opens TaskForm with pre-filled data).

Dependencies: addTask (after user confirmation/editing in form).

Notes: In future, could use LLM to suggest dueDate or priority.

assignTaskToToday(userId, db, taskId, isToday)

Purpose: Marks a task for "Today's Focus."

Inputs: userId (string), db (Firestore instance), taskId (string), isToday (boolean).

Outputs: Returns a Promise.

Dependencies: updateTask.

Notes: Could update a focusDate field or simply filter by dueDate being today.

applyPriorityColor(priority)

Purpose: Returns Tailwind CSS classes for task background based on priority.

Inputs: priority (string: "High", "Medium", "Low").

Outputs: Returns a string of Tailwind classes.

Dependencies: None.

Notes: Uses predefined pastel color mapping.

IV. Feedback & Support Functions
These functions provide visual progress tracking, positive reinforcement, and gentle reminders.

calculateWeeklyProgress(tasks)

Purpose: Calculates the percentage of completed tasks for the current week.

Inputs: tasks (array of task objects for the week).

Outputs: Returns a number (percentage).

Dependencies: None.

calculateDailyProgress(tasks, day)

Purpose: Calculates the percentage of completed tasks for a specific day.

Inputs: tasks (array of task objects for the week), day (Date object for the specific day).

Outputs: Returns a number (percentage).

Dependencies: None.

displayPositiveReinforcement()

Purpose: Shows a random positive message to the user.

Inputs: None.

Outputs: None (side effect: displays toast notification).

Dependencies: UI component for toast notifications.

Notes: Triggered by markTaskComplete.

getUpcomingTasks(tasks, daysAhead)

Purpose: Filters tasks that are due within a specified number of days.

Inputs: tasks (array of task objects), daysAhead (number).

Outputs: Returns an array of upcoming task objects.

Dependencies: None.

showGentleReminder(task)

Purpose: Displays a subtle in-app reminder for an upcoming task.

Inputs: task (task object).

Outputs: None (side effect: displays banner/visual cue).

Dependencies: UI component for gentle reminders.

Notes: Could be triggered by a periodic check or onSnapshot for tasks nearing dueDate.

V. Adaptive Scheduling and Energy Management (Future Enhancements)
These functions are crucial for the application's unique adaptive capabilities.

fetchBiometricData(wearableType)

Purpose: Integrates with wearable APIs to fetch biometric data (sleep, HR, HRV, activity).

Inputs: wearableType (string: "Oura", "AppleWatch", "Fitbit", etc.).

Outputs: Returns a Promise resolving to biometric data object.

Dependencies: External wearable APIs, user consent/authentication with wearable service.

Notes: Requires secure API key management and user authorization flows.

logSubjectiveEnergy(userId, db, energyLevel, mood, stress, focus)

Purpose: Allows users to manually log their perceived energy and emotional states.

Inputs: userId (string), db (Firestore instance), energyLevel (number/string), mood (string), stress (number/string), focus (number/string).

Outputs: Returns a Promise.

Dependencies: Firestore (addDoc to a dailyLogs collection).

predictEnergyLevels(historicalBiometrics, historicalSubjectiveLogs, circadianData)

Purpose: Predicts future energy peaks and dips based on historical data and circadian rhythms.

Inputs: historicalBiometrics (array), historicalSubjectiveLogs (array), circadianData (object, e.g., learned sleep patterns).

Outputs: Returns an array of predicted energy levels over time (e.g., hourly).

Dependencies: Internal AI/ML model (client-side or server-side).

Notes: This is the core of the adaptive algorithm.

adaptiveScheduleTasks(userId, db, tasks, predictedEnergyLevels)

Purpose: Recommends optimal scheduling for tasks based on predicted energy.

Inputs: userId (string), db (Firestore instance), tasks (array of task objects), predictedEnergyLevels (array).

Outputs: Returns a Promise resolving to an array of tasks with updated suggestedTimeSlot or suggestedDay.

Dependencies: updateTask.

Notes: Prioritizes deep work during peak energy, lighter tasks during dips.

proposeReschedule(userId, db, taskId, newTime)

Purpose: Proactively suggests rescheduling a task if real-time energy is low or an unexpected event occurs.

Inputs: userId (string), db (Firestore instance), taskId (string), newTime (timestamp).

Outputs: None (side effect: displays a UI prompt for rescheduling).

Dependencies: updateTask, real-time energy monitoring.

generateEnergyHeatmap(predictedEnergyLevels, actualEnergyLevels)

Purpose: Visualizes predicted and actual energy levels throughout the day/week.

Inputs: predictedEnergyLevels (array), actualEnergyLevels (array).

Outputs: Returns data for rendering a heatmap/curve.

Dependencies: Charting library (e.g., Recharts).

VI. AI-Powered Personalized Coaching and Emotional Regulation (Future Enhancements)
These functions leverage LLMs and user data for intelligent feedback and emotional support.

analyzeMoodPatterns(userId, db)

Purpose: Identifies recurring patterns in user mood and emotional logs.

Inputs: userId (string), db (Firestore instance).

Outputs: Returns an object describing patterns (e.g., "stress tends to be high on Mondays").

Dependencies: Firestore (dailyLogs collection), internal analytics.

generateCBTExercise(topic)

Purpose: Provides a short, interactive CBT exercise related to a specific ADHD challenge.

Inputs: topic (string: "procrastination", "rejection sensitive dysphoria", "time management").

Outputs: Returns an object containing exercise steps, prompts.

Dependencies: Pre-defined CBT exercise library or LLM call.

promptCognitiveReframing(userId, db, negativeThought)

Purpose: Guides the user through reframing a negative thought.

Inputs: userId (string), db (Firestore instance), negativeThought (string).

Outputs: Returns a Promise resolving to AI-generated reframing suggestions.

Dependencies: Gemini API (LLM call).

Example LLM Call:

let chatHistory = [{ role: "user", parts: [{ text: `Help me reframe this negative thought: "${negativeThought}". Provide a more constructive perspective for someone with ADHD. Keep it concise and empathetic.` }] }];
const payload = { contents: chatHistory };
// ... fetch call to Gemini API ...

playGuidedMindfulness(exerciseType)

Purpose: Plays a guided mindfulness or breathing exercise.

Inputs: exerciseType (string: "short breath", "focus meditation").

Outputs: None (side effect: plays audio).

Dependencies: Audio playback library, pre-recorded audio files.

scaffoldEmotionalExpression(userId, db, rawEmotion)

Purpose: Helps users articulate complex feelings by providing prompts or frameworks.

Inputs: userId (string), db (Firestore instance), rawEmotion (string, e.g., "I feel bad").

Outputs: Returns a Promise resolving to AI-generated prompts for deeper reflection.

Dependencies: Gemini API (LLM call).

Example LLM Call:

let chatHistory = [{ role: "user", parts: [{ text: `The user expressed: "${rawEmotion}". Provide a few prompts to help them explore this feeling further, specifically for someone who might struggle with emotional articulation due to ADHD.` }] }];
const payload = { contents: chatHistory };
// ... fetch call to Gemini API ...

sendEmpatheticNudge(userId, db, nudgeType, contextData)

Purpose: Delivers adaptive, soft-touch nudges based on user behavior and context.

Inputs: userId (string), db (Firestore instance), nudgeType (string: "inactivity", "tab_churn", "low_energy"), contextData (object).

Outputs: None (side effect: displays UI notification/message).

Dependencies: Gemini API (LLM call for personalized message), real-time user activity monitoring.

Example LLM Call for nudge message:

let chatHistory = [{ role: "user", parts: [{ text: `The user is currently showing signs of ${nudgeType} with context: ${JSON.stringify(contextData)}. Provide a gentle, empathetic, and non-intrusive nudge for someone with ADHD to help them re-center or reflect.` }] }];
const payload = { contents: chatHistory };
// ... fetch call to Gemini API ...

VII. Integrated Financial Wellness Management (Future Enhancements)
These functions manage financial data, budgeting, and impulse control.

connectBankAccount(userId, db, bankCredentials)

Purpose: Securely connects to user's bank accounts via a financial API.

Inputs: userId (string), db (Firestore instance), bankCredentials (object, securely handled).

Outputs: Returns a Promise resolving to connection status.

Dependencies: Third-party financial aggregation API (e.g., Plaid, Finicity).

Notes: Requires robust security and compliance.

fetchTransactions(userId, db)

Purpose: Retrieves recent financial transactions from connected accounts.

Inputs: userId (string), db (Firestore instance).

Outputs: Returns a Promise resolving to an array of transaction objects.

Dependencies: Connected bank accounts.

setSpendingLimit(userId, db, category, limitAmount)

Purpose: Allows users to set spending limits for specific categories.

Inputs: userId (string), db (Firestore instance), category (string), limitAmount (number).

Outputs: Returns a Promise.

Dependencies: Firestore (userSettings collection).

monitorImpulseSpending(userId, db, transaction)

Purpose: Detects potential impulse purchases and provides a "reality check."

Inputs: userId (string), db (Firestore instance), transaction (object).

Outputs: None (side effect: displays UI prompt).

Dependencies: fetchTransactions, setSpendingLimit, predefined rules.

Notes: Could integrate with browser extensions to block shopping sites.

automateBillPayment(userId, db, billDetails)

Purpose: Sets up automated payments for recurring bills.

Inputs: userId (string), db (Firestore instance), billDetails (object: amount, dueDate, account).

Outputs: Returns a Promise.

Dependencies: Third-party payment gateway or direct bank integration.

remindBillDue(userId, db, bill)

Purpose: Sends persistent reminders for upcoming bill due dates.

Inputs: userId (string), db (Firestore instance), bill (bill object).

Outputs: None (side effect: displays UI notification).

Dependencies: automateBillPayment (data source), reminder system.

setSavingsGoal(userId, db, goalName, targetAmount, targetDate)

Purpose: Allows users to define financial savings goals.

Inputs: userId (string), db (Firestore instance), goalName (string), targetAmount (number), targetDate (timestamp).

Outputs: Returns a Promise.

Dependencies: Firestore (savingsGoals collection).

trackSavingsProgress(userId, db, goalId)

Purpose: Calculates and visualizes progress towards a savings goal.

Inputs: userId (string), db (Firestore instance), goalId (string).

Outputs: Returns object with currentAmount, progressPercentage.

Dependencies: setSavingsGoal, fetchTransactions.

generateBudgetVisuals(userId, db, transactions)

Purpose: Creates visual representations (pie charts, bar graphs) of income and expenses.

Inputs: userId (string), db (Firestore instance), transactions (array).

Outputs: Returns data for charting.

Dependencies: Charting library (e.g., Recharts).

VIII. Unique Features and Holistic Support Ecosystem (Future Enhancements)
These functions provide advanced, comprehensive support beyond traditional planning.

initiateBodyDoublingSession(userId, db, sessionType)

Purpose: Starts a virtual body doubling session (with community or AI).

Inputs: userId (string), db (Firestore instance), sessionType (string: "community", "AI").

Outputs: Returns a Promise resolving to session ID.

Dependencies: WebRTC for video/audio (community), Gemini API for AI companion.

Notes: Requires peer-to-peer connection or AI interaction logic.

triggerReward(userId, db, rewardType)

Purpose: Activates a personalized, gamified reward for task completion/milestone.

Inputs: userId (string), db (Firestore instance), rewardType (string: "virtual_pet_animation", "unlock_custom_theme", "reward_task").

Outputs: None (side effect: displays animation, unlocks feature).

Dependencies: Gamification system state.

retrieveContextualInfo(userId, db, contextQuery)

Purpose: Fetches and summarizes relevant information based on current task or user context.

Inputs: userId (string), db (Firestore instance), contextQuery (string or object, e.g., current task title, meeting notes).

Outputs: Returns a Promise resolving to summarized information.

Dependencies: Firestore (user's notes, meeting logs), Gemini API (LLM for summarization).

Example LLM Call:

let chatHistory = [{ role: "user", parts: [{ text: `Summarize the key points from these notes related to the current task "${currentTaskTitle}": "${notesContent}".` }] }];
const payload = { contents: chatHistory };
// ... fetch call to Gemini API ...

assistSocialCommunication(userId, db, communicationType, draftContent)

Purpose: Provides assistance in drafting messages or preparing for conversations.

Inputs: userId (string), db (Firestore instance), communicationType (string: "email", "message", "talking_points"), draftContent (string).

Outputs: Returns a Promise resolving to AI-suggested improvements (tone, clarity).

Dependencies: Gemini API (LLM call).

Example LLM Call:

let chatHistory = [{ role: "user", parts: [{ text: `Review this draft for a ${communicationType}: "${draftContent}". Suggest improvements for tone, clarity, and conciseness, especially for someone with ADHD who might struggle with social nuances.` }] }];
const payload = { contents: chatHistory };
// ... fetch call to Gemini API ...

setMedicationReminder(userId, db, medicationDetails)

Purpose: Sets customizable reminders for medication intake.

Inputs: userId (string), db (Firestore instance), medicationDetails (object: name, dosage, time, frequency).

Outputs: Returns a Promise.

Dependencies: Firestore (medicationReminders collection), local notification system.

logSymptom(userId, db, symptomType, severity, notes)

Purpose: Allows users to track ADHD symptom severity.

Inputs: userId (string), db (Firestore instance), symptomType (string), severity (number), notes (string).

Outputs: Returns a Promise.

Dependencies: Firestore (symptomLogs collection).

analyzeSymptomPatterns(userId, db)

Purpose: Correlates symptom severity with medication, sleep, activity, etc.

Inputs: userId (string), db (Firestore instance).

Outputs: Returns an object describing correlations/patterns.

Dependencies: logSymptom, fetchBiometricData, logSubjectiveEnergy, internal analytics.

getEnvironmentalContext()

Purpose: Retrieves relevant environmental data (e.g., weather, noise level).

Inputs: None.

Outputs: Returns an object with context data.

Dependencies: Device sensors (if available), weather API.

suggestContextualTask(userId, db, currentContext)

Purpose: Suggests tasks suitable for the current environmental context.

Inputs: userId (string), db (Firestore instance), currentContext (object).

Outputs: Returns a Promise resolving to a suggested task.

Dependencies: getEnvironmentalContext, fetchTasksForWeek, internal logic.

IX. Utility & UI Functions
These are general helper functions for UI interactions and data handling.

showToast(message, type)

Purpose: Displays a temporary notification message.

Inputs: message (string), type (string: "success", "error", "info").

Outputs: None (side effect: renders toast).

Dependencies: UI component for toast notifications.

showModal(component, props)

Purpose: Displays a modal dialog with a specified component.

Inputs: component (React component), props (object).

Outputs: None (side effect: renders modal).

Dependencies: UI component for modals.

formatDate(timestamp)

Purpose: Formats a Firestore timestamp into a readable date string.

Inputs: timestamp (Firestore Timestamp object).

Outputs: Returns a string.

Dependencies: Date formatting library (e.g., date-fns).

generateUniqueId()

Purpose: Generates a unique ID for sub-tasks or other internal elements.

Inputs: None.

Outputs: Returns a string.

Dependencies: crypto.randomUUID() or similar.

handleDragAndDrop(source, destination, draggableId)

Purpose: Manages the logic for drag-and-drop interactions (e.g., moving tasks between days).

Inputs: source (object), destination (object), draggableId (string).

Outputs: None (side effect: updates task state/Firestore).

Dependencies: Drag-and-drop library (e.g., react-beautiful-dnd).

This blueprint provides a detailed functional specification for the ADHD-Friendly Weekly Planner, guiding the development team through the implementation of each feature from core planning to advanced AI-powered holistic support.