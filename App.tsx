import React, { useState, useMemo } from 'react';
import Header from './components/Header';
import TaskList from './components/TaskList';
import TaskModal from './components/AddTaskModal';
import Navigation, { View } from './components/Navigation';
import WelcomeScreen from './components/WelcomeScreen';
import ProfileBar from './components/ProfileBar';
import { useTasks } from './hooks/useTasks';
import { useUser } from './hooks/useUser';
import { Task } from './types';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [activeView, setActiveView] = useState<View>('today');
  
  const { user, isInitialized, saveUser, addXp, xpForNextLevel } = useUser();

  const { tasks, addTask, updateTask, deleteTask, toggleTask } = useTasks({
    onTaskCreated: () => addXp(1),
    onTaskCompleted: (xp, completionCount) => addXp(xp),
  });

  const handleOpenAddTaskModal = () => {
    setTaskToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditTaskModal = (task: Task) => {
    setTaskToEdit(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTaskToEdit(null);
  };

  const filteredTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const isDueToday = (task: Task) => {
      const dueDate = new Date(task.dueDate);
      return dueDate >= today && dueDate < tomorrow && !task.isCompleted;
    };

    return {
      today: tasks.filter(isDueToday),
      daily: tasks.filter(t => t.recurrence.type === 'daily'),
      weekly: tasks.filter(t => t.recurrence.type === 'weekly'),
      monthly: tasks.filter(t => t.recurrence.type === 'monthly'),
    };
  }, [tasks]);

  const tasksToDisplay = {
    today: filteredTasks.today,
    daily: filteredTasks.daily,
    weekly: filteredTasks.weekly,
    monthly: filteredTasks.monthly,
  }[activeView];

  const viewTitle = {
    today: "Today's Tasks",
    daily: 'All Daily Tasks',
    weekly: 'All Weekly Tasks',
    monthly: 'All Monthly Tasks',
  }[activeView];

  if (!isInitialized) {
    return null; // or a loading spinner
  }

  if (!user) {
    return <WelcomeScreen onSave={saveUser} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 font-sans text-slate-900 dark:text-slate-100 pb-24">
      <Header onAddTaskClick={handleOpenAddTaskModal} />
      <Navigation activeView={activeView} setActiveView={setActiveView} />

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <TaskList 
          title={viewTitle} 
          tasks={tasksToDisplay}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onEdit={handleOpenEditTaskModal}
        />
      </main>

      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onAddTask={addTask}
        onUpdateTask={updateTask}
        taskToEdit={taskToEdit}
      />

      <ProfileBar user={user} xpForNextLevel={xpForNextLevel} />
    </div>
  );
}

export default App;
