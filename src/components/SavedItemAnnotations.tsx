import { Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  MAX_SAVED_ITEM_NOTE_LENGTH,
  MAX_SAVED_ITEM_TAGS,
  MAX_SAVED_TAG_LENGTH,
  type SavedItemKind,
} from '../utils/savedCollection';

export interface SavedItemAnnotationsProps {
  kind: SavedItemKind;
  id: string;
  itemLabel: string;
  note: string;
  tags: readonly string[];
  readOnly?: boolean;
  tone?: 'light' | 'dark';
  onSaveNote: (note: string) => void;
  onSaveTags: (tags: readonly string[]) => void;
}

export function SavedItemAnnotations({
  kind,
  id,
  itemLabel,
  note,
  tags,
  readOnly = false,
  tone = 'light',
  onSaveNote,
  onSaveTags,
}: SavedItemAnnotationsProps) {
  const [draftNote, setDraftNote] = useState(note);
  const [draftTag, setDraftTag] = useState('');

  useEffect(() => {
    setDraftNote(note);
  }, [note]);

  const handleAddTag = () => {
    const clean = draftTag.replace(/\s+/g, ' ').trim().slice(0, MAX_SAVED_TAG_LENGTH);
    if (!clean) return;
    if (tags.length >= MAX_SAVED_ITEM_TAGS) return;
    if (tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setDraftTag('');
      return;
    }
    onSaveTags([...tags, clean]);
    setDraftTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onSaveTags(tags.filter((t) => t !== tagToRemove));
  };

  if (readOnly && !note && tags.length === 0) return null;

  const isDark = tone === 'dark';

  return (
    <div
      data-testid={`saved-item-annotations-${kind}-${id}`}
      className={
        isDark
          ? 'mt-2 pt-2 border-t border-white/15 space-y-2'
          : 'mt-2 pt-2 border-t border-border-hairline/70 space-y-1.5'
      }
    >
      {/* Tags list + add input */}
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className={
              isDark
                ? 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-xs font-medium text-white'
                : 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-muted border border-control-border text-xs font-medium text-ink-primary'
            }
          >
            <span>{tag}</span>
            {!readOnly && (
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                aria-label={`Remove tag ${tag} from ${itemLabel}`}
                className={
                  isDark
                    ? 'inline-flex items-center justify-center rounded-full text-white/80 hover:text-white cursor-pointer'
                    : 'inline-flex items-center justify-center rounded-full text-ink-secondary hover:text-potteries-brick cursor-pointer'
                }
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
          </span>
        ))}
        {!readOnly && tags.length < MAX_SAVED_ITEM_TAGS && (
          <div className="inline-flex items-center gap-1">
            <input
              type="text"
              value={draftTag}
              onChange={(event) => setDraftTag(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddTag();
                }
              }}
              maxLength={MAX_SAVED_TAG_LENGTH}
              placeholder="Add tag…"
              aria-label={`Add tag for ${itemLabel}`}
              className={
                isDark
                  ? 'w-28 px-2.5 py-1.5 min-h-[36px] rounded-md border border-white/25 bg-black/40 text-xs text-white placeholder:text-white/55 focus:outline-hidden focus:border-white/60'
                  : 'w-24 px-2 py-0.5 rounded-md border border-control-border bg-white text-xs text-ink-primary placeholder:text-ink-secondary/70 focus:outline-hidden focus:border-blue-brick'
              }
            />
            <button
              type="button"
              onClick={handleAddTag}
              disabled={!draftTag.trim()}
              aria-label={`Save tag for ${itemLabel}`}
              className={
                isDark
                  ? 'inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-md border border-white/25 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors'
                  : 'inline-flex items-center justify-center w-6 h-6 rounded-md border border-control-border bg-white text-ink-secondary hover:text-blue-brick hover:bg-surface-muted disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors'
              }
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Inline note */}
      {readOnly ? (
        note ? (
          <p
            className={
              isDark
                ? 'text-xs text-white/85 italic leading-relaxed'
                : 'text-xs text-ink-secondary italic leading-relaxed'
            }
          >
            {note}
          </p>
        ) : null
      ) : (
        <input
          type="text"
          value={draftNote}
          onChange={(event) => setDraftNote(event.target.value)}
          onBlur={() => {
            if (draftNote.trim() !== note) {
              onSaveNote(draftNote);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }
          }}
          maxLength={MAX_SAVED_ITEM_NOTE_LENGTH}
          placeholder="Add research note…"
          aria-label={`Research note for ${itemLabel}`}
          className={
            isDark
              ? 'w-full px-2.5 py-1.5 min-h-[36px] rounded-md border border-white/25 bg-black/40 text-xs text-white placeholder:text-white/55 focus:outline-hidden focus:border-white/60'
              : 'w-full px-2 py-1 rounded-md border border-border-hairline bg-white text-xs text-ink-primary placeholder:text-ink-secondary/70 focus:outline-hidden focus:border-blue-brick'
          }
        />
      )}
    </div>
  );
}
