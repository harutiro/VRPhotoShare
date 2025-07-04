import { useState, useEffect, useCallback } from 'react';
import { notifications } from '@mantine/notifications';

interface TempShare {
  share_code: string;
  expires_at: string;
}

export const useTempShare = () => {
  const [loading, setLoading] = useState(false);
  const [tempShare, setTempShare] = useState<TempShare | null>(null);
  const [remainingTime, setRemainingTime] = useState<number>(0);

  // 残り時間を計算する関数
  const calculateRemainingTime = useCallback((expiresAt: string): number => {
    const now = new Date().getTime();
    const expires = new Date(expiresAt).getTime();
    const diff = expires - now;
    return Math.max(0, Math.floor(diff / 1000)); // 秒単位
  }, []);

  // 残り時間を分:秒形式でフォーマット
  const formatRemainingTime = useCallback((seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }, []);

  // カウントダウンタイマー
  useEffect(() => {
    if (!tempShare) {
      setRemainingTime(0);
      return;
    }

    const updateRemainingTime = () => {
      const remaining = calculateRemainingTime(tempShare.expires_at);
      setRemainingTime(remaining);
      
      if (remaining <= 0) {
        setTempShare(null);
        setRemainingTime(0);
      }
    };

    updateRemainingTime();
    const interval = setInterval(updateRemainingTime, 1000);

    return () => clearInterval(interval);
  }, [tempShare, calculateRemainingTime]);

  const createTempShare = async (customId: string): Promise<TempShare | null> => {
    setLoading(true);
    try {
      const response = await fetch(`/api/albums/${customId}/temp-share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create temp share');
      }
      
      setTempShare(data);
      
      const remaining = calculateRemainingTime(data.expires_at);
      const isExisting = remaining < 590; // 10分未満の場合は既存コード
      
      notifications.show({
        title: isExisting ? '既存の一時共有コード' : '一時共有コード生成',
        message: `共有コード: ${data.share_code}（残り時間: ${formatRemainingTime(remaining)}）`,
        color: isExisting ? 'blue' : 'green',
        autoClose: 8000,
      });
      
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '一時共有コードの生成に失敗しました。';
      notifications.show({
        title: '生成失敗',
        message: errorMessage,
        color: 'red',
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getAlbumByTempCode = async (code: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/albums/temp/${code}`);
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('共有コードが見つからないか、期限切れです。');
        }
        throw new Error(data.error || 'Failed to fetch album');
      }
      
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'アルバムの取得に失敗しました。';
      notifications.show({
        title: '取得失敗',
        message: errorMessage,
        color: 'red',
      });
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearTempShare = () => {
    setTempShare(null);
    setRemainingTime(0);
  };

  return {
    loading,
    tempShare,
    remainingTime,
    formatRemainingTime,
    createTempShare,
    getAlbumByTempCode,
    clearTempShare,
  };
}; 