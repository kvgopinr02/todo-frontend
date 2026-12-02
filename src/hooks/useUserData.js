import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTodayStr } from '../utils/dateUtils';

export function useUserData() {
  const { user } = useAuth();

  const tasks = user?.tasks || [];
  const dailyRecords = user?.dailyRecords || [];
  const sleepRecords = user?.sleepRecords || [];
  const moodRecords = user?.moodRecords || [];

  const recordMap = useMemo(() => {
    const map = new Map();
    dailyRecords.forEach((r) => {
      const key = `${r.date}::${r.taskId}::${r.subOptionId || 'null'}`;
      map.set(key, r.status);
    });
    return map;
  }, [dailyRecords]);

  const getStatus = (date, taskId, subOptionId = null) => {
    const key = `${date}::${taskId}::${subOptionId || 'null'}`;
    return recordMap.get(key) || 'pending';
  };

  const todayStr = getTodayStr();

  return {
    user,
    tasks,
    dailyRecords,
    sleepRecords,
    moodRecords,
    recordMap,
    getStatus,
    todayStr,
  };
}
