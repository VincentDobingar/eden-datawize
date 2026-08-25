import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Input, Select, Textarea } from '@/components/ui/Field'

const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface TrainerRow {
  id: string
  slug: string
  name: string
  roleFr: string
  roleEn: string
  bioFr: string
  bioEn: string
  specialties: string[]
  languages: string[]
  photoUrl: string | null
  linkedin: string | null
  status: (typeof STATUS_VALUES)[number]
}

interface TrainerDraft {
  slug: string
  name: string
  roleFr: string
  roleEn: string
  bioFr: string
  bioEn: string
  specialties: string
  languages: string
  photoUrl: string
  linkedin: string
  status: (typeof STATUS_VALUES)[number]
}

const EMPTY_DRAFT: TrainerDraft = {
  slug: '', name: '', roleFr: '', roleEn: '', bioFr: '', bioEn: '',
  specialties: '', languages: '', photoUrl: '', linkedin: '', status: 'DRAFT',
}

function splitList(value: string): string[] {
  return value.split(',').map((v) => v.trim()).filter(Boolean)
}

function rowToDraft(row: TrainerRow): TrainerDraft {
  return {
    slug: row.slug,
    name: row.name,
    roleFr: row.roleFr,
    roleEn: row.roleEn,
    bioFr: row.bioFr,
    bioEn: row.bioEn,
    specialties: row.specialties.join(', '),
    languages: row.languages.join(', '),
    photoUrl: row.photoUrl ?? '',
    linkedin: row.linkedin ?? '',
    status: row.status,
  }
}

function draftToPayload(draft: TrainerDraft): Record<string, unknown> {
  return {
    slug: draft.slug,
    name: draft.name,
    roleFr: draft.roleFr,
    roleEn: draft.roleEn,
    bioFr: draft.bioFr,
    bioEn: draft.bioEn,
    specialties: splitList(draft.specialties),
    languages: splitList(draft.languages),
    photoUrl: draft.photoUrl || undefined,
    linkedin: draft.linkedin || undefined,
    status: draft.status,
  }
}

export default function AdminTrainersPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<TrainerRow[]>([])
  const [drafts, setDrafts] = useState<Record<string, TrainerDraft>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState<TrainerDraft>(EMPTY_DRAFT)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<TrainerRow[]>('/trainers')
      .then((items) => {
        setRows(items)
        setDrafts(Object.fromEntries(items.map((r) => [r.slug, rowToDraft(r)])))
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  function updateDraft(slug: string, field: keyof TrainerDraft, value: string) {
    setDrafts((current) => ({ ...current, [slug]: { ...current[slug], [field]: value } }))
  }

  async function handleSave(slug: string) {
    setActionError(false)
    try {
      const updated = await auth.apiFetch<TrainerRow>(`/trainers/${slug}`, { method: 'PATCH', body: JSON.stringify(draftToPayload(drafts[slug])) })
      setRows((current) => current.map((r) => (r.slug === slug ? updated : r)))
      setDrafts((current) => {
        const { [slug]: _old, ...rest } = current
        return { ...rest, [updated.slug]: rowToDraft(updated) }
      })
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(slug: string) {
    if (!window.confirm(t('trainers.deleteConfirm'))) return
    setActionError(false)
    try {
      await auth.apiFetch(`/trainers/${slug}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.slug !== slug))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<TrainerRow>('/trainers', { method: 'POST', body: JSON.stringify(draftToPayload(newDraft)) })
      setRows((current) => [...current, created])
      setDrafts((current) => ({ ...current, [created.slug]: rowToDraft(created) }))
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  function renderFields(draft: TrainerDraft, onChange: (field: keyof TrainerDraft, value: string) => void) {
    return (
      <>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input label={t('trainers.slug')} value={draft.slug} onChange={(e) => onChange('slug', e.target.value)} />
          <Input label={t('trainers.name')} value={draft.name} onChange={(e) => onChange('name', e.target.value)} />
          <Select label={t('trainers.status')} value={draft.status} onChange={(e) => onChange('status', e.target.value)}>
            {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
          </Select>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={t('trainers.roleFr')} value={draft.roleFr} onChange={(e) => onChange('roleFr', e.target.value)} />
          <Input label={t('trainers.roleEn')} value={draft.roleEn} onChange={(e) => onChange('roleEn', e.target.value)} />
          <Textarea label={t('trainers.bioFr')} rows={2} value={draft.bioFr} onChange={(e) => onChange('bioFr', e.target.value)} />
          <Textarea label={t('trainers.bioEn')} rows={2} value={draft.bioEn} onChange={(e) => onChange('bioEn', e.target.value)} />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={t('trainers.specialties')} value={draft.specialties} onChange={(e) => onChange('specialties', e.target.value)} />
          <Input label={t('trainers.languages')} value={draft.languages} onChange={(e) => onChange('languages', e.target.value)} />
          <Input label={t('trainers.photoUrl')} value={draft.photoUrl} onChange={(e) => onChange('photoUrl', e.target.value)} />
          <Input label={t('trainers.linkedin')} value={draft.linkedin} onChange={(e) => onChange('linkedin', e.target.value)} />
        </div>
      </>
    )
  }

  return (
    <>
      <Seo title={t('trainers.meta.title')} description={t('trainers.meta.description')} lang={lang} path={path('adminTrainers')} alternates={getAlternatePaths('adminTrainers')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('trainers.title')}</h1>

      {actionError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('trainers.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : error ? (
        <p className="mt-6 text-sm text-danger">{t('trainers.error')}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.length === 0 && <p className="text-sm text-ink-soft">{t('trainers.empty')}</p>}
          {rows.map((row) => {
            const draft = drafts[row.slug]
            if (!draft) return null
            return (
              <div key={row.slug} className="rounded-xl border border-line bg-white p-4">
                {renderFields(draft, (field, value) => updateDraft(row.slug, field, value))}
                <div className="mt-3 flex items-center gap-4">
                  <button type="button" onClick={() => handleSave(row.slug)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
                    <Save className="h-3.5 w-3.5" aria-hidden /> {t('trainers.submit')}
                  </button>
                  <button type="button" onClick={() => handleDelete(row.slug)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('trainers.removeItem')}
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
              disabled={!newDraft.slug || !newDraft.name || !newDraft.roleFr || !newDraft.roleEn || !newDraft.bioFr || !newDraft.bioEn}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('trainers.addCta')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
