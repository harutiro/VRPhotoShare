import * as albumRepo from '../repositories/albumRepository';
import { randomUUID } from 'crypto';

export const fetchAlbums = async () => {
  return await albumRepo.getAllAlbums();
};

export const createNewAlbum = async (name: string) => {
  const custom_id = randomUUID();
  return await albumRepo.insertAlbum(custom_id, name);
};

export const fetchAlbumDetail = async (custom_id: string) => {
  return await albumRepo.getAlbumByCustomId(custom_id);
};

export const updateAlbumName = async (custom_id: string, name: string) => {
  return await albumRepo.updateAlbumByCustomId(custom_id, name);
};

export const removeAlbum = async (custom_id: string) => {
  return await albumRepo.deleteAlbumByCustomId(custom_id);
};

// 一時共有機能
export const createTempShare = async (custom_id: string) => {
  return await albumRepo.createTempShare(custom_id);
};

export const getAlbumByTempCode = async (code: string) => {
  return await albumRepo.getAlbumByTempCode(code);
};

export const cleanupExpiredShares = async () => {
  return await albumRepo.cleanupExpiredTempShares();
}; 