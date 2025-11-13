import { useState, useEffect, useCallback } from 'react';
import { User } from '../types';
import { USER_STORAGE_KEY } from '../constants';

const getXpForNextLevel = (level: number) => {
  return Math.floor(50 * Math.pow(level, 1.5));
};

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [xpForNextLevel, setXpForNextLevel] = useState(getXpForNextLevel(1));

  // Load user from local storage
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setXpForNextLevel(getXpForNextLevel(parsedUser.level));
      }
    } catch (error) {
      console.error("Failed to load user from local storage", error);
    }
    setIsInitialized(true);
  }, []);

  // Persist user data
  useEffect(() => {
    if (isInitialized && user) {
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } catch (error) {
        console.error("Failed to save user to local storage", error);
      }
    }
  }, [user, isInitialized]);

  const saveUser = useCallback((name: string, avatar: string | null) => {
    const newUser: User = {
      name,
      avatar,
      xp: 0,
      level: 1,
    };
    setUser(newUser);
    setXpForNextLevel(getXpForNextLevel(1));
  }, []);

  const addXp = useCallback((amount: number) => {
    setUser(currentUser => {
      if (!currentUser) return null;

      let newXp = currentUser.xp + amount;
      let newLevel = currentUser.level;
      let xpToLevelUp = getXpForNextLevel(newLevel);

      while (newXp >= xpToLevelUp) {
        newXp -= xpToLevelUp;
        newLevel++;
        xpToLevelUp = getXpForNextLevel(newLevel);
      }
      
      setXpForNextLevel(xpToLevelUp);
      return { ...currentUser, xp: newXp, level: newLevel };
    });
  }, []);

  return { user, isInitialized, saveUser, addXp, xpForNextLevel };
};
