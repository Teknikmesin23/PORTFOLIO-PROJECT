import React from 'react';
import EmojiPicker, {
  EmojiStyle,
  SkinTonePickerLocation,
  SuggestionMode,
  Theme,
  type EmojiClickData,
} from 'emoji-picker-react';
import { usePreferences } from '@/src/context/PreferencesContext';

interface IosEmojiPickerProps {
  onSelectEmoji: (emoji: string) => void;
  searchPlaceholder: string;
  height?: number;
  themeOverride?:'light'|'dark';
}

export default function IosEmojiPicker({
  onSelectEmoji,
  searchPlaceholder,
  height = 380,themeOverride,
}: IosEmojiPickerProps) {
  const { theme } = usePreferences();
  const isDark = (themeOverride||theme) === 'dark';

  const cssVars = {
    '--epr-bg-color': 'var(--bg-elevated)',
    '--epr-category-label-bg-color': 'var(--bg-elevated)',
    '--epr-text-color': 'var(--text-ink)',
    '--epr-picker-border-color': 'transparent',
    '--epr-hover-bg-color': 'var(--accent-soft)',
    '--epr-focus-bg-color': 'var(--accent-soft)',
    '--epr-highlight-color': 'var(--accent)',
    '--epr-search-input-bg-color': 'var(--bg-page)',
    '--epr-search-input-bg-color-active': 'var(--bg-page)',
    '--epr-search-input-text-color': 'var(--text-ink)',
    '--epr-search-input-placeholder-color': 'var(--text-muted)',
    '--epr-search-border-color': 'var(--border-line)',
    '--epr-search-border-color-active': 'var(--accent)',
    '--epr-search-input-border-radius': '12px',
    '--epr-search-input-height': '38px',
    '--epr-search-input-padding': '0 34px',
    '--epr-category-icon-active-color': 'var(--accent)',
    '--epr-emoji-size': '26px',
    '--epr-emoji-padding': '6px',
    '--epr-header-padding': '10px 12px',
    '--epr-border-radius': '14px',
  } as React.CSSProperties;

  return (
    <div
      data-testid="ios-emoji-picker"
      style={cssVars}
      className="w-[min(352px,calc(100vw-24px))] overflow-hidden rounded-[16px]"
    >
      <EmojiPicker
        emojiStyle={EmojiStyle.APPLE}
        colorScheme={isDark ? Theme.DARK : Theme.LIGHT}
        width="100%"
        height={height}
        lazyLoadEmojis={true}
        suggestedEmojisMode={SuggestionMode.RECENT}
        skinTonePickerLocation={SkinTonePickerLocation.SEARCH}
        previewConfig={{ showPreview: false }}
        searchPlaceholder={searchPlaceholder}
        onEmojiClick={(emojiData: EmojiClickData) => {
          onSelectEmoji(emojiData.emoji);
        }}
      />
    </div>
  );
}
