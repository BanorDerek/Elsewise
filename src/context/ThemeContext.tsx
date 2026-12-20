// src/context/ThemeContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'react-native';
import { colors, darkTheme, lightTheme, getTheme, ThemeMode, ThemeColors } from '../theme/colors';

const THEME_STORAGE_KEY = '@storyloom:theme';

type ThemeContextType = {
  theme: ThemeColors;
  isDarkMode: boolean;
  toggleTheme: () => void;
  setDarkMode: (isDark: boolean) => void;
  colors: ThemeColors;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

type ThemeProviderProps = {
  children: ReactNode;
};

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved theme preference
  useEffect(() => {
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme !== null) {
        const isDark = savedTheme === 'dark';
        setIsDarkMode(isDark);
        updateStatusBar(isDark);
      }
    } catch (error) {
      console.warn('Failed to load theme preference:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatusBar = (isDark: boolean) => {
    StatusBar.setBarStyle(isDark ? 'light-content' : 'dark-content');
    StatusBar.setBackgroundColor(isDark ? darkTheme.background : lightTheme.background);
  };

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    updateStatusBar(newMode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, newMode ? 'dark' : 'light').catch(console.warn);
  };

  const setDarkMode = (isDark: boolean) => {
    setIsDarkMode(isDark);
    updateStatusBar(isDark);
    AsyncStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light').catch(console.warn);
  };

  const theme = getTheme(isDarkMode ? 'dark' : 'light');

  if (isLoading) {
    // Return a minimal loading state or null
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, isDarkMode, toggleTheme, setDarkMode, colors: theme }}>
      {children}
    </ThemeContext.Provider>
  );
};