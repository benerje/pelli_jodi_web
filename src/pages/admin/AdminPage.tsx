import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { ShieldAlert, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { apiClient } from '@/services/api/client'
import { useSessionStore } from '@/store/sessionStore'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function AdminPage() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const toast = useToast()
  const role = useSessionStore((s) => s.role)
  const [profileId, setProfileId] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (role !== 'super_admin') {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="rounded-3xl border border-border/60 bg-white p-8 text-center shadow-sm">
          <ShieldAlert className="mx-auto h-10 w-10 text-destructive" />
          <h1 className="mt-4 font-serif text-2xl font-bold text-foreground">Super admin access required</h1>
          <p className="mt-2 text-sm text-muted-foreground">This page is only for super admins.</p>
          <Button className="mt-5" variant="outline" onClick={() => navigate('/dashboard')}>Go to dashboard</Button>
        </div>
      </div>
    )
  }

  const handleReview = () => {
    const id = profileId.trim()
    if (!id) {
      toast.error('Enter a profile ID.')
      return
    }
    if (!UUID_PATTERN.test(id)) {
      toast.error('Enter a valid profile ID (UUID).')
      return
    }
    if (reason.trim().length < 3) {
      toast.error('Enter a reason (at least 3 characters).')
      return
    }
    setConfirmOpen(true)
  }

  const handleDelete = async () => {
    const id = profileId.trim()
    setLoading(true)
    try {
      await apiClient.post(`/admin/profiles/${id}/delete/`, { reason: reason.trim() })
      toast.success('Profile permanently deleted.')
      setConfirmOpen(false)
      setProfileId('')
      setReason('')
      qc.invalidateQueries({ queryKey: ['recommended'] })
      qc.invalidateQueries({ queryKey: ['discover'] })
      qc.invalidateQueries({ queryKey: ['interests'] })
      qc.invalidateQueries({ queryKey: ['shortlists'] })
    } catch (e: any) {
      toast.error(e?.message || 'Could not delete profile.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 lg:p-8">
      <div className="rounded-3xl border border-border/60 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Super Admin</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-foreground">Delete profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter the profile ID to permanently delete it. The profile and its related records are removed and it
          disappears from discovery and matches immediately.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-profile-id" className="mb-1.5 block text-sm font-medium text-foreground">Profile ID</label>
            <input
              id="admin-profile-id"
              value={profileId}
              onChange={(e) => setProfileId(e.target.value)}
              placeholder="Paste profile UUID"
              className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label htmlFor="admin-delete-reason" className="mb-1.5 block text-sm font-medium text-foreground">Reason</label>
            <textarea
              id="admin-delete-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for deletion"
              className="min-h-[100px] w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <Button onClick={handleReview} disabled={loading} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            <Trash2 className="h-4 w-4" /> Delete profile
          </Button>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        onOpenChange={(open) => { if (!loading) setConfirmOpen(open) }}
        title="Permanently delete profile?"
        description="This cannot be undone. The profile is hard-deleted and removed from discovery and matches."
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setConfirmOpen(false)} disabled={loading}>Cancel</Button>
            <Button
              type="button"
              onClick={() => void handleDelete()}
              disabled={loading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <Trash2 className="h-4 w-4" /> {loading ? 'Deleting...' : 'Yes, delete permanently'}
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-sm">
          <p><span className="text-muted-foreground">Profile ID:</span> <span className="break-all font-mono text-xs">{profileId.trim()}</span></p>
          <p><span className="text-muted-foreground">Reason:</span> {reason.trim()}</p>
        </div>
      </Modal>
    </div>
  )
}
