import AsyncStorage from '@react-native-async-storage/async-storage';

const FOCUS_HISTORY_KEY = '@focus_history';
const SETTINGS_KEY = '@settings';

export const saveFocusSession = async (duration, date = new Date()) => {
  try {
    const existingHistory = await getFocusHistory();
    const newSession = {
      id: Date.now(),
      duration,
      date: date.toISOString(),
      type: 'focus',
    };
    
    const updatedHistory = [...existingHistory, newSession];
    await AsyncStorage.setItem(FOCUS_HISTORY_KEY, JSON.stringify(updatedHistory));
    return newSession;
  } catch (error) {
    console.error('Error saving focus session:', error);
    throw error;
  }
};

export const getFocusHistory = async () => {
  try {
    const historyString = await AsyncStorage.getItem(FOCUS_HISTORY_KEY);
    return historyString ? JSON.parse(historyString) : [];
  } catch (error) {
    console.error('Error getting focus history:', error);
    return [];
  }
};

export const getDailyStats = async (date = new Date()) => {
  try {
    const history = await getFocusHistory();
    const dateString = date.toDateString();
    
    const dailySessions = history.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate.toDateString() === dateString;
    });
    
    const totalFocusTime = dailySessions.reduce((total, session) => {
      return total + session.duration;
    }, 0);
    
    return {
      totalFocusTime,
      sessionsCount: dailySessions.length,
      sessions: dailySessions,
    };
  } catch (error) {
    console.error('Error getting daily stats:', error);
    return {
      totalFocusTime: 0,
      sessionsCount: 0,
      sessions: [],
    };
  }
};

export const getWeeklyStats = async (date = new Date()) => {
  try {
    const history = await getFocusHistory();
    
    const weekStart = new Date(date);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    
    const weeklySessions = history.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate >= weekStart && sessionDate <= weekEnd;
    });
    
    const totalFocusTime = weeklySessions.reduce((total, session) => {
      return total + session.duration;
    }, 0);
    
    const dailyBreakdown = {};
    const daysOfWeek = ['日', '一', '二', '三', '四', '五', '六'];
    
    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(weekStart);
      dayDate.setDate(dayDate.getDate() + i);
      const dayKey = dayDate.toDateString();
      
      const daySessions = weeklySessions.filter(session => {
        const sessionDate = new Date(session.date);
        return sessionDate.toDateString() === dayKey;
      });
      
      const dayFocusTime = daySessions.reduce((total, session) => {
        return total + session.duration;
      }, 0);
      
      dailyBreakdown[daysOfWeek[i]] = {
        minutes: Math.round(dayFocusTime / 60),
        seconds: dayFocusTime,
      };
    }
    
    return {
      totalFocusTime,
      totalFocusMinutes: Math.round(totalFocusTime / 60),
      sessionsCount: weeklySessions.length,
      dailyBreakdown,
      sessions: weeklySessions,
    };
  } catch (error) {
    console.error('Error getting weekly stats:', error);
    return {
      totalFocusTime: 0,
      totalFocusMinutes: 0,
      sessionsCount: 0,
      dailyBreakdown: {},
      sessions: [],
    };
  }
};

export const saveSettings = async (settings) => {
  try {
    const existingSettings = await getSettings();
    const updatedSettings = { ...existingSettings, ...settings };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));
    return updatedSettings;
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};

export const getSettings = async () => {
  try {
    const settingsString = await AsyncStorage.getItem(SETTINGS_KEY);
    const defaultSettings = {
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
      longBreakInterval: 4,
      soundEnabled: true,
      vibrationEnabled: true,
    };
    
    return settingsString ? { ...defaultSettings, ...JSON.parse(settingsString) } : defaultSettings;
  } catch (error) {
    console.error('Error getting settings:', error);
    return {
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
      longBreakInterval: 4,
      soundEnabled: true,
      vibrationEnabled: true,
    };
  }
};

export const clearAllData = async () => {
  try {
    await AsyncStorage.removeItem(FOCUS_HISTORY_KEY);
    await AsyncStorage.removeItem(SETTINGS_KEY);
    console.log('All data cleared successfully');
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};
