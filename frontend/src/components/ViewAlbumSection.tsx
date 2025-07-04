import { useState } from 'react';
import { Paper, Title, Text, TextInput, Button, Group } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useTempShare } from '../hooks/useTempShare';

interface ViewAlbumSectionProps {
  onViewAlbum: (customId: string) => void;
}

export const ViewAlbumSection = ({ onViewAlbum }: ViewAlbumSectionProps) => {
  const [albumId, setAlbumId] = useState('');
  const { getAlbumByTempCode, loading } = useTempShare();

  const handleViewAlbum = async () => {
    if (!albumId.trim()) return;
    
    const trimmedId = albumId.trim();
    
    // 4桁の数字の場合は一時共有コードとして処理
    if (/^\d{4}$/.test(trimmedId)) {
      const album = await getAlbumByTempCode(trimmedId);
      if (album) {
        onViewAlbum(album.custom_id);
      }
    } else {
      // それ以外はUUIDとして処理
      onViewAlbum(trimmedId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleViewAlbum();
    }
  };

  return (
    <Paper shadow="md" p="xl" withBorder h="100%">
      <Title order={2} ta="center">既存のアルバムを表示</Title>
      <Text c="dimmed" ta="center" mt="sm" mb="lg">
        アルバムのURL（UUID）または4桁の一時共有コードを入力してください。
      </Text>
      <Group justify="center">
        <TextInput
          size="lg"
          placeholder="アルバムUUIDまたは4桁コード"
          value={albumId}
          onChange={(e) => setAlbumId(e.currentTarget.value)}
          onKeyDown={handleKeyDown}
        />
        <Button 
          size="lg" 
          onClick={handleViewAlbum} 
          disabled={!albumId.trim()}
          loading={loading}
        >
          <IconSearch size={18} style={{ marginRight: '8px' }} />
          アルバムを表示
        </Button>
      </Group>
    </Paper>
  );
}; 