import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Dimensions, 
  TouchableOpacity, 
  Text, 
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import Timer from './components/Timer';
import StatsChart from './components/StatsChart';
import Settings from './components/Settings';
import { getSettings, saveFocusSession } from './utils/storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_TABLET = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) >= 768;

export default function App() {
  const [activeTab, setActiveTab] = useState('timer');
  const [settings, setSettings] = useState({
    workDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4,
    soundEnabled: true,
    vibrationEnabled: true,
  });
  const [focusSessions, setFocusSessions] = useState([]);
  const [currentFocusStart, setCurrentFocusStart] = useState(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await getSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSettingsChange = (newSettings) => {
    setSettings(newSettings);
  };

  const handleTimerComplete = async (isWorkMode) => {
    if (isWorkMode && currentFocusStart) {
      const elapsedTime = Math.floor((Date.now() - currentFocusStart) / 1000);
      if (elapsedTime > 0) {
        try {
          await saveFocusSession(elapsedTime);
          setCurrentFocusStart(null);
        } catch (error) {
          console.error('Error saving focus session:', error);
        }
      }
    }
  };

  const handleFocusStart = () => {
    setCurrentFocusStart(Date.now());
  };

  const handleFocusEnd = async (elapsedTime) => {
    if (elapsedTime > 0) {
      try {
        await saveFocusSession(elapsedTime);
        setCurrentFocusStart(null);
      } catch (error) {
        console.error('Error saving focus session:', error);
      }
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'timer':
        return (
          <Timer
            workDuration={settings.workDuration}
            breakDuration={settings.breakDuration}
            onTimerComplete={handleTimerComplete}
            onFocusStart={handleFocusStart}
            onFocusEnd={handleFocusEnd}
          />
        );
      case 'stats':
        return <StatsChart />;
      case 'settings':
        return <Settings onSettingsChange={handleSettingsChange} />;
      default:
        return (
          <Timer
            workDuration={settings.workDuration}
            breakDuration={settings.breakDuration}
            onTimerComplete={handleTimerComplete}
            onFocusStart={handleFocusStart}
            onFocusEnd={handleFocusEnd}
          />
        );
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <StatusBar style="auto" />
      
      <View style={styles.content}>
        {renderContent()}
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'timer' && styles.activeTab]}
          onPress={() => setActiveTab('timer')}
        >
          <Text style={[styles.tabIcon, activeTab === 'timer' && styles.activeTabIcon]}>⏱️</Text>
          <Text style={[styles.tabLabel, activeTab === 'timer' && styles.activeTabLabel]}>计时</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'stats' && styles.activeTab]}
          onPress={() => setActiveTab('stats')}
        >
          <Text style={[styles.tabIcon, activeTab === 'stats' && styles.activeTabIcon]}>📊</Text>
          <Text style={[styles.tabLabel, activeTab === 'stats' && styles.activeTabLabel]}>统计</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'settings' && styles.activeTab]}
          onPress={() => setActiveTab('settings')}
        >
          <Text style={[styles.tabIcon, activeTab === 'settings' && styles.activeTabIcon]}>⚙️</Text>
          <Text style={[styles.tabLabel, activeTab === 'settings' && styles.activeTabLabel]}>设置</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    flex: 1,
    marginBottom: IS_TABLET ? 100 : 80,
  },
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingTop: IS_TABLET ? 20 : 15,
    paddingBottom: IS_TABLET ? 40 : 30,
    paddingHorizontal: IS_TABLET ? 60 : 30,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
  },
  activeTab: {
    borderTopWidth: 3,
    borderTopColor: '#ff6b6b',
    paddingTop: 2,
  },
  tabIcon: {
    fontSize: IS_TABLET ? 32 : 24,
    marginBottom: 5,
    opacity: 0.6,
  },
  activeTabIcon: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: IS_TABLET ? 16 : 12,
    color: '#999',
    fontWeight: '500',
  },
  activeTabLabel: {
    color: '#ff6b6b',
    fontWeight: '600',
  },
});
