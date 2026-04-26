import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { getDailyStats, getWeeklyStats } from '../utils/storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IS_TABLET = Math.min(SCREEN_WIDTH, SCREEN_HEIGHT) >= 768;
const CHART_WIDTH = IS_TABLET ? SCREEN_WIDTH * 0.85 : SCREEN_WIDTH * 0.9;

const StatsChart = () => {
  const [dailyStats, setDailyStats] = useState(null);
  const [weeklyStats, setWeeklyStats] = useState(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const daily = await getDailyStats();
      const weekly = await getWeeklyStats();
      setDailyStats(daily);
      setWeeklyStats(weekly);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    }
    return `${minutes}分钟`;
  };

  const getWeeklyChartData = () => {
    if (!weeklyStats || !weeklyStats.dailyBreakdown) {
      return {
        labels: ['日', '一', '二', '三', '四', '五', '六'],
        datasets: [{ data: [0, 0, 0, 0, 0, 0, 0] }],
      };
    }

    const days = ['日', '一', '二', '三', '四', '五', '六'];
    const data = days.map(day => weeklyStats.dailyBreakdown[day]?.minutes || 0);

    return {
      labels: days,
      datasets: [{ data }],
    };
  };

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#ffa726',
    },
  };

  const weeklyData = getWeeklyChartData();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>今日专注</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {dailyStats ? formatDuration(dailyStats.totalFocusTime) : '0分钟'}
            </Text>
            <Text style={styles.statLabel}>总时长</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {dailyStats ? dailyStats.sessionsCount : 0}
            </Text>
            <Text style={styles.statLabel}>专注次数</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>本周专注</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {weeklyStats ? formatDuration(weeklyStats.totalFocusTime) : '0分钟'}
            </Text>
            <Text style={styles.statLabel}>总时长</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {weeklyStats ? weeklyStats.sessionsCount : 0}
            </Text>
            <Text style={styles.statLabel}>专注次数</Text>
          </View>
        </View>

        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>每日专注时长（分钟）</Text>
          <BarChart
            data={weeklyData}
            width={CHART_WIDTH - 40}
            height={IS_TABLET ? 250 : 200}
            yAxisLabel=""
            yAxisSuffix="分"
            chartConfig={chartConfig}
            style={styles.chart}
            fromZero={true}
            showBarTops={true}
            withCustomBarColorFromData={false}
            flatColor={true}
          />
        </View>
      </View>

      {weeklyStats && weeklyStats.dailyBreakdown && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>每日详情</Text>
          <View style={styles.dailyDetails}>
            {Object.entries(weeklyStats.dailyBreakdown).map(([day, data]) => (
              <View key={day} style={styles.dailyRow}>
                <Text style={styles.dayLabel}>周{day}</Text>
                <Text style={styles.dayValue}>
                  {data.minutes > 0 ? `${data.minutes}分钟` : '-'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: IS_TABLET ? 40 : 20,
    paddingTop: 20,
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
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: IS_TABLET ? 32 : 28,
    fontWeight: 'bold',
    color: '#ff6b6b',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: IS_TABLET ? 16 : 14,
    color: '#666',
  },
  chartContainer: {
    marginTop: 20,
  },
  chartTitle: {
    fontSize: IS_TABLET ? 18 : 16,
    color: '#666',
    marginBottom: 15,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  dailyDetails: {
    marginTop: 10,
  },
  dailyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dayLabel: {
    fontSize: IS_TABLET ? 16 : 14,
    color: '#666',
  },
  dayValue: {
    fontSize: IS_TABLET ? 16 : 14,
    color: '#333',
    fontWeight: '500',
  },
});

export default StatsChart;
