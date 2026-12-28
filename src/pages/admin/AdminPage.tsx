import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/Toast'
import { apiClient } from '@/services/api/client'
import { useSessionStore } from '@/store/sessionStore'

export default function AdminPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const role = useSessionStore((s) => s.role)
  const [profileId, setProfileId] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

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

  const handleDelete = async () => {
    const id = profileId.trim()
    if (!id) {
      toast.error('Enter a profile ID.')
      return
    }
    if (reason.trim().length < 3) {
      toast.error('Enter a reason (at least 3 characters).')
      return
    }
    if (!window.confirm(`Delete profile ${id}? This will hide/remove it from discovery.`)) return
    setLoading(true)
    try {
      await apiClient.post(`/admin/profiles/${id}/delete/`, { reason: reason.trim() })
      toast.success('Profile deleted.')
      setProfileId('')
      setReason('')
    } catch (e: any) {
      toast.error(e?.response?.data?.error?.message || e?.message || 'Could not delete profile.')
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
          Enter the profile ID to soft-delete it. The profile will be hidden from discovery.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Profile ID</label>
            <input
              value={profileId}
              onChange={(e) => setProfileId(e.target.value)}
              placeholder="Paste profile UUID"
              className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">Reason</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason for deletion"
              className="min-h-[100px] w-full rounded-xl border border-border bg-background px-3.5 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <Button onClick={handleDelete} disabled={loading} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            <Trash2 className="h-4 w-4" /> {loading ? 'Deleting...' : 'Delete profile'}
          </Button>
        </div>
      </div>
    </div>
  )
}
