import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Input, Select, Textarea } from '@/components/ui/Field'

const FORMAT_VALUES = ['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING'] as const
const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface EventRow {
  id: string
  titleFr: string
  titleEn: string
  descriptionFr: string
  descriptionEn: string
  startDate: string
  endDate: string | null
  format: (typeof FORMAT_VALUES)[number]
  registrationUrl: string | null
  status: (typeof STATUS_VALUES)[number]
}

interface EventDraft {
  titleFr: string
  titleEn: string
  descriptionFr: string
  descriptionEn: string
  startDate: string
  endDate: string
  format: (typeof FORMAT_VALUES)[number]
  registrationUrl: string
  status: (typeof STATUS_VALUES)[number]
}

const EMPTY_DRAFT: EventDraft = {
  titleFr: '', titleEn: '', descriptionFr: '', descriptionEn: '',
  startDate: '', endDate: '', format: 'VIRTUAL', registrationUrl: '', status: 'DRAFT',
}

function toLocalInputValue(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function rowToDraft(row: EventRow): EventDraft {
  return {
    titleFr: row.titleFr,
    titleEn: row.titleEn,
    descriptionFr: row.descriptionFr,
    descriptionEn: row.descriptionEn,
    startDate: toLocalInputValue(row.startDate),
    endDate: row.endDate ? toLocalInputValue(row.endDate) : '',
    format: row.format,
    registrationUrl: row.registrationUrl ?? '',
    status: row.status,
  }
}

function draftToPayload(draft: EventDraft): Record<string, unknown> {
  return {
    titleFr: draft.titleFr,
    titleEn: draft.titleEn,
    descriptionFr: draft.descriptionFr,
    descriptionEn: draft.descriptionEn,
    startDate: new Date(draft.startDate).toISOString(),
    endDate: draft.endDate ? new Date(draft.endDate).toISOString() : undefined,
    format: draft.format,
    registrationUrl: draft.registrationUrl || undefined,
    status: draft.status,
  }
}

export default function AdminEventsPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<EventRow[]>([])
  const [drafts, setDrafts] = useState<Record<string, EventDraft>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState<EventDraft>(EMPTY_DRAFT)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<EventRow[]>('/events')
      .then((items) => {
        setRows(items)
        setDrafts(Object.fromEntries(items.map((r) => [r.id, rowToDraft(r)])))
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  function updateDraft(id: string, field: keyof EventDraft, value: string) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [field]: value } }))
  }

  async function handleSave(id: string) {
    setActionError(false)
    try {
      const updated = await auth.apiFetch<EventRow>(`/events/${id}`, { method: 'PATCH', body: JSON.stringify(draftToPayload(drafts[id])) })
      setRows((current) => current.map((r) => (r.id === id ? updated : r)))
      setDrafts((current) => ({ ...current, [id]: rowToDraft(updated) }))
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t('events.deleteConfirm'))) return
    setActionError(false)
    try {
      await auth.apiFetch(`/events/${id}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.id !== id))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<EventRow>('/events', { method: 'POST', body: JSON.stringify(draftToPayload(newDraft)) })
      setRows((current) => [...current, created])
      setDrafts((current) => ({ ...current, [created.id]: rowToDraft(created) }))
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  function renderFields(draft: EventDraft, onChange: (field: keyof EventDraft, value: string) => void) {
    return (
      <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input type="datetime-local" label={t('events.startDate')} value={draft.startDate} onChange={(e) => onChange('startDate', e.target.value)} />
          <Input type="datetime-local" label={t('events.endDate')} value={draft.endDate} onChange={(e) => onChange('endDate', e.target.value)} />
          <Select label={t('events.format')} value={draft.format} onChange={(e) => onChange('format', e.target.value)}>
            {FORMAT_VALUES.map((f) => <option key={f} value={f}>{t(`courses.formatValues.${f}`)}</option>)}
          </Select>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={t('events.titleFr')} value={draft.titleFr} onChange={(e) => onChange('titleFr', e.target.value)} />
          <Input label={t('events.titleEn')} value={draft.titleEn} onChange={(e) => onChange('titleEn', e.target.value)} />
          <Textarea label={t('events.descriptionFr')} rows={2} value={draft.descriptionFr} onChange={(e) => onChange('descriptionFr', e.target.value)} />
          <Textarea label={t('events.descriptionEn')} rows={2} value={draft.descriptionEn} onChange={(e) => onChange('descriptionEn', e.target.value)} />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={t('events.registrationUrl')} value={draft.registrationUrl} onChange={(e) => onChange('registrationUrl', e.target.value)} />
          <Select label={t('events.status')} value={draft.status} onChange={(e) => onChange('status', e.target.value)}>
            {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
          </Select>
        </div>
      </>
    )
  }

  return (
    <>
      <Seo title={t('events.meta.title')} description={t('events.meta.description')} lang={lang} path={path('adminEvents')} alternates={getAlternatePaths('adminEvents')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('events.title')}</h1>

      {actionError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('events.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : error ? (
        <p className="mt-6 text-sm text-danger">{t('events.error')}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.length === 0 && <p className="text-sm text-ink-soft">{t('events.empty')}</p>}
          {rows.map((row) => {
            const draft = drafts[row.id]
            if (!draft) return null
            return (
              <div key={row.id} className="rounded-xl border border-line bg-white p-4">
                {renderFields(draft, (field, value) => updateDraft(row.id, field, value))}
                <div className="mt-3 flex items-center gap-4">
                  <button type="button" onClick={() => handleSave(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
                    <Save className="h-3.5 w-3.5" aria-hidden /> {t('events.submit')}
                  </button>
                  <button type="button" onClick={() => handleDelete(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('events.removeItem')}
                  </button>
                </div>
              </div>
            )
          })}

          <div className="rounded-xl border border-dashed border-line p-4">
            {renderFields(newDraft, (field, value) => setNewDraft((d) => ({ ...d, [field]: value })))}
            <button
              type="button"
              onClick={handleAdd}
              disabled={!newDraft.titleFr || !newDraft.titleEn || !newDraft.descriptionFr || !newDraft.descriptionEn || !newDraft.startDate}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('events.addCta')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
