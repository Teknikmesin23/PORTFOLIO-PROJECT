import type { AdminShortcutState, ShortcutKeyInput } from '@/src/utils/adminTriggers';

export type StudioShortcutRole = 'owner' | 'moderator';
export type StudioModifier = 'ctrl' | 'alt' | 'shift' | 'meta';
export interface StudioShortcutConfig {
  modifiers: StudioModifier[];
  keys: string[];
}
export interface StudioShortcutKeyInput extends ShortcutKeyInput { code?: string; }
export interface StudioShortcutWriteResult {
  ok: boolean;
  error?: 'invalid' | 'conflict' | 'storage';
  resetBoth?: boolean;
}
export interface ShortcutStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STUDIO_SHORTCUT_WINDOW_MS = 3000;
export const INITIAL_STUDIO_SHORTCUT_STATE: AdminShortcutState = { step: 0, startedAtMs: 0 };
export const STUDIO_SHORTCUT_CHANGE_EVENT = 'daffa-studio-shortcut-change';
export const OWNER_SHORTCUT_STORAGE_KEY = 'daffa_owner_shortcut_v2';
export const MODERATOR_SHORTCUT_STORAGE_KEY = 'daffa_moderator_shortcut_v2';
const LEGACY_MODERATOR_KEY = 'daffa_moderator_shortcut';
const MODIFIERS: StudioModifier[] = ['ctrl', 'alt', 'shift', 'meta'];
const storageKeys: Record<StudioShortcutRole, string> = {
  owner: OWNER_SHORTCUT_STORAGE_KEY,
  moderator: MODERATOR_SHORTCUT_STORAGE_KEY,
};

export function defaultStudioShortcut(role: StudioShortcutRole): StudioShortcutConfig {
  return { modifiers: ['shift'], keys: role === 'owner' ? ['d','z'] : ['m','z'] };
}
export const MODERATOR_SHORTCUT_PRESETS: StudioShortcutConfig[] = [
  {modifiers:['shift'],keys:['m','z']},
  {modifiers:['shift'],keys:['m','o']},
  {modifiers:['shift'],keys:['m','x']},
];
export function getStudioModifiers(input: Pick<ShortcutKeyInput,'ctrlKey'|'altKey'|'shiftKey'|'metaKey'>): StudioModifier[] {
  return MODIFIERS.filter(m => Boolean(input[m === 'ctrl' ? 'ctrlKey' : m === 'alt' ? 'altKey' : m === 'shift' ? 'shiftKey' : 'metaKey']));
}
export function normalizeStudioKey(input: Pick<StudioShortcutKeyInput,'key'|'code'>): string | null {
  const key = input.key.toLowerCase();
  if(key==='tab'||key==='enter')return key;
  if(key===' '||key==='spacebar'||input.code==='Space')return 'space';
  if (/^[a-z0-9]$/.test(key)) return key;
  // Shift + digit may report punctuation, and Ctrl+Alt can use alternate layout characters.
  const code = input.code ?? '';
  if (/^Digit[0-9]$/.test(code)) return code.slice(-1);
  if (/^Key[A-Z]$/.test(code)) return code.slice(-1).toLowerCase();
  return null;
}

/**
 * Conservative browser/OS safety policy: Shift + A–Z/0–9, or the less common
 * Ctrl + Alt + Shift + A–Z. All other modifier masks are rejected because browser
 * commands, OS Meta shortcuts, menu access, or AltGr/language-switch chords can
 * consume them before the page can reliably receive them.
 * Tab, Enter and Space can only be the final key after at least one alphanumeric
 * with Shift alone, so they never become standalone navigation/activation shortcuts.
 * Arrows, function keys, and other navigation keys stay reserved.
 */
export function validateStudioShortcut(value: unknown): StudioShortcutConfig | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const source = value as { modifiers?: unknown; keys?: unknown };
  if (!Array.isArray(source.modifiers) || !Array.isArray(source.keys)
      || source.modifiers.length < 1 || source.keys.length < 1 || source.keys.length > 3
      || source.modifiers.some(m => typeof m !== 'string' || !MODIFIERS.includes(m as StudioModifier))
      || new Set(source.modifiers).size !== source.modifiers.length
      || source.keys.some(key => typeof key !== 'string')) return null;
  const modifiers = MODIFIERS.filter(m => source.modifiers instanceof Array && source.modifiers.includes(m));
  const keys = (source.keys as string[]).map(key => key.toLowerCase());
  const mask = modifiers.join('+');
  if (mask === 'shift') {
    const ordinary=(key:string)=>/^[a-z0-9]$/.test(key);
    const finalSpecial=keys.length>=2&&['tab','enter','space'].includes(keys[keys.length-1]);
    if(finalSpecial ? keys.slice(0,-1).some(key=>!ordinary(key)) : keys.some(key=>!ordinary(key)))return null;
  } else if (mask === 'ctrl+alt+shift') {
    if (keys.some(key => !/^[a-z]$/.test(key))) return null;
  } else return null;
  return { modifiers, keys };
}
function sameModifiers(a: readonly StudioModifier[], b: readonly StudioModifier[]): boolean {
  return a.length === b.length && a.every(m => b.includes(m));
}
export function studioShortcutsConflict(a: StudioShortcutConfig, b: StudioShortcutConfig): boolean {
  if (!sameModifiers(a.modifiers,b.modifiers)) return false;
  const shortest = Math.min(a.keys.length,b.keys.length);
  return a.keys.slice(0,shortest).every((key,i)=>key===b.keys[i]);
}
export function sameStudioShortcut(a: StudioShortcutConfig,b: StudioShortcutConfig): boolean {
  return a.keys.length===b.keys.length && studioShortcutsConflict(a,b);
}
export function matchesStudioModifiers(input: Pick<ShortcutKeyInput,'ctrlKey'|'altKey'|'shiftKey'|'metaKey'>, config:StudioShortcutConfig): boolean {
  return sameModifiers(getStudioModifiers(input),config.modifiers);
}
export function isStudioModifierKey(key: string): boolean {
  return ['shift','control','alt','meta','altgraph'].includes(key.toLowerCase());
}

function getBrowserStorage(): ShortcutStorage | null {
  try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; }
}
function parseStored(storage: ShortcutStorage, role: StudioShortcutRole): StudioShortcutConfig {
  const raw=storage.getItem(storageKeys[role]);
  if (raw!==null) {
    try { const parsed=validateStudioShortcut(JSON.parse(raw)); if(parsed) return parsed; } catch { /* fall back */ }
  }
  if(role==='moderator') {
    const legacy=storage.getItem(LEGACY_MODERATOR_KEY);
    if(legacy==='mo'||legacy==='mx') return {modifiers:['shift'],keys:['m',legacy[1]]};
  }
  return defaultStudioShortcut(role);
}
function readPair(storage: ShortcutStorage|null) {
  const fallback={owner:defaultStudioShortcut('owner'),moderator:defaultStudioShortcut('moderator')};
  if(!storage)return fallback;
  try{
    const owner=parseStored(storage,'owner'),moderator=parseStored(storage,'moderator');
    return studioShortcutsConflict(owner,moderator)?fallback:{owner,moderator};
  }catch{return fallback;}
}
export function readStudioShortcut(role: StudioShortcutRole, storage: ShortcutStorage|null=getBrowserStorage()): StudioShortcutConfig {
  return readPair(storage)[role];
}
function notify() {
  if(typeof window!=='undefined') window.dispatchEvent(new CustomEvent(STUDIO_SHORTCUT_CHANGE_EVENT));
}
function writePair(pair: Record<StudioShortcutRole,StudioShortcutConfig>,storage:ShortcutStorage|null):StudioShortcutWriteResult{
  if(!storage)return {ok:false,error:'storage'};
  let ownerBefore:string|null=null,modBefore:string|null=null,snapshotReady=false;
  try{
    ownerBefore=storage.getItem(storageKeys.owner);modBefore=storage.getItem(storageKeys.moderator);snapshotReady=true;
    storage.setItem(storageKeys.owner,JSON.stringify(pair.owner));
    storage.setItem(storageKeys.moderator,JSON.stringify(pair.moderator));
  }catch{
    // Restore previous values if possible. Invalid/conflicting storage always falls back to
    // defaults regardless, and direct /admin + /moderator routes remain available.
    if(snapshotReady){
      try{if(ownerBefore===null)storage.removeItem(storageKeys.owner);else storage.setItem(storageKeys.owner,ownerBefore);}catch{}
      try{if(modBefore===null)storage.removeItem(storageKeys.moderator);else storage.setItem(storageKeys.moderator,modBefore);}catch{}
    }
    return {ok:false,error:'storage'};
  }
  notify();return {ok:true};
}
export function saveStudioShortcut(role:StudioShortcutRole, config:unknown, storage:ShortcutStorage|null=getBrowserStorage()):StudioShortcutWriteResult {
  const validated=validateStudioShortcut(config);
  if(!validated)return {ok:false,error:'invalid'};
  const pair=readPair(storage),other=role==='owner'?'moderator':'owner';
  if(studioShortcutsConflict(validated,pair[other]))return {ok:false,error:'conflict'};
  return writePair({...pair,[role]:validated},storage);
}
export function resetStudioShortcut(role:StudioShortcutRole,storage:ShortcutStorage|null=getBrowserStorage()):StudioShortcutWriteResult {
  const pair=readPair(storage),other=role==='owner'?'moderator':'owner';
  const ownDefault=defaultStudioShortcut(role);
  if(studioShortcutsConflict(ownDefault,pair[other])){
    const result=resetAllStudioShortcuts(storage);return result.ok?{...result,resetBoth:true}:result;
  }
  return writePair({...pair,[role]:ownDefault},storage);
}
export function resetAllStudioShortcuts(storage:ShortcutStorage|null=getBrowserStorage()):StudioShortcutWriteResult {
  return writePair({owner:defaultStudioShortcut('owner'),moderator:defaultStudioShortcut('moderator')},storage);
}

/** Pure state transition for a held exact modifier mask and 1–3 sequential keys. */
export function advanceStudioShortcut(state:AdminShortcutState,input:StudioShortcutKeyInput,config:StudioShortcutConfig):{nextState:AdminShortcutState;triggered:boolean}{
  const reset=()=>({nextState:{...INITIAL_STUDIO_SHORTCUT_STATE},triggered:false});
  const valid=validateStudioShortcut(config);
  if(input.isEditableTarget||!valid||!matchesStudioModifiers(input,valid)||!Number.isFinite(input.nowMs))return reset();
  const expired=state.step>0 && (input.nowMs-state.startedAtMs>STUDIO_SHORTCUT_WINDOW_MS||input.nowMs<state.startedAtMs);
  const current=expired||state.step<0||state.step>=valid.keys.length?INITIAL_STUDIO_SHORTCUT_STATE:state;
  if(input.repeat||isStudioModifierKey(input.key))return {nextState:current,triggered:false};
  const key=normalizeStudioKey(input);
  if(!key)return reset();
  const matched=key===valid.keys[current.step];
  const step=matched?current.step+1:key===valid.keys[0]?1:0;
  if(step===valid.keys.length)return {nextState:{...INITIAL_STUDIO_SHORTCUT_STATE},triggered:true};
  if(!step)return reset();
  return {nextState:{step,startedAtMs:matched&&current.step>0?current.startedAtMs:input.nowMs},triggered:false};
}
