import { PresetAvatarId } from './types';

export interface AvatarPreset {
  id: PresetAvatarId;
  label: string;
  assetBase: string;
  bg: string;
  fg: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'avatar1', label: 'Iron', assetBase: './avatars/avatar1', bg: '#261b19', fg: '#da6556' },
  { id: 'avatar2', label: 'Bolt', assetBase: './avatars/avatar2', bg: '#272017', fg: '#f59e0b' },
  { id: 'avatar3', label: 'Apex', assetBase: './avatars/avatar3', bg: '#16251d', fg: '#22c55e' },
  { id: 'avatar4', label: 'Titan', assetBase: './avatars/avatar4', bg: '#221e26', fg: '#e5a99e' },
  { id: 'avatar5', label: 'Zen', assetBase: './avatars/avatar5', bg: '#1c2326', fg: '#93c5fd' },
  { id: 'avatar6', label: 'A/B', assetBase: './avatars/avatar6', bg: '#18181b', fg: '#f5f5f4' },
];

export const AVATAR_IDS: PresetAvatarId[] = AVATAR_PRESETS.map((a) => a.id);