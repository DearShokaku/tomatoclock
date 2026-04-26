import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  Dimensions, 
  Alert,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback
} from 'react-native';
import { getSettings, saveSettings, clearAllData } from '../utils/storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_TABLET = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) >= 768;

const Settings = ({ onSettingsChange }) => {
  const [workDuration, setWorkDuration] = useState('25');
  const [breakDuration, setBreakDuration] = useState('5');
  const [longBreakDuration, setLongBreakDuration] = useState('15');
  const [longBreakInterval, setLongBreakInterval] = useState('4');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await getSettings();
      setWorkDuration(settings.workDuration.toString());
      setBreakDuration(settings.breakDuration.toString());
      setLongBreakDuration(settings.longBreakDuration.toString());
      setLongBreakInterval(settings.longBreakInterval.toString());
      setSoundEnabled(settings.soundEnabled);
      setVibrationEnabled(settings.vibrationEnabled);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSave = async () => {
    try {
      const settings = {
        workDuration: parseInt(workDuration) || 25,
        breakDuration: parseInt(breakDuration) || 5,
        longBreakDuration: parseInt(longBreakDuration) || 15,
        longBreakInterval: parseInt(longBreakInterval) || 4,
        soundEnabled,
        vibrationEnabled,
      };

      await saveSettings(settings);
      
      if (onSettingsChange) {
        onSettingsChange(settings);
      }
      
      Alert.alert('成功', '设置已保存');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('错误', '保存设置失败');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      '确认清除',
      '这将删除所有历史记录和设置数据，此操作不可恢复。',
      [
        {
          text: '取消',
          style: 'cancel',
        },
        {
          text: '确认清除',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              await loadSettings();
              if (onSettingsChange) {
                onSettingsChange({
                  workDuration: 25,
                  breakDuration: 5,
                  longBreakDuration: 15,
                  longBreakInterval: 4,
                  soundEnabled: true,
                  vibrationEnabled: true,
                });
              }
              Alert.alert('成功', '所有数据已清除');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('错误', '清除数据失败');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>时间设置</Text>
          
          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>专注时长（分钟）</Text>
            <View style={styles.inputContainer}>
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setWorkDuration(Math.max(1, parseInt(workDuration) - 1).toString())}
              >
                <Text style={styles.adjustButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={workDuration}
                onChangeText={setWorkDuration}
                keyboardType="numeric"
                maxLength={2}
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={Keyboard.dismiss}
              />
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setWorkDuration(Math.min(60, parseInt(workDuration) + 1).toString())}
              >
                <Text style={styles.adjustButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>休息时长（分钟）</Text>
            <View style={styles.inputContainer}>
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setBreakDuration(Math.max(1, parseInt(breakDuration) - 1).toString())}
              >
                <Text style={styles.adjustButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={breakDuration}
                onChangeText={setBreakDuration}
                keyboardType="numeric"
                maxLength={2}
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={Keyboard.dismiss}
              />
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setBreakDuration(Math.min(30, parseInt(breakDuration) + 1).toString())}
              >
                <Text style={styles.adjustButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>长休息时长（分钟）</Text>
            <View style={styles.inputContainer}>
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setLongBreakDuration(Math.max(5, parseInt(longBreakDuration) - 1).toString())}
              >
                <Text style={styles.adjustButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={longBreakDuration}
                onChangeText={setLongBreakDuration}
                keyboardType="numeric"
                maxLength={2}
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={Keyboard.dismiss}
              />
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setLongBreakDuration(Math.min(60, parseInt(longBreakDuration) + 1).toString())}
              >
                <Text style={styles.adjustButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputRow}>
            <Text style={styles.inputLabel}>长休息间隔（次）</Text>
            <View style={styles.inputContainer}>
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setLongBreakInterval(Math.max(1, parseInt(longBreakInterval) - 1).toString())}
              >
                <Text style={styles.adjustButtonText}>-</Text>
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                value={longBreakInterval}
                onChangeText={setLongBreakInterval}
                keyboardType="numeric"
                maxLength={2}
                returnKeyType="done"
                blurOnSubmit={true}
                onSubmitEditing={Keyboard.dismiss}
              />
              <TouchableOpacity 
                style={styles.adjustButton}
                onPress={() => setLongBreakInterval(Math.min(10, parseInt(longBreakInterval) + 1).toString())}
              >
                <Text style={styles.adjustButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>提醒设置</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>声音提醒</Text>
            <TouchableOpacity 
              style={[styles.toggle, soundEnabled ? styles.toggleActive : styles.toggleInactive]}
              onPress={() => setSoundEnabled(!soundEnabled)}
            >
              <View style={[styles.toggleThumb, soundEnabled ? styles.toggleThumbActive : styles.toggleThumbInactive]} />
            </TouchableOpacity>
          </View>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>振动提醒</Text>
            <TouchableOpacity 
              style={[styles.toggle, vibrationEnabled ? styles.toggleActive : styles.toggleInactive]}
              onPress={() => setVibrationEnabled(!vibrationEnabled)}
            >
              <View style={[styles.toggleThumb, vibrationEnabled ? styles.toggleThumbActive : styles.toggleThumbInactive]} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.saveButton]}
            onPress={handleSave}
          >
            <Text style={styles.buttonText}>保存设置</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.clearButton]}
            onPress={handleClearData}
          >
            <Text style={styles.clearButtonText}>清除所有数据</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: IS_TABLET ? 40 : 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: IS_TABLET ? 30 : 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: IS_TABLET ? 24 : 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  inputRow: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: IS_TABLET ? 18 : 16,
    color: '#666',
    marginBottom: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustButton: {
    width: IS_TABLET ? 50 : 40,
    height: IS_TABLET ? 50 : 40,
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustButtonText: {
    fontSize: IS_TABLET ? 24 : 20,
    color: '#666',
    fontWeight: 'bold',
  },
  input: {
    width: IS_TABLET ? 80 : 60,
    height: IS_TABLET ? 50 : 40,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    textAlign: 'center',
    fontSize: IS_TABLET ? 24 : 20,
    marginHorizontal: 15,
    color: '#333',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLabel: {
    fontSize: IS_TABLET ? 18 : 16,
    color: '#333',
  },
  toggle: {
    width: IS_TABLET ? 60 : 50,
    height: IS_TABLET ? 34 : 28,
    borderRadius: 17,
    padding: 3,
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: '#ff6b6b',
  },
  toggleInactive: {
    backgroundColor: '#d0d0d0',
  },
  toggleThumb: {
    width: IS_TABLET ? 28 : 22,
    height: IS_TABLET ? 28 : 22,
    borderRadius: 14,
    backgroundColor: 'white',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  toggleThumbInactive: {
    alignSelf: 'flex-start',
  },
  buttonContainer: {
    marginTop: 20,
    marginBottom: 40,
  },
  button: {
    paddingVertical: IS_TABLET ? 20 : 15,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 15,
  },
  saveButton: {
    backgroundColor: '#ff6b6b',
  },
  clearButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ff6b6b',
  },
  buttonText: {
    fontSize: IS_TABLET ? 20 : 16,
    color: 'white',
    fontWeight: '600',
  },
  clearButtonText: {
    fontSize: IS_TABLET ? 20 : 16,
    color: '#ff6b6b',
    fontWeight: '600',
  },
});

export default Settings;
