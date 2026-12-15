'use client'

import { createSupabaseBrowserClient } from '@/lib/supabase/client'
import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Alert, Label, inputClass } from '@/components/ui/Field'
import { cn } from '@/utils/cn'

export interface AvailabilityWindowInput {
  start_time: string
  end_time: string
  notes: string
  is_active: boolean
}

interface AvailabilityToggleProps {
  spotId: string
  spotLabel?: string
  currentAvailability?: {
    id: string
    start_time: string
    end_time: string
    notes?: string | null
    is_active: boolean | null
  }
  spotVerified?: boolean
  onUpdate?: () => void
  onClose?: () => void
  /** Optional override used by the demo; defaults to the live API. */
  saveHandler?: (input: AvailabilityWindowInput, existingId?: string) => Promise<void>
}

const pad = (n: number) => String(n).padStart(2, '0')
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`

const getCurrentLocalTime = () => toLocalInput(new Date())

const presets: { label: string; end: () => Date }[] = [
  { label: '4 hours', end: () => new Date(Date.now() + 4 * 3600_000) },
  {
    label: 'Until tonight',
    end: () => {
      const d = new Date()
      d.setHours(23, 0, 0, 0)
      return d.getTime() > Date.now() ? d : new Date(Date.now() + 3 * 3600_000)
    },
  },
  {
    label: 'Through the weekend',
    end: () => {
      const d = new Date()
      d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7))
      d.setHours(9, 0, 0, 0)
      return d
    },
  },
]

export function AvailabilityToggle({
  spotId,
  spotLabel,
  currentAvailability,
  spotVerified = true,
  onUpdate,
  onClose,
  saveHandler,
}: AvailabilityToggleProps) {
  const [formData, setFormData] = useState({
    startTime: currentAvailability ? toLocalInput(new Date(currentAvailability.start_time)) : getCurrentLocalTime(),
    endTime: currentAvailability ? toLocalInput(new Date(currentAvailability.end_time)) : '',
    notes: currentAvailability?.notes || '',
    isActive: currentAvailability ? false : true,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target

    if (type === 'checkbox' && name === 'isActive') {
      const isChecked = (e.target as HTMLInputElement).checked
      setFormData((prev) => ({
        ...prev,
        isActive: isChecked,
        // If making immediately available, set start time to now
        startTime: isChecked ? getCurrentLocalTime() : prev.startTime,
      }))
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  const callApi = async (method: 'POST' | 'PUT', body: Record<string, unknown>) => {
    const response = await fetch('/api/availabilities', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || errorData.details || 'Failed to save availability')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!saveHandler) {
        const supabase = createSupabaseBrowserClient()
        const { data: { session } } = await supabase.auth.getSession()
        if (!session?.access_token) {
          window.location.href = '/'
          return
        }
      }

      if (!spotVerified) {
        setError('Cannot create availability for unverified parking spots. Please wait for admin approval.')
        return
      }

      const finalStartTime = formData.isActive ? getCurrentLocalTime() : formData.startTime
      if (!finalStartTime) return setError('Start time is required')
      if (!formData.endTime) return setError('End time is required')

      const startDate = new Date(finalStartTime)
      const endDate = new Date(formData.endTime)
      if (isNaN(startDate.getTime())) return setError('Invalid start time format')
      if (isNaN(endDate.getTime())) return setError('Invalid end time format')
      if (endDate <= startDate) return setError('End time must be after start time')
      if (!formData.isActive && !currentAvailability && startDate.getTime() < Date.now() - 60_000) {
        return setError('Start time cannot be in the past')
      }

      const input: AvailabilityWindowInput = {
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
        notes: formData.notes,
        is_active: true,
      }

      if (saveHandler) {
        await saveHandler(input, currentAvailability?.id)
      } else if (currentAvailability) {
        await callApi('PUT', { id: currentAvailability.id, ...input })
      } else {
        await callApi('POST', { spot_id: spotId, ...input })
      }

      onUpdate?.()
      onClose?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update availability')
    } finally {
      setLoading(false)
    }
  }

  const handleDeactivate = async () => {
    if (!currentAvailability) return
    setLoading(true)
    try {
      if (saveHandler) {
        await saveHandler(
          { start_time: currentAvailability.start_time, end_time: currentAvailability.end_time, notes: '', is_active: false },
          currentAvailability.id
        )
      } else {
        await callApi('PUT', { id: currentAvailability.id, is_active: false })
      }
      onUpdate?.()
      onClose?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate availability')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={currentAvailability ? 'Edit sharing window' : `Share ${spotLabel ? `spot ${spotLabel}` : 'your spot'}`}
      description="Neighbors can claim it any time inside this window."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!spotVerified && (
          <Alert tone="warning">
            This spot is pending admin verification. You can share it once it&apos;s approved.
          </Alert>
        )}
        {error && <Alert>{error}</Alert>}

        <label
          htmlFor="isActive"
          className="flex cursor-pointer items-center justify-between rounded-xl bg-white p-3.5 ring-1 ring-ink/10"
        >
          <span>
            <span className="block text-sm font-medium text-ink">Start right now</span>
            <span className="block text-xs text-ink/50">Your spot goes live the moment you save</span>
          </span>
          <span className="relative inline-flex">
            <input
              id="isActive"
              name="isActive"
              type="checkbox"
              checked={formData.isActive}
              onChange={handleInputChange}
              className="peer sr-only"
            />
            <span className="h-6 w-11 rounded-full bg-ink/15 transition peer-checked:bg-accent peer-focus-visible:ring-4 peer-focus-visible:ring-accent/40" />
            <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
          </span>
        </label>

        <div className={cn('grid gap-4 sm:grid-cols-2', formData.isActive && 'sm:grid-cols-1')}>
          {!formData.isActive && (
            <div>
              <Label htmlFor="startTime">Starts</Label>
              <input
                id="startTime"
                name="startTime"
                type="datetime-local"
                value={formData.startTime}
                onChange={handleInputChange}
                required
                className={inputClass}
              />
            </div>
          )}
          <div>
            <Label htmlFor="endTime">Ends</Label>
            <input
              id="endTime"
              name="endTime"
              type="datetime-local"
              value={formData.endTime}
              onChange={handleInputChange}
              required
              className={inputClass}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, endTime: toLocalInput(p.end()) }))}
                  className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-xs text-ink/70 transition hover:border-ink/30 hover:text-ink"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor="notes">Notes for neighbors (optional)</Label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            rows={3}
            className={inputClass}
            placeholder="Compact cars only, EV charger available, back by 6pm…"
          />
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          {currentAvailability && currentAvailability.is_active && (
            <Button type="button" variant="danger" className="flex-1" onClick={handleDeactivate} disabled={loading}>
              Stop sharing
            </Button>
          )}
          <Button type="submit" className="flex-1" disabled={loading || !spotVerified}>
            {loading ? 'Saving…' : currentAvailability ? 'Save window' : 'Share spot'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
