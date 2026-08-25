import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Input, Select } from '@/components/ui/Field'

const FORMAT_VALUES = ['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING'] as const
const STATUS_VALUES = ['OPEN_ENROLLMENT', 'COMING_SOON', 'FULL', 'WAITLIST', 'ON_DEMAND', 'ARCHIVED'] as const
const CURRENCY_VALUES = ['XAF', 'RWF', 'USD', 'EUR'] as const

interface SessionRow {
  id: string
  startDate: string
  endDate: string
  timezone: string
  countryCode: string | null
  city: string | null
  format: (typeof FORMAT_VALUES)[number]
  language: string
  seatsTotal: number | null
  seatsAvailable: number | null
  status: (typeof STATUS_VALUES)[number]
  priceAmount: string | number | null
  priceCurrency: string | null
}

interface SessionDraft {
  startDate: string
  endDate: string
  timezone: string
  countryCode: string
  city: string
  format: (typeof FORMAT_VALUES)[number]
  language: string
  seatsTotal: string
  status: (typeof STATUS_VALUES)[number]
  priceAmount: string
  priceCurrency: string
}

const EMPTY_DRAFT: SessionDraft = {
  startDate: '', endDate: '', timezone: '', countryCode: '', city: '',
  format: 'VIRTUAL', language: 'fr', seatsTotal: '', status: 'OPEN_ENROLLMENT',
  priceAmount: '', priceCurrency: '',
}

function toLocalInputValue(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function rowToDraft(row: SessionRow): SessionDraft {
  return {
    startDate: toLocalInputValue(row.startDate),
    endDate: toLocalInputValue(row.endDate),
    timezone: row.timezone,
    countryCode: row.countryCode ?? '',
    city: row.city ?? '',
    format: row.format,
    language: row.language,
    seatsTotal: row.seatsTotal != null ? String(row.seatsTotal) : '',
    status: row.status,
    priceAmount: row.priceAmount != null ? String(row.priceAmount) : '',
    priceCurrency: row.priceCurrency ?? '',
  }
}

function draftToPayload(draft: SessionDraft): Record<string, unknown> {
  return {
    startDate: new Date(draft.startDate).toISOString(),
    endDate: new Date(draft.endDate).toISOString(),
    timezone: draft.timezone,
    countryCode: draft.countryCode || undefined,
    city: draft.city || undefined,
    format: draft.format,
    language: draft.language,
    seatsTotal: draft.seatsTotal ? Number(draft.seatsTotal) : undefined,
    status: draft.status,
    priceAmount: draft.priceAmount ? Number(draft.priceAmount) : undefined,
    priceCurrency: draft.priceCurrency || undefined,
  }
}

export function CourseSessionsManager({ courseId }: { courseId: string }) {
  const { t } = useTranslation('admin')
  const auth = useAuth()
  const [rows, setRows] = useState<SessionRow[]>([])
  const [drafts, setDrafts] = useState<Record<string, SessionDraft>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState<SessionDraft>(EMPTY_DRAFT)

  const load = useCallback(() => {
    setLoading(true)
    setError(false)
    auth.apiFetch<SessionRow[]>(`/sessions?courseId=${courseId}`)
      .then((sessions) => {
        setRows(sessions)
        setDrafts(Object.fromEntries(sessions.map((s) => [s.id, rowToDraft(s)])))
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId])

  useEffect(() => {
    load()
  }, [load])

  function updateDraft(id: string, field: keyof SessionDraft, value: string) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [field]: value } }))
  }

  async function handleSave(id: string) {
    setActionError(false)
    try {
      const updated = await auth.apiFetch<SessionRow>(`/sessions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(draftToPayload(drafts[id])),
      })
      setRows((current) => current.map((r) => (r.id === id ? updated : r)))
      setDrafts((current) => ({ ...current, [id]: rowToDraft(updated) }))
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t('courses.sessions.deleteConfirm'))) return
    setActionError(false)
    try {
      await auth.apiFetch(`/sessions/${id}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.id !== id))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<SessionRow>('/sessions', {
        method: 'POST',
        body: JSON.stringify({ ...draftToPayload(newDraft), courseId }),
      })
      setRows((current) => [...current, created])
      setDrafts((current) => ({ ...current, [created.id]: rowToDraft(created) }))
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  function renderFields(draft: SessionDraft, onChange: (field: keyof SessionDraft, value: string) => void) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Input type="datetime-local" label={t('courses.sessions.form.startDate')} value={draft.startDate} onChange={(e) => onChange('startDate', e.target.value)} />
        <Input type="datetime-local" label={t('courses.sessions.form.endDate')} value={draft.endDate} onChange={(e) => onChange('endDate', e.target.value)} />
        <Input label={t('courses.sessions.form.timezone')} placeholder="Africa/Ndjamena" value={draft.timezone} onChange={(e) => onChange('timezone', e.target.value)} />
        <Input label={t('courses.sessions.form.countryCode')} value={draft.countryCode} onChange={(e) => onChange('countryCode', e.target.value)} />
        <Input label={t('courses.sessions.form.city')} value={draft.city} onChange={(e) => onChange('city', e.target.value)} />
        <Select label={t('courses.sessions.form.format')} value={draft.format} onChange={(e) => onChange('format', e.target.value)}>
          {FORMAT_VALUES.map((f) => <option key={f} value={f}>{t(`courses.formatValues.${f}`)}</option>)}
        </Select>
        <Select label={t('courses.sessions.form.language')} value={draft.language} onChange={(e) => onChange('language', e.target.value)}>
          <option value="fr">FR</option>
          <option value="en">EN</option>
        </Select>
        <Input type="number" min={0} label={t('courses.sessions.form.seatsTotal')} value={draft.seatsTotal} onChange={(e) => onChange('seatsTotal', e.target.value)} />
        <Select label={t('courses.sessions.form.status')} value={draft.status} onChange={(e) => onChange('status', e.target.value)}>
          {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`courses.statusValues.${s}`)}</option>)}
        </Select>
        <Input type="number" min={0} step="0.01" label={t('courses.sessions.form.priceAmount')} value={draft.priceAmount} onChange={(e) => onChange('priceAmount', e.target.value)} />
        <Select label={t('courses.sessions.form.priceCurrency')} placeholder="—" value={draft.priceCurrency} onChange={(e) => onChange('priceCurrency', e.target.value)}>
          {CURRENCY_VALUES.map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-sm font-bold text-navy-950">{t('courses.sessions.title')}</h2>

      {actionError && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('courses.sessions.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-4 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : error ? (
        <p className="mt-4 text-sm text-danger">{t('courses.sessions.error')}</p>
      ) : (
        <div className="mt-4 space-y-4">
          {rows.length === 0 && <p className="text-sm text-ink-soft">{t('courses.sessions.empty')}</p>}
          {rows.map((row) => {
            const draft = drafts[row.id]
            if (!draft) return null
            return (
              <div key={row.id} className="rounded-xl border border-line p-4">
                {renderFields(draft, (field, value) => updateDraft(row.id, field, value))}
                <div className="mt-3 flex items-center gap-4">
                  <button type="button" onClick={() => handleSave(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
                    <Save className="h-3.5 w-3.5" aria-hidden /> {t('courses.sessions.form.submit')}
                  </button>
                  <button type="button" onClick={() => handleDelete(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('courses.deleteCta')}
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
              disabled={!newDraft.startDate || !newDraft.endDate || !newDraft.timezone}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('courses.sessions.addCta')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
