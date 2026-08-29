'use client';

/**
 * Theme Provider (Light & Dark Mode Context)
 * ------------------------------------------
 * বাংলা ব্যাখ্যা:
 * এই প্রোভাইডারটি পুরো অ্যাপ্লিকেশনে লাইট ও ডার্ক মোড পরিচালনা করে।
 * ডিফল্ট মান হলো 'light' (সাদা ব্যাকগ্রাউন্ড)।
 * মোড পরিবর্তন করলে তা ব্রাউজারের localStorage এ সংরক্ষিত থাকে এবং
 * HTML রুট ট্যাগে 'dark' ক্লাস যুক্ত/অপসারণ করে।
 */

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  mounted: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  mounted: false,
  toggleTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // localStorage থেকে থিম চেক করা; কিছু না থাকলে ডিফল্ট 'light'
    const savedTheme = localStorage.getItem('taskmanager_theme') as Theme | null;
    const activeTheme = savedTheme === 'dark' ? 'dark' : 'light';
    
    setThemeState(activeTheme);

    if (activeTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    setMounted(true);
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem('taskmanager_theme', newTheme);
    } catch (e) {
      console.error(e);
    }

    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, mounted, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
