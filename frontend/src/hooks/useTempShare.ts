import { useState } from 'react';
import { notifications } from '@mantine/notifications';

interface TempShare {
  share_code: string;
  expires_at: string;
}

export const useTempShare = () => {
  const [loading, setLoading] = useState(false);
  const [tempShare, setTempShare] = useState<TempShare | null>(null);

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
      
      notifications.show({
        title: '一時共有コード生成',
        message: `共有コード: ${data.share_code}（10分間有効）`,
        color: 'green',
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
  };

  return {
    loading,
    tempShare,
    createTempShare,
    getAlbumByTempCode,
    clearTempShare,
  };
}; 