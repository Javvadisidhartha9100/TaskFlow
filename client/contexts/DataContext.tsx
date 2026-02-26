import React, { createContext, useContext, useState, useEffect } from "react";

export interface Reminder {
  id: string;
  title: string;
  description?: string;
  date: string;
  time?: string;
  type: "reminder" | "birthday" | "event";
  completed: boolean;
}

export interface TodoItem {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  completed: boolean;
}

export interface WorkSession {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number; // in hours
  hourlyRate: number;
  notes?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  isProtected: boolean;
  passwordHash?: string; // encrypted password
  color?: string; // note color (optional)
}

export interface RecurringTask {
  id: string;
  title: string;
  description?: string;
  frequency: "daily" | "weekly" | "monthly" | "yearly";
  daysOfWeek?: number[]; // 0-6 for weekly
  dayOfMonth?: number; // 1-31 for monthly
  nextDueDate: string; // ISO date
  completed: boolean;
  lastCompletedDate?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetValue: number;
  currentValue: number;
  unit: string; // e.g., "hours", "tasks", "%"
  targetDate: string; // ISO date
  category: "productivity" | "health" | "learning" | "financial" | "personal";
  completed: boolean;
  progress: number; // percentage 0-100
  createdAt: string;
  updatedAt: string;
}

export interface Birthday {
  id: string;
  name: string;
  date: string; // ISO date format (YYYY-MM-DD)
  month: number; // 1-12 for sorting by month
  day: number; // 1-31 for sorting by day
  age?: number; // calculated age
  reminderIds?: string[]; // linked reminder IDs for auto-generated reminders
  createdAt: string;
  updatedAt: string;
}

interface DataContextType {
  reminders: Reminder[];
  todos: TodoItem[];
  workSessions: WorkSession[];
  notes: Note[];
  recurringTasks: RecurringTask[];
  goals: Goal[];
  birthdays: Birthday[];
  lastSaveTime: number;
  addReminder: (reminder: Omit<Reminder, "id">) => void;
  updateReminder: (id: string, reminder: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  addTodo: (todo: Omit<TodoItem, "id">) => void;
  updateTodo: (id: string, todo: Partial<TodoItem>) => void;
  deleteTodo: (id: string) => void;
  addWorkSession: (session: Omit<WorkSession, "id">) => void;
  updateWorkSession: (id: string, session: Partial<WorkSession>) => void;
  deleteWorkSession: (id: string) => void;
  addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => void;
  updateNote: (id: string, note: Partial<Omit<Note, "id" | "createdAt">>) => void;
  deleteNote: (id: string) => void;
  verifyNotePassword: (noteId: string, password: string) => boolean;
  addRecurringTask: (task: Omit<RecurringTask, "id" | "createdAt">) => void;
  updateRecurringTask: (id: string, task: Partial<RecurringTask>) => void;
  deleteRecurringTask: (id: string) => void;
  completeRecurringTask: (id: string) => void;
  getUpcomingRecurringTasks: () => RecurringTask[];
  addGoal: (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => void;
  updateGoal: (id: string, goal: Partial<Omit<Goal, "id" | "createdAt" | "updatedAt">>) => void;
  deleteGoal: (id: string) => void;
  getActiveGoals: () => Goal[];
  addBirthday: (birthday: Omit<Birthday, "id" | "createdAt" | "updatedAt">) => void;
  updateBirthday: (id: string, birthday: Partial<Omit<Birthday, "id" | "createdAt" | "updatedAt">>) => void;
  deleteBirthday: (id: string) => void;
  getBirthdaysByMonth: (month: number) => Birthday[];
  getUpcomingBirthdays: (days?: number) => Birthday[];
  getTotalWorkHours: () => number;
  getTotalEarnings: () => number;
  getTodayTodos: () => TodoItem[];
  getTodayReminders: () => Reminder[];
  exportToExcel: () => void;
  importFromExcel: (file: File) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [workSessions, setWorkSessions] = useState<WorkSession[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [recurringTasks, setRecurringTasks] = useState<RecurringTask[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [lastSaveTime, setLastSaveTime] = useState<number>(Date.now());

  // Load data from localStorage on mount
  useEffect(() => {
    const savedReminders = localStorage.getItem("reminders");
    const savedTodos = localStorage.getItem("todos");
    const savedWorkSessions = localStorage.getItem("workSessions");
    const savedNotes = localStorage.getItem("notes");
    const savedRecurringTasks = localStorage.getItem("recurringTasks");
    const savedGoals = localStorage.getItem("goals");
    const savedBirthdays = localStorage.getItem("birthdays");

    if (savedReminders) setReminders(JSON.parse(savedReminders));
    if (savedTodos) setTodos(JSON.parse(savedTodos));
    if (savedWorkSessions) setWorkSessions(JSON.parse(savedWorkSessions));
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    if (savedRecurringTasks) setRecurringTasks(JSON.parse(savedRecurringTasks));
    if (savedGoals) setGoals(JSON.parse(savedGoals));
    if (savedBirthdays) setBirthdays(JSON.parse(savedBirthdays));
  }, []);

  // Auto-save reminders to localStorage
  useEffect(() => {
    localStorage.setItem("reminders", JSON.stringify(reminders));
    setLastSaveTime(Date.now());
  }, [reminders]);

  // Auto-save todos to localStorage
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
    setLastSaveTime(Date.now());
  }, [todos]);

  // Auto-save work sessions to localStorage
  useEffect(() => {
    localStorage.setItem("workSessions", JSON.stringify(workSessions));
    setLastSaveTime(Date.now());
  }, [workSessions]);

  // Auto-save notes to localStorage
  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
    setLastSaveTime(Date.now());
  }, [notes]);

  // Auto-save recurring tasks to localStorage
  useEffect(() => {
    localStorage.setItem("recurringTasks", JSON.stringify(recurringTasks));
    setLastSaveTime(Date.now());
  }, [recurringTasks]);

  // Auto-save goals to localStorage
  useEffect(() => {
    localStorage.setItem("goals", JSON.stringify(goals));
    setLastSaveTime(Date.now());
  }, [goals]);

  // Auto-save birthdays to localStorage
  useEffect(() => {
    localStorage.setItem("birthdays", JSON.stringify(birthdays));
    setLastSaveTime(Date.now());
  }, [birthdays]);

  const addReminder = (reminder: Omit<Reminder, "id">) => {
    const newReminder: Reminder = {
      ...reminder,
      id: Date.now().toString(),
    };
    setReminders([...reminders, newReminder]);
  };

  const updateReminder = (id: string, reminder: Partial<Reminder>) => {
    setReminders(
      reminders.map((r) => (r.id === id ? { ...r, ...reminder } : r))
    );
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  const addTodo = (todo: Omit<TodoItem, "id">) => {
    const newTodo: TodoItem = {
      ...todo,
      id: Date.now().toString(),
    };
    setTodos([...todos, newTodo]);
  };

  const updateTodo = (id: string, todo: Partial<TodoItem>) => {
    setTodos(todos.map((t) => (t.id === id ? { ...t, ...todo } : t)));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter((t) => t.id !== id));
  };

  const addWorkSession = (session: Omit<WorkSession, "id">) => {
    const newSession: WorkSession = {
      ...session,
      id: Date.now().toString(),
    };
    setWorkSessions([...workSessions, newSession]);
  };

  const updateWorkSession = (id: string, session: Partial<WorkSession>) => {
    setWorkSessions(
      workSessions.map((ws) => (ws.id === id ? { ...ws, ...session } : ws))
    );
  };

  const deleteWorkSession = (id: string) => {
    setWorkSessions(workSessions.filter((ws) => ws.id !== id));
  };

  // Simple password hashing function (for frontend use)
  const hashPassword = (password: string): string => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  };

  const addNote = (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => {
    const newNote: Note = {
      ...note,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      passwordHash: note.passwordHash ? hashPassword(note.passwordHash) : undefined,
    };
    setNotes([...notes, newNote]);
  };

  const updateNote = (id: string, note: Partial<Omit<Note, "id" | "createdAt">>) => {
    setNotes(
      notes.map((n) =>
        n.id === id
          ? {
              ...n,
              ...note,
              updatedAt: new Date().toISOString(),
              passwordHash: note.passwordHash ? hashPassword(note.passwordHash) : n.passwordHash,
            }
          : n
      )
    );
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const verifyNotePassword = (noteId: string, password: string): boolean => {
    const note = notes.find((n) => n.id === noteId);
    if (!note || !note.passwordHash) return true; // No password protection
    return note.passwordHash === hashPassword(password);
  };

  // Recurring Tasks Methods
  const addRecurringTask = (task: Omit<RecurringTask, "id" | "createdAt">) => {
    const newTask: RecurringTask = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    setRecurringTasks([...recurringTasks, newTask]);
  };

  const updateRecurringTask = (id: string, task: Partial<RecurringTask>) => {
    setRecurringTasks(
      recurringTasks.map((t) => (t.id === id ? { ...t, ...task } : t))
    );
  };

  const deleteRecurringTask = (id: string) => {
    setRecurringTasks(recurringTasks.filter((t) => t.id !== id));
  };

  const completeRecurringTask = (id: string) => {
    const task = recurringTasks.find((t) => t.id === id);
    if (!task) return;

    const today = new Date();
    let nextDueDate = new Date(task.nextDueDate);

    // Calculate next due date based on frequency
    switch (task.frequency) {
      case "daily":
        nextDueDate.setDate(nextDueDate.getDate() + 1);
        break;
      case "weekly":
        nextDueDate.setDate(nextDueDate.getDate() + 7);
        break;
      case "monthly":
        nextDueDate.setMonth(nextDueDate.getMonth() + 1);
        break;
      case "yearly":
        nextDueDate.setFullYear(nextDueDate.getFullYear() + 1);
        break;
    }

    updateRecurringTask(id, {
      completed: true,
      lastCompletedDate: today.toISOString().split("T")[0],
      nextDueDate: nextDueDate.toISOString().split("T")[0],
    });
  };

  const getUpcomingRecurringTasks = (): RecurringTask[] => {
    const today = new Date().toISOString().split("T")[0];
    return recurringTasks
      .filter((t) => t.nextDueDate <= today || !t.completed)
      .sort((a, b) => new Date(a.nextDueDate).getTime() - new Date(b.nextDueDate).getTime());
  };

  // Goals Methods
  const addGoal = (goal: Omit<Goal, "id" | "createdAt" | "updatedAt">) => {
    const newGoal: Goal = {
      ...goal,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      progress: goal.currentValue > 0 ? Math.round((goal.currentValue / goal.targetValue) * 100) : 0,
    };
    setGoals([...goals, newGoal]);
  };

  const updateGoal = (id: string, goal: Partial<Omit<Goal, "id" | "createdAt" | "updatedAt">>) => {
    setGoals(
      goals.map((g) => {
        if (g.id === id) {
          const updated = { ...g, ...goal, updatedAt: new Date().toISOString() };
          // Recalculate progress if currentValue changed
          if (goal.currentValue !== undefined) {
            updated.progress = Math.round((updated.currentValue / updated.targetValue) * 100);
            updated.completed = updated.progress >= 100;
          }
          return updated;
        }
        return g;
      })
    );
  };

  const deleteGoal = (id: string) => {
    setGoals(goals.filter((g) => g.id !== id));
  };

  const getActiveGoals = (): Goal[] => {
    const today = new Date();
    return goals.filter(
      (g) => !g.completed && new Date(g.targetDate) >= today
    );
  };

  const getTotalWorkHours = (): number => {
    return workSessions.reduce((total, session) => total + session.duration, 0);
  };

  const getTotalEarnings = (): number => {
    return workSessions.reduce(
      (total, session) => total + session.duration * session.hourlyRate,
      0
    );
  };

  const getTodayTodos = (): TodoItem[] => {
    const today = new Date().toISOString().split("T")[0];
    return todos.filter((t) => t.dueDate === today && !t.completed);
  };

  const getTodayReminders = (): Reminder[] => {
    const today = new Date().toISOString().split("T")[0];
    return reminders.filter((r) => r.date === today && !r.completed);
  };

  // Birthday Methods
  const addBirthday = (birthday: Omit<Birthday, "id" | "createdAt" | "updatedAt">) => {
    // Parse date string directly to avoid timezone issues
    const [year, monthStr, dayStr] = birthday.date.split("-").map(Number);
    const month = monthStr;
    const day = dayStr;

    // Generate IDs
    const birthdayId = Date.now().toString();
    const currentYear = new Date().getFullYear();
    const reminderIds: string[] = [];
    const newReminders: Reminder[] = [];

    // Create reminders for the next 10 years (annual birthdays)
    for (let i = 0; i < 10; i++) {
      const reminderId = (Date.now() + i + 1).toString();
      reminderIds.push(reminderId);

      const reminderDate = new Date(currentYear + i, month - 1, day);
      reminderDate.setHours(0, 0, 0, 0);
      const reminderDateStr = reminderDate.toISOString().split("T")[0];

      const newReminder: Reminder = {
        id: reminderId,
        title: `🎂 ${birthday.name}'s Birthday`,
        date: reminderDateStr,
        type: "birthday",
        completed: false,
      };

      newReminders.push(newReminder);
    }

    // Create the birthday with all reminder IDs
    const newBirthday: Birthday = {
      ...birthday,
      id: birthdayId,
      month,
      day,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reminderIds,
    };

    // Add both at the same time
    setBirthdays([...birthdays, newBirthday]);
    setReminders([...reminders, ...newReminders]);
  };

  const updateBirthday = (id: string, birthday: Partial<Omit<Birthday, "id" | "createdAt" | "updatedAt">>) => {
    setBirthdays(
      birthdays.map((b) => {
        if (b.id === id) {
          const updated = { ...b, ...birthday, updatedAt: new Date().toISOString() };

          // If date changed, update related reminders
          if (birthday.date) {
            // Parse date string directly to avoid timezone issues
            const [, monthStr, dayStr] = birthday.date.split("-").map(Number);
            updated.month = monthStr;
            updated.day = dayStr;

            // Update reminder dates for all years if reminders exist
            if (b.reminderIds && b.reminderIds.length > 0) {
              const currentYear = new Date().getFullYear();

              setReminders(
                reminders.map((r) => {
                  const reminderIndex = b.reminderIds.indexOf(r.id);
                  if (reminderIndex !== -1) {
                    // Update this reminder's date based on its year offset
                    const reminderDate = new Date(currentYear + reminderIndex, updated.month - 1, updated.day);
                    reminderDate.setHours(0, 0, 0, 0);
                    const reminderDateStr = reminderDate.toISOString().split("T")[0];

                    return {
                      ...r,
                      date: reminderDateStr,
                      title: `🎂 ${updated.name}'s Birthday`,
                    };
                  }
                  return r;
                })
              );
            }
          }

          return updated;
        }
        return b;
      })
    );
  };

  const deleteBirthday = (id: string) => {
    const birthday = birthdays.find((b) => b.id === id);

    // Delete associated reminders (all years)
    if (birthday && birthday.reminderIds) {
      const reminderIdsToDelete = new Set(birthday.reminderIds);
      setReminders(reminders.filter((r) => !reminderIdsToDelete.has(r.id)));
    }

    setBirthdays(birthdays.filter((b) => b.id !== id));
  };

  const getBirthdaysByMonth = (month: number): Birthday[] => {
    return birthdays
      .filter((b) => b.month === month)
      .sort((a, b) => a.day - b.day);
  };

  const getUpcomingBirthdays = (days: number = 30): Birthday[] => {
    const today = new Date();
    const upcoming: Birthday[] = [];

    birthdays.forEach((b) => {
      const birthdayDate = new Date();
      birthdayDate.setMonth(b.month - 1);
      birthdayDate.setDate(b.day);

      // If birthday has already passed this year, set it for next year
      if (birthdayDate < today) {
        birthdayDate.setFullYear(today.getFullYear() + 1);
      }

      const timeDiff = birthdayDate.getTime() - today.getTime();
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

      if (daysDiff >= 0 && daysDiff <= days) {
        upcoming.push(b);
      }
    });

    return upcoming.sort((a, b) => {
      const dateA = new Date();
      dateA.setMonth(a.month - 1);
      dateA.setDate(a.day);
      if (dateA < today) dateA.setFullYear(today.getFullYear() + 1);

      const dateB = new Date();
      dateB.setMonth(b.month - 1);
      dateB.setDate(b.day);
      if (dateB < today) dateB.setFullYear(today.getFullYear() + 1);

      return dateA.getTime() - dateB.getTime();
    });
  };

  const exportToExcel = async () => {
    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();

      // Create sheets for each data type
      const remindersSheet = XLSX.utils.json_to_sheet(reminders);
      const todosSheet = XLSX.utils.json_to_sheet(todos);
      const workSessionsSheet = XLSX.utils.json_to_sheet(workSessions);
      const birthdaysSheet = XLSX.utils.json_to_sheet(birthdays);

      XLSX.utils.book_append_sheet(workbook, remindersSheet, "Reminders");
      XLSX.utils.book_append_sheet(workbook, todosSheet, "Todos");
      XLSX.utils.book_append_sheet(workbook, workSessionsSheet, "Work Sessions");
      XLSX.utils.book_append_sheet(workbook, birthdaysSheet, "Birthdays");

      XLSX.writeFile(workbook, `taskflow-data-${new Date().toISOString().split("T")[0]}.xlsx`);
    } catch (error) {
      console.error("Failed to export data:", error);
    }
  };

  const importFromExcel = async (file: File): Promise<void> => {
    const reader = new FileReader();

    return new Promise((resolve, reject) => {
      reader.onload = async (e: ProgressEvent<FileReader>) => {
        try {
          const XLSX = await import("xlsx");
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: "binary" });

          if (workbook.SheetNames.includes("Reminders")) {
            const remindersData = XLSX.utils.sheet_to_json(
              workbook.Sheets["Reminders"]
            );
            setReminders(remindersData);
          }

          if (workbook.SheetNames.includes("Todos")) {
            const todosData = XLSX.utils.sheet_to_json(workbook.Sheets["Todos"]);
            setTodos(todosData);
          }

          if (workbook.SheetNames.includes("Work Sessions")) {
            const workSessionsData = XLSX.utils.sheet_to_json(
              workbook.Sheets["Work Sessions"]
            );
            setWorkSessions(workSessionsData);
          }

          if (workbook.SheetNames.includes("Birthdays")) {
            const birthdaysData = XLSX.utils.sheet_to_json(
              workbook.Sheets["Birthdays"]
            );
            setBirthdays(birthdaysData);
          }

          resolve();
        } catch (error) {
          reject(error);
        }
      };

      reader.readAsBinaryString(file);
    });
  };

  return (
    <DataContext.Provider
      value={{
        reminders,
        todos,
        workSessions,
        notes,
        recurringTasks,
        goals,
        birthdays,
        lastSaveTime,
        addReminder,
        updateReminder,
        deleteReminder,
        addTodo,
        updateTodo,
        deleteTodo,
        addWorkSession,
        updateWorkSession,
        deleteWorkSession,
        addNote,
        updateNote,
        deleteNote,
        verifyNotePassword,
        addRecurringTask,
        updateRecurringTask,
        deleteRecurringTask,
        completeRecurringTask,
        getUpcomingRecurringTasks,
        addGoal,
        updateGoal,
        deleteGoal,
        getActiveGoals,
        addBirthday,
        updateBirthday,
        deleteBirthday,
        getBirthdaysByMonth,
        getUpcomingBirthdays,
        getTotalWorkHours,
        getTotalEarnings,
        getTodayTodos,
        getTodayReminders,
        exportToExcel,
        importFromExcel,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
