import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Disc3,
  Edit3,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  isDuplicateSpotifyPlaylistId,
  parseSpotifyPlaylistLink,
  pickReplacementDefaultAfterDelete,
  reorderManagedPlaylists,
  sortManagedPlaylists,
  type ManagedPlaylistRecord,
  type PlaylistPreviewData,
} from '@/src/utils/managedPlaylists';
import {
  PlaylistMutationError,
  PlaylistPreviewError,
  adminCreateManagedPlaylist,
  adminDeleteManagedPlaylist,
  adminPersistPlaylistOrder,
  adminSetDefaultManagedPlaylist,
  adminUpdateManagedPlaylistLink,
  fetchPlaylistPreview,
} from '@/src/utils/supabasePlaylists';

export interface PlaylistManagerPanelProps {
  playlists: ManagedPlaylistRecord[];
  tableReady: boolean;
  coverCache?: Record<string, string>;
  onPlaylistsChanged: (next: ManagedPlaylistRecord[]) => void;
  onSelectPreviewInPlayer: (spotifyPlaylistId: string) => void;
}

export default function PlaylistManagerPanel({
  playlists,
  tableReady,
  coverCache,
  onPlaylistsChanged,
  onSelectPreviewInPlayer,
}: PlaylistManagerPanelProps) {
  const [linkInput, setLinkInput] = useState('');
  const [preview, setPreview] = useState<PlaylistPreviewData | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  // Edit-link inline state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLinkInput, setEditLinkInput] = useState('');
  const [editPreview, setEditPreview] = useState<PlaylistPreviewData | null>(null);
  const [editPreviewLoading, setEditPreviewLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete inline confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const ordered = sortManagedPlaylists(playlists);

  useEffect(() => {
    if (!formSuccess) return;
    const t = window.setTimeout(() => setFormSuccess(null), 3500);
    return () => window.clearTimeout(t);
  }, [formSuccess]);

  const handleResetAddForm = () => {
    setLinkInput('');
    setPreview(null);
    setFormError(null);
  };

  const handlePreviewAdd = async () => {
    setFormError(null);
    setFormSuccess(null);
    setPreview(null);

    const parsed = parseSpotifyPlaylistLink(linkInput);
    if (!parsed) {
      setFormError('Tautan tidak valid. Gunakan tautan playlist Spotify (https://open.spotify.com/playlist/...).');
      return;
    }

    if (isDuplicateSpotifyPlaylistId(ordered, parsed.playlistId)) {
      setFormError('Playlist ini sudah tersimpan di daftar.');
      return;
    }

    setPreviewLoading(true);
    try {
      const data = await fetchPlaylistPreview(parsed.playlistId, parsed.canonicalUrl);
      setPreview(data);
    } catch (err) {
      if (err instanceof PlaylistPreviewError) {
        setFormError(err.message);
      } else {
        setFormError('Gagal memuat pratinjau playlist dari Spotify.');
      }
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSaveNewPlaylist = async () => {
    if (!preview) return;
    setFormError(null);
    setFormSuccess(null);

    if (isDuplicateSpotifyPlaylistId(ordered, preview.spotifyPlaylistId)) {
      setFormError('Playlist ini sudah tersimpan di daftar.');
      return;
    }

    setBusyAction('add');
    try {
      const nextSortOrder =
        ordered.length > 0 ? Math.max(...ordered.map((p) => p.sortOrder)) + 1 : 0;
      const makeDefault = ordered.length === 0;
      const created = await adminCreateManagedPlaylist({
        preview,
        sortOrder: nextSortOrder,
        makeDefault,
      });
      const nextList = sortManagedPlaylists([...ordered, created]);
      handleResetAddForm();
      setFormSuccess('Playlist berhasil ditambahkan.');
      onPlaylistsChanged(nextList);
    } catch (err) {
      setFormError(
        err instanceof PlaylistMutationError ? err.message : 'Gagal menyimpan playlist.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleSetDefault = async (item: ManagedPlaylistRecord) => {
    if (item.isDefault) return;
    setFormError(null);
    setBusyAction(`default:${item.id}`);
    try {
      await adminSetDefaultManagedPlaylist(item.id);
      const nextList = ordered.map((p) => ({
        ...p,
        isDefault: p.id === item.id,
      }));
      onPlaylistsChanged(nextList);
      setFormSuccess(`"${item.title}" dijadikan playlist default.`);
    } catch (err) {
      setFormError(
        err instanceof PlaylistMutationError ? err.message : 'Gagal mengubah playlist default.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleMove = async (item: ManagedPlaylistRecord, direction: -1 | 1) => {
    setFormError(null);
    const reordered = reorderManagedPlaylists(ordered, item.id, direction);
    if (reordered.every((p, idx) => p.id === ordered[idx]?.id)) return;

    setBusyAction(`move:${item.id}`);
    try {
      await adminPersistPlaylistOrder(reordered);
      onPlaylistsChanged(reordered);
    } catch (err) {
      setFormError(
        err instanceof PlaylistMutationError ? err.message : 'Gagal menyimpan urutan playlist.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleStartEdit = (item: ManagedPlaylistRecord) => {
    setEditingId(item.id);
    setEditLinkInput(item.spotifyUrl);
    setEditPreview(null);
    setEditError(null);
    setConfirmDeleteId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditLinkInput('');
    setEditPreview(null);
    setEditError(null);
  };

  const handlePreviewEdit = async (target: ManagedPlaylistRecord) => {
    setEditError(null);
    setEditPreview(null);

    const parsed = parseSpotifyPlaylistLink(editLinkInput);
    if (!parsed) {
      setEditError('Tautan playlist Spotify tidak valid.');
      return;
    }

    if (isDuplicateSpotifyPlaylistId(ordered, parsed.playlistId, target.id)) {
      setEditError('Playlist tersebut sudah ada pada entri lain.');
      return;
    }

    setEditPreviewLoading(true);
    try {
      const data = await fetchPlaylistPreview(parsed.playlistId, parsed.canonicalUrl);
      setEditPreview(data);
    } catch (err) {
      setEditError(
        err instanceof PlaylistPreviewError
          ? err.message
          : 'Gagal memuat pratinjau tautan baru.'
      );
    } finally {
      setEditPreviewLoading(false);
    }
  };

  const handleSaveEdit = async (target: ManagedPlaylistRecord) => {
    if (!editPreview) return;
    setEditError(null);
    setBusyAction(`edit:${target.id}`);
    try {
      const updated = await adminUpdateManagedPlaylistLink(target.id, editPreview);
      const nextList = sortManagedPlaylists(
        ordered.map((p) => (p.id === updated.id ? updated : p))
      );
      onPlaylistsChanged(nextList);
      onSelectPreviewInPlayer(updated.spotifyPlaylistId);
      handleCancelEdit();
      setFormSuccess('Playlist berhasil diperbarui.');
    } catch (err) {
      setEditError(
        err instanceof PlaylistMutationError ? err.message : 'Gagal memperbarui playlist.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleConfirmDelete = async (target: ManagedPlaylistRecord) => {
    setFormError(null);
    setBusyAction(`delete:${target.id}`);
    try {
      const replacement = pickReplacementDefaultAfterDelete(ordered, target.id);
      await adminDeleteManagedPlaylist(target.id);
      let nextList = ordered.filter((p) => p.id !== target.id);
      if (replacement) {
        await adminSetDefaultManagedPlaylist(replacement.id);
        nextList = nextList.map((p) => ({
          ...p,
          isDefault: p.id === replacement.id,
        }));
      }
      onPlaylistsChanged(sortManagedPlaylists(nextList));
      setConfirmDeleteId(null);
      setFormSuccess('Playlist telah dihapus.');
    } catch (err) {
      setFormError(
        err instanceof PlaylistMutationError ? err.message : 'Gagal menghapus playlist.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      data-testid="admin-playlist-manager"
      className="spotify-ios-pane mb-4 rounded-[22px] p-4 sm:mb-5 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] pb-3 dark:border-white/[0.1]">
        <div>
          <h3 className="font-ea-display text-[15px] font-bold tracking-[-0.015em] text-[var(--text-ink)]">
            Kelola Playlist
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
            Atur playlist yang tampil untuk pengunjung.
          </p>
        </div>
        <span className="font-ea-mono rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[var(--accent-text)] uppercase">
          Admin
        </span>
      </div>

      {!tableReady && (
        <p
          data-testid="admin-playlist-migration-warning"
          role="status"
          className="mt-3 rounded-[14px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3.5 py-2.5 text-[12px] leading-relaxed text-[var(--text-ink)]"
        >
          Penyimpanan playlist belum aktif. Jalankan pembaruan database terlebih dahulu agar perubahan tersimpan.
        </p>
      )}

      {/* Add Playlist Input + Preview Before Saving */}
      <div className="mt-3.5 space-y-2.5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="url"
            value={linkInput}
            onChange={(e) => {
              setLinkInput(e.target.value);
              setPreview(null);
              setFormError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handlePreviewAdd();
              }
            }}
            placeholder="Tautan playlist Spotify"
            aria-label="Tautan playlist Spotify"
            data-testid="admin-playlist-url-input"
            className="liquid-glass-well min-h-[42px] flex-1 rounded-[14px] px-3.5 text-[13px] text-[var(--text-ink)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/45"
          />
          <button
            type="button"
            data-testid="admin-playlist-preview-btn"
            disabled={previewLoading || !linkInput.trim()}
            onClick={() => void handlePreviewAdd()}
            className="liquid-glass-pill-btn inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[14px] px-4 text-[12.5px] font-semibold text-[var(--text-ink)] transition-colors hover:text-[#15803d] disabled:opacity-55 dark:hover:text-[#1ed760]"
          >
            {previewLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Pratinjau</span>
          </button>
        </div>

        {formError && (
          <p
            role="alert"
            data-testid="admin-playlist-error"
            className="rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2 text-[12px] font-medium text-[var(--text-ink)]"
          >
            {formError}
          </p>
        )}

        {formSuccess && (
          <p
            role="status"
            data-testid="admin-playlist-success"
            className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#1DB954]/40 bg-[#1DB954]/10 px-3 py-2 text-[12px] font-medium text-[#15803d] dark:text-[#1ed760]"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formSuccess}</span>
          </p>
        )}

        {preview && (
          <div
            data-testid="admin-playlist-preview-card"
            className="liquid-glass-subcard flex flex-col gap-3 rounded-[16px] p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[12px] border border-black/10 bg-[var(--bg-muted)] dark:border-white/15">
                {preview.coverUrl ? (
                  <img
                    src={preview.coverUrl}
                    alt={preview.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-[#1DB954]">
                    <Disc3 className="h-6 w-6" aria-hidden="true" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-bold text-[var(--text-ink)]">
                  {preview.title}
                </p>
                <p className="truncate text-[12px] text-[var(--text-muted)]">
                  {preview.ownerName || 'Spotify'}
                  {preview.trackCount > 0 ? ` · ${preview.trackCount} lagu` : ''}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={handleResetAddForm}
                className="min-h-[38px] rounded-full border border-[var(--border-line)] px-3.5 text-[12px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-ink)]"
              >
                Batal
              </button>
              <button
                type="button"
                data-testid="admin-playlist-add-btn"
                disabled={busyAction === 'add'}
                onClick={() => void handleSaveNewPlaylist()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1DB954] px-4 text-[12px] font-bold text-[#051209] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {busyAction === 'add' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Tambah Playlist</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Saved Playlists Management List */}
      <div className="mt-4 space-y-2">
        {ordered.length === 0 ? (
          <p className="rounded-[14px] border border-dashed border-[var(--border-line)] px-4 py-4 text-center text-[12.5px] text-[var(--text-muted)]">
            Belum ada playlist tersimpan.
          </p>
        ) : (
          ordered.map((item, idx) => {
            const isEditing = editingId === item.id;
            const isConfirmingDelete = confirmDeleteId === item.id;
            const isBusy =
              busyAction === `default:${item.id}` ||
              busyAction === `move:${item.id}` ||
              busyAction === `edit:${item.id}` ||
              busyAction === `delete:${item.id}`;

            return (
              <div
                key={item.id}
                data-testid={`admin-playlist-row-${item.spotifyPlaylistId}`}
                className={`rounded-[16px] border p-3 transition-colors ${
                  item.isDefault
                    ? 'border-[#1DB954]/45 bg-[#1DB954]/[0.06] dark:bg-[#1DB954]/[0.09]'
                    : 'border-black/[0.08] bg-white/50 dark:border-white/[0.09] dark:bg-white/[0.035]'
                }`}
              >
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-[10px] border border-black/10 bg-[var(--bg-muted)] dark:border-white/15">
                      {(() => {
                        const resolvedCover = item.coverUrl || coverCache?.[item.spotifyPlaylistId] || null;
                        return resolvedCover ? (
                          <img
                            src={resolvedCover}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="grid h-full w-full place-items-center text-[#1DB954]">
                            <Disc3 className="h-4.5 w-4.5" aria-hidden="true" />
                          </div>
                        );
                      })()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-[13.5px] font-bold text-[var(--text-ink)]">
                          {item.title}
                        </p>
                        {item.isDefault && (
                          <span
                            data-testid={`admin-playlist-default-badge-${item.spotifyPlaylistId}`}
                            className="font-ea-mono inline-flex items-center gap-1 rounded-full bg-[#1DB954]/18 px-2 py-0.5 text-[9.5px] font-bold tracking-[0.06em] text-[#15803d] uppercase dark:text-[#1ed760]"
                          >
                            <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                            <span>Default</span>
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11.5px] text-[var(--text-muted)]">
                        {item.ownerName || 'Spotify'}
                        {item.trackCount > 0 ? ` · ${item.trackCount} lagu` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {!item.isDefault && (
                      <button
                        type="button"
                        data-testid={`admin-playlist-set-default-${item.spotifyPlaylistId}`}
                        disabled={isBusy}
                        onClick={() => void handleSetDefault(item)}
                        className="liquid-glass-pill-btn inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-[var(--text-ink)] transition-colors hover:text-[#15803d] disabled:opacity-50 dark:hover:text-[#1ed760]"
                      >
                        <Star className="h-3 w-3" aria-hidden="true" />
                        <span>Jadikan Default</span>
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid={`admin-playlist-move-up-${item.spotifyPlaylistId}`}
                      aria-label="Naikkan urutan"
                      disabled={isBusy || idx === 0}
                      onClick={() => void handleMove(item, -1)}
                      className="liquid-glass-pill-btn grid h-[34px] w-[34px] place-items-center rounded-full text-[var(--text-ink)] disabled:opacity-40"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid={`admin-playlist-move-down-${item.spotifyPlaylistId}`}
                      aria-label="Turunkan urutan"
                      disabled={isBusy || idx === ordered.length - 1}
                      onClick={() => void handleMove(item, 1)}
                      className="liquid-glass-pill-btn grid h-[34px] w-[34px] place-items-center rounded-full text-[var(--text-ink)] disabled:opacity-40"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid={`admin-playlist-edit-${item.spotifyPlaylistId}`}
                      aria-label="Ganti tautan playlist"
                      disabled={isBusy}
                      onClick={() =>
                        isEditing ? handleCancelEdit() : handleStartEdit(item)
                      }
                      className="liquid-glass-pill-btn grid h-[34px] w-[34px] place-items-center rounded-full text-[var(--text-ink)] disabled:opacity-40"
                    >
                      {isEditing ? (
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>

                    <button
                      type="button"
                      data-testid={`admin-playlist-delete-${item.spotifyPlaylistId}`}
                      aria-label="Hapus playlist"
                      disabled={isBusy}
                      onClick={() => {
                        setEditingId(null);
                        setConfirmDeleteId(isConfirmingDelete ? null : item.id);
                      }}
                      className="liquid-glass-pill-btn grid h-[34px] w-[34px] place-items-center rounded-full text-[var(--accent)] disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Inline Edit Link + Preview */}
                {isEditing && (
                  <div className="mt-3 space-y-2 border-t border-black/[0.07] pt-3 dark:border-white/[0.09]">
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <input
                        type="url"
                        value={editLinkInput}
                        onChange={(e) => {
                          setEditLinkInput(e.target.value);
                          setEditPreview(null);
                          setEditError(null);
                        }}
                        placeholder="Tautan playlist baru"
                        aria-label="Tautan playlist Spotify baru"
                        data-testid={`admin-playlist-edit-input-${item.spotifyPlaylistId}`}
                        className="liquid-glass-well min-h-[38px] flex-1 rounded-[12px] px-3 text-[12.5px] text-[var(--text-ink)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/45"
                      />
                      <button
                        type="button"
                        disabled={editPreviewLoading}
                        onClick={() => void handlePreviewEdit(item)}
                        className="liquid-glass-pill-btn inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[12px] px-3.5 text-[12px] font-semibold text-[var(--text-ink)] disabled:opacity-55"
                      >
                        {editPreviewLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Search className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Pratinjau</span>
                      </button>
                    </div>

                    {editError && (
                      <p role="alert" className="text-[11.5px] font-medium text-[var(--accent)]">
                        {editError}
                      </p>
                    )}

                    {editPreview && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#1DB954]/35 bg-[#1DB954]/[0.06] px-3 py-2">
                        <div className="min-w-0">
                          <p className="truncate text-[12.5px] font-bold text-[var(--text-ink)]">
                            {editPreview.title}
                          </p>
                          <p className="truncate text-[11px] text-[var(--text-muted)]">
                            {editPreview.ownerName || 'Spotify'}
                            {editPreview.trackCount > 0 ? ` · ${editPreview.trackCount} lagu` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busyAction === `edit:${item.id}`}
                          onClick={() => void handleSaveEdit(item)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#1DB954] px-3.5 text-[11.5px] font-bold text-[#051209] disabled:opacity-60"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Simpan</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Inline Delete Confirmation */}
                {isConfirmingDelete && (
                  <div
                    role="alertdialog"
                    aria-label="Konfirmasi hapus playlist"
                    data-testid={`admin-playlist-delete-confirm-${item.spotifyPlaylistId}`}
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-2.5"
                  >
                    <span className="text-[12px] font-semibold text-[var(--text-ink)]">
                      Hapus “{item.title}”?
                      {item.isDefault && ordered.length > 1
                        ? ' Playlist berikutnya akan menjadi Default.'
                        : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[32px] rounded-full border border-[var(--border-line)] bg-[var(--bg-surface)] px-3 text-[11.5px] font-medium text-[var(--text-ink)]"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        data-testid={`admin-playlist-delete-confirm-btn-${item.spotifyPlaylistId}`}
                        disabled={busyAction === `delete:${item.id}`}
                        onClick={() => void handleConfirmDelete(item)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[var(--accent-btn)] px-3 text-[11.5px] font-semibold text-white disabled:opacity-60"
                      >
                        {busyAction === `delete:${item.id}` && (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        )}
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
