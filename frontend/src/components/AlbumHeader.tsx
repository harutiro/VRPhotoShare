import { Group, Stack, Title, Text, Checkbox, Tooltip, ActionIcon } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { 
  IconEdit, 
  IconArrowsSort, 
  IconUpload, 
  IconDownload, 
  IconShare, 
  IconTrash,
  IconClock 
} from '@tabler/icons-react';
import type { Album } from '../types/photo';

interface AlbumHeaderProps {
  album: Album | null;
  photosCount: number;
  allSelected: boolean;
  isIndeterminate: boolean;
  sortOrder: 'asc' | 'desc';
  selectedPhotosCount: number;
  isZipping: boolean;
  onEditName: () => void;
  onSortChange: () => void;
  onUpload: () => void;
  onBulkDownload: () => void;
  onDeleteAlbum: () => void;
  onSelectAllChange: (checked: boolean) => void;
  onCreateTempShare: () => void;
  tempShareLoading: boolean;
  remainingTime: number;
  formatRemainingTime: (seconds: number) => string;
}

export const AlbumHeader = ({
  album,
  photosCount,
  allSelected,
  isIndeterminate,
  sortOrder,
  selectedPhotosCount,
  isZipping,
  onEditName,
  onSortChange,
  onUpload,
  onBulkDownload,
  onDeleteAlbum,
  onSelectAllChange,
  onCreateTempShare,
  tempShareLoading,
  remainingTime,
  formatRemainingTime
}: AlbumHeaderProps) => {
  const clipboard = useClipboard({ timeout: 500 });

  const handleShareAlbum = () => {
    clipboard.copy(window.location.href);
    notifications.show({
      title: 'リンクをコピーしました',
      message: 'アルバムリンクをクリップボードにコピーしました。',
      color: 'green',
    });
  };

  const getTempShareTooltip = () => {
    if (remainingTime > 0) {
      return `残り時間: ${formatRemainingTime(remainingTime)}`;
    }
    return '10分間有効な4桁コードを生成';
  };

  const getTempShareColor = () => {
    if (remainingTime > 0) {
      return remainingTime > 300 ? 'blue' : 'yellow'; // 5分以下なら黄色
    }
    return 'orange';
  };

  return (
    <Group justify="space-between" mb="lg" align="center">
      <Stack gap="xs">
        <Group align="center" gap="xs">
          <Title order={2} style={{ marginRight: 8 }}>{album?.name}</Title>
          <Tooltip label="アルバム名を編集">
            <ActionIcon variant="light" color="blue" onClick={onEditName} size="lg">
              <IconEdit size={20} />
            </ActionIcon>
          </Tooltip>
        </Group>
        <Text c="dimmed">{photosCount} photos</Text>
        <Checkbox
          label="すべて選択"
          checked={allSelected}
          indeterminate={isIndeterminate}
          onChange={(e) => onSelectAllChange(e.currentTarget.checked)}
          disabled={photosCount === 0}
        />
      </Stack>
      <Group gap="xs">
        <Tooltip label={sortOrder === 'desc' ? '新しい順' : '古い順'}>
          <ActionIcon
            variant="filled"
            color="gray"
            onClick={onSortChange}
            size="lg"
          >
            <IconArrowsSort size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="写真をアップロード">
          <ActionIcon
            variant="filled"
            color="blue"
            onClick={onUpload}
            size="lg"
          >
            <IconUpload size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="選択した写真をダウンロード">
          <ActionIcon
            variant="filled"
            color="teal"
            onClick={onBulkDownload}
            size="lg"
            disabled={selectedPhotosCount === 0 || isZipping}
          >
            <IconDownload size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="アルバムリンクをコピー">
          <ActionIcon
            variant="filled"
            color="gray"
            onClick={handleShareAlbum}
            size="lg"
          >
            <IconShare size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label={getTempShareTooltip()}>
          <ActionIcon
            variant="filled"
            color={getTempShareColor()}
            onClick={onCreateTempShare}
            size="lg"
            loading={tempShareLoading}
          >
            <IconClock size={20} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="アルバムを削除">
          <ActionIcon
            variant="filled"
            color="red"
            onClick={onDeleteAlbum}
            size="lg"
          >
            <IconTrash size={20} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Group>
  );
}; 