-- UUID拡張の有効化
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 一時共有用テーブルを作成
CREATE TABLE temp_shares (
    id SERIAL PRIMARY KEY,
    album_custom_id VARCHAR(255) NOT NULL REFERENCES albums(custom_id) ON DELETE CASCADE,
    share_code CHAR(4) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- 4桁コードはユニークであること（同時に同じコードが存在しないように）
    UNIQUE(share_code)
);

-- 期限切れの一時共有を定期的にクリーンアップするためのインデックス
CREATE INDEX idx_temp_shares_expires_at ON temp_shares(expires_at);
CREATE INDEX idx_temp_shares_code ON temp_shares(share_code);

-- 既存のcustom_idをUUIDに変更する前に、一時的にUUIDを生成
-- NOTE: 本来は既存データがある場合は注意が必要ですが、ここでは新規生成として扱います 