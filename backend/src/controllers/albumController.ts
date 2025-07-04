import { Context } from 'hono';
import * as albumService from '../services/albumService';

export const getAlbums = async (c: Context) => {
  try {
    const albums = await albumService.fetchAlbums();
    return c.json(albums);
  } catch (error) {
    console.error('Failed to fetch albums:', error);
    return c.json({ error: 'Failed to fetch albums' }, 500);
  }
};

export const createAlbum = async (c: Context) => {
  try {
    const { name } = await c.req.json<{ name: string }>();
    if (!name) {
      return c.json({ error: 'Album name is required' }, 400);
    }
    const album = await albumService.createNewAlbum(name);
    return c.json(album, 201);
  } catch (error: unknown) {
    console.error('Failed to create album:', error);
    return c.json({ error: 'Failed to create album' }, 500);
  }
};

export const getAlbumDetail = async (c: Context) => {
  try {
    const { custom_id } = c.req.param();
    const album = await albumService.fetchAlbumDetail(custom_id);
    if (!album) {
      return c.json({ error: 'Album not found' }, 404);
    }
    return c.json(album);
  } catch (error) {
    console.error('Failed to fetch album:', error);
    return c.json({ error: 'Failed to fetch album' }, 500);
  }
};

export const updateAlbum = async (c: Context) => {
  try {
    const { custom_id } = c.req.param();
    const { name } = await c.req.json<{ name: string }>();
    if (!name) {
      return c.json({ error: 'Album name is required' }, 400);
    }
    const album = await albumService.updateAlbumName(custom_id, name);
    if (!album) {
      return c.json({ error: 'Album not found' }, 404);
    }
    return c.json(album);
  } catch (error) {
    console.error('Failed to update album name:', error);
    return c.json({ error: 'Failed to update album name' }, 500);
  }
};

export const deleteAlbum = async (c: Context) => {
  try {
    const { custom_id } = c.req.param();
    const result = await albumService.removeAlbum(custom_id);
    if (!result) {
      return c.json({ error: 'Album not found' }, 404);
    }
    return c.json({ message: 'Album deleted successfully' });
  } catch (error) {
    console.error('Failed to delete album:', error);
    return c.json({ error: 'Failed to delete album' }, 500);
  }
};

// 一時共有機能
export const createTempShare = async (c: Context) => {
  try {
    const { custom_id } = c.req.param();
    
    // アルバムが存在するかチェック
    const album = await albumService.fetchAlbumDetail(custom_id);
    if (!album) {
      return c.json({ error: 'Album not found' }, 404);
    }
    
    const tempShare = await albumService.createTempShare(custom_id);
    return c.json({
      share_code: tempShare.share_code,
      expires_at: tempShare.expires_at
    });
  } catch (error) {
    console.error('Failed to create temp share:', error);
    return c.json({ error: 'Failed to create temporary share' }, 500);
  }
};

export const getAlbumByTempCode = async (c: Context) => {
  try {
    const { code } = c.req.param();
    
    if (!/^\d{4}$/.test(code)) {
      return c.json({ error: 'Invalid share code format' }, 400);
    }
    
    const album = await albumService.getAlbumByTempCode(code);
    if (!album) {
      return c.json({ error: 'Share code not found or expired' }, 404);
    }
    
    return c.json(album);
  } catch (error) {
    console.error('Failed to fetch album by temp code:', error);
    return c.json({ error: 'Failed to fetch album' }, 500);
  }
}; 