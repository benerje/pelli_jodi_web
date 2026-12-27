import { useRef, useState } from 'react'
import { Eye, EyeOff, ImagePlus, Loader2, Star, Trash2, Upload } from 'lucide-react'
import type { PartnerProfilePhoto } from '@/services/api/partner'
import {
  deletePartnerProfilePhoto,
  updatePartnerProfilePhoto,
  uploadPartnerProfilePhoto,
} from '@/services/api/partner'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/utils'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 5 * 1024 * 1024
const MAX_PHOTOS = 10

export function PhotoManager({
  profileId,
  photos,
  onChanged,
}: {
  profileId: string
  photos: PartnerProfilePhoto[]
  onChanged: () => Promise<void> | void
}) {
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<PartnerProfilePhoto | null>(null)

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (inputRef.current) inputRef.current.value = ''
    if (!files.length) return
    const remaining = MAX_PHOTOS - photos.length
    if (remaining <= 0) {
      toast.error(`You can add up to ${MAX_PHOTOS} photos to a profile.`)
      return
    }
    const valid = files.filter((file) => {
      if (!ACCEPTED.includes(file.type)) {
        toast.error(`${file.name} is not supported. Upload a JPG, PNG or WebP image.`)
        return false
      }
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name} is larger than 5 MB. Choose a smaller image.`)
        return false
      }
      return true
    })
    if (!valid.length) return
    setUploading(true)
    try {
      for (const file of valid.slice(0, remaining)) {
        await uploadPartnerProfilePhoto(profileId, file)
      }
      await onChanged()
      toast.success('Photo uploaded. Your first photo is set as primary automatically.')
    } catch (error) {
      toast.error((error as Error).message)
      await onChanged()
    } finally {
      setUploading(false)
    }
  }

  const handleUpdate = async (photo: PartnerProfilePhoto, updates: { is_primary?: boolean; is_private?: boolean }) => {
    setBusyId(photo.id)
    try {
      await updatePartnerProfilePhoto(profileId, photo.id, updates)
      await onChanged()
      if (updates.is_primary) toast.success('Primary photo updated.')
      else if (updates.is_private !== undefined) {
        toast.success(updates.is_private ? 'Photo marked private.' : 'Photo is visible in discovery.')
      }
    } catch (error) {
      toast.error((error as Error).message)
    } finally {
      setBusyId(null)
    }
  }

  const confirmDelete = async () => {
    if (!pendingDelete) return
    await deletePartnerProfilePhoto(profileId, pendingDelete.id)
    await onChanged()
    toast.success('Photo removed.')
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo) => {
          const busy = busyId === photo.id || uploading
          return (
            <div
              key={photo.id}
              className={cn(
                'group relative overflow-hidden rounded-2xl border bg-muted',
                photo.is_primary ? 'border-primary ring-2 ring-primary/20' : 'border-border/70'
              )}
            >
              <div className="aspect-[4/5]">
                <img
                  src={photo.thumbnail_url || photo.url}
                  alt="Profile photo"
                  className={cn('h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]', photo.is_private && 'saturate-[0.75]')}
                />
              </div>
              {photo.is_primary ? (
                <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                  Primary
                </span>
              ) : null}
              {photo.is_private ? (
                <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#2A1733]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <EyeOff className="h-3 w-3" /> Private
                </span>
              ) : null}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-gradient-to-t from-[#1d1424]/90 via-[#1d1424]/50 to-transparent p-2 pt-8">
                {!photo.is_primary ? (
                  <button
                    type="button"
                    onClick={() => handleUpdate(photo, { is_primary: true })}
                    disabled={busy}
                    title="Make primary photo"
                    aria-label="Make primary photo"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-primary shadow transition hover:bg-white disabled:opacity-50"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleUpdate(photo, { is_private: !photo.is_private })}
                  disabled={busy}
                  title={photo.is_private ? 'Make visible in discovery' : 'Hide photo as private'}
                  aria-label={photo.is_private ? 'Make photo visible' : 'Mark photo private'}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-foreground shadow transition hover:bg-white disabled:opacity-50"
                >
                  {photo.is_private ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(photo)}
                  disabled={busy}
                  title="Delete photo"
                  aria-label="Delete photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-destructive shadow transition hover:bg-white disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        })}

        {photos.length < MAX_PHOTOS ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-[#FBF8FC] p-3 text-center text-muted-foreground transition hover:border-primary/50 hover:bg-secondary/30 hover:text-primary disabled:opacity-60"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-primary shadow-sm">
              {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
            </span>
            <span className="text-xs font-semibold">{uploading ? 'Uploading…' : 'Add photos'}</span>
            <span className="text-[10px] leading-snug">JPG, PNG, WebP · up to 5 MB each</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={handleFiles}
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Upload className="h-3.5 w-3.5" /> {photos.length}/{MAX_PHOTOS} photos added
        </span>
        <span>Private photos are saved but never shown in public discovery.</span>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null)
        }}
        title="Delete this photo?"
        description="The photo will be removed from this profile and from public discovery immediately."
        confirmLabel="Delete photo"
        onConfirm={confirmDelete}
      />
    </div>
  )
}
