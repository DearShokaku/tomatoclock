import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Vibration, Dimensions } from 'react-native';
import { activateKeepAwake, deactivateKeepAwake } from 'expo-keep-awake';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_TABLET = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) >= 768;

const Timer = ({ 
  workDuration, 
  breakDuration, 
  onTimerComplete, 
  onFocusStart, 
  onFocusEnd 
}) => {
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isWorkMode, setIsWorkMode] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      activateKeepAwake();
      if (isWorkMode) {
        onFocusStart();
      }
    } else {
      deactivateKeepAwake();
      if (isWorkMode && startTimeRef.current) {
        const elapsedTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
        if (elapsedTime > 0) {
          onFocusEnd(elapsedTime);
        }
      }
      startTimeRef.current = null;
    }

    return () => {
      deactivateKeepAwake();
    };
  }, [isRunning, isWorkMode]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    Vibration.vibrate([500, 500, 500]);
    onTimerComplete(isWorkMode);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };

  const startTimer = () => {
    if (!isRunning) {
      if (isPaused) {
        setIsPaused(false);
      } else {
        startTimeRef.current = Date.now();
      }
      setIsRunning(true);
    }
  };

  const pauseTimer = () => {
    setIsRunning(false);
    setIsPaused(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setIsPaused(false);
    setTimeLeft(isWorkMode ? workDuration * 60 : breakDuration * 60);
    if (isWorkMode && startTimeRef.current) {
      const elapsedTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (elapsedTime > 0) {
        onFocusEnd(elapsedTime);
      }
      startTimeRef.current = null;
    }
  };

  const switchMode = () => {
    setIsRunning(false);
    setIsPaused(false);
    const newMode = !isWorkMode;
    setIsWorkMode(newMode);
    setTimeLeft(newMode ? workDuration * 60 : breakDuration * 60);
    if (isWorkMode && startTimeRef.current) {
      const elapsedTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (elapsedTime > 0) {
        onFocusEnd(elapsedTime);
      }
      startTimeRef.current = null;
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalTime = isWorkMode ? workDuration * 60 : breakDuration * 60;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.modeContainer}>
        <TouchableOpacity 
          style={[
            styles.modeButton, 
            isWorkMode && styles.activeModeButton,
            isWorkMode && styles.activeWorkMode
          ]}
          onPress={() => isWorkMode ? null : switchMode()}
        >
          <Text style={[
            styles.modeButtonText, 
            isWorkMode && styles.activeModeButtonText
          ]}>
            专注
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.modeButton, 
            !isWorkMode && styles.activeModeButton,
            !isWorkMode && styles.activeBreakMode
          ]}
          onPress={() => !isWorkMode ? null : switchMode()}
        >
          <Text style={[
            styles.modeButtonText, 
            !isWorkMode && styles.activeModeButtonText
          ]}>
            休息
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.timerContainer}>
        <View style={styles.progressContainer}>
          <View 
            style={[
              styles.progressFill, 
              { width: `${progress}%` },
              isWorkMode ? styles.workProgress : styles.breakProgress
            ]} 
          />
        </View>
        <Text style={[
          styles.timerText,
          isWorkMode ? styles.workTimer : styles.breakTimer
        ]}>
          {formatTime(timeLeft)}
        </Text>
        <Text style={styles.statusText}>
          {isRunning ? '进行中' : isPaused ? '已暂停' : '准备开始'}
        </Text>
      </View>

      {isWorkMode && isRunning && (
        <View style={styles.dndHint}>
          <Text style={styles.dndHintText}>
            💡 专注期间建议开启免打扰模式
          </Text>
        </View>
      )}

      <View style={styles.controlsContainer}>
        {!isRunning ? (
          <TouchableOpacity 
            style={[styles.controlButton, styles.startButton]}
            onPress={startTimer}
          >
            <Text style={styles.controlButtonText}>
              {isPaused ? '继续' : '开始'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.controlButton, styles.pauseButton]}
            onPress={pauseTimer}
          >
            <Text style={styles.controlButtonText}>暂停</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={[styles.controlButton, styles.resetButton]}
          onPress={resetTimer}
        >
          <Text style={styles.controlButtonText}>重置</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: IS_TABLET ? 40 : 20,
  },
  modeContainer: {
    flexDirection: 'row',
    marginBottom: IS_TABLET ? 40 : 30,
  },
  modeButton: {
    paddingVertical: IS_TABLET ? 15 : 10,
    paddingHorizontal: IS_TABLET ? 30 : 20,
    marginHorizontal: 5,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
  },
  activeModeButton: {
    backgroundColor: '#ff6b6b',
  },
  activeWorkMode: {
    backgroundColor: '#ff6b6b',
  },
  activeBreakMode: {
    backgroundColor: '#4ecdc4',
  },
  modeButtonText: {
    fontSize: IS_TABLET ? 20 : 16,
    color: '#666',
    fontWeight: '600',
  },
  activeModeButtonText: {
    color: 'white',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: IS_TABLET ? 40 : 30,
  },
  progressContainer: {
    width: IS_TABLET ? 300 : 200,
    height: IS_TABLET ? 12 : 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  workProgress: {
    backgroundColor: '#ff6b6b',
  },
  breakProgress: {
    backgroundColor: '#4ecdc4',
  },
  timerText: {
    fontSize: IS_TABLET ? 120 : 80,
    fontWeight: '200',
    color: '#333',
    marginBottom: 10,
  },
  workTimer: {
    color: '#ff6b6b',
  },
  breakTimer: {
    color: '#4ecdc4',
  },
  statusText: {
    fontSize: IS_TABLET ? 20 : 16,
    color: '#999',
  },
  dndHint: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ffeeba',
  },
  dndHintText: {
    color: '#856404',
    fontSize: IS_TABLET ? 16 : 14,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  controlButton: {
    paddingVertical: IS_TABLET ? 20 : 15,
    paddingHorizontal: IS_TABLET ? 40 : 30,
    marginHorizontal: 10,
    borderRadius: 30,
    minWidth: IS_TABLET ? 150 : 100,
    alignItems: 'center',
  },
  startButton: {
    backgroundColor: '#4ecdc4',
  },
  pauseButton: {
    backgroundColor: '#ffcc00',
  },
  resetButton: {
    backgroundColor: '#f0f0f0',
  },
  controlButtonText: {
    fontSize: IS_TABLET ? 20 : 16,
    color: 'white',
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#f0f0f0',
  },
  resetButtonText: {
    color: '#666',
  },
});

export default Timer;
