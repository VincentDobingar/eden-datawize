import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Input, Select, Textarea } from '@/components/ui/Field'

const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface TestimonialRow {
  id: string
  authorName: string
  authorRoleFr: string
  authorRoleEn: string
  quoteFr: string
  quoteEn: string
  countryCode: string
  status: (typeof STATUS_VALUES)[number]
}

type TestimonialDraft = Omit<TestimonialRow, 'id'>

const EMPTY_DRAFT: TestimonialDraft = { authorName: '', authorRoleFr: '', authorRoleEn: '', quoteFr: '', quoteEn: '', countryCode: '', status: 'DRAFT' }

export default function AdminTestimonialsPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<TestimonialRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState(EMPTY_DRAFT)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<TestimonialRow[]>('/testimonials')
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  function updateRow<K extends keyof TestimonialRow>(id: string, field: K, value: TestimonialRow[K]) {
    setRows((current) => current.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  async function handleSave(id: string) {
    const row = rows.find((r) => r.id === id)
    if (!row) return
    setActionError(false)
    try {
      const { id: _id, ...data } = row
      const updated = await auth.apiFetch<TestimonialRow>(`/testimonials/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
      setRows((current) => current.map((r) => (r.id === id ? updated : r)))
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t('testimonials.deleteConfirm'))) return
    setActionError(false)
    try {
      await auth.apiFetch(`/testimonials/${id}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.id !== id))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<TestimonialRow>('/testimonials', { method: 'POST', body: JSON.stringify(newDraft) })
      setRows((current) => [...current, created])
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  return (
    <>
      <Seo title={t('testimonials.meta.title')} description={t('testimonials.meta.description')} lang={lang} path={path('adminTestimonials')} alternates={getAlternatePaths('adminTestimonials')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('testimonials.title')}</h1>

      {actionError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('testimonials.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : error ? (
        <p className="mt-6 text-sm text-danger">{t('testimonials.error')}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.length === 0 && <p className="text-sm text-ink-soft">{t('testimonials.empty')}</p>}
          {rows.map((row) => (
            <div key={row.id} className="rounded-xl border border-line bg-white p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input label={t('testimonials.authorName')} value={row.authorName} onChange={(e) => updateRow(row.id, 'authorName', e.target.value)} />
                <Input label={t('testimonials.countryCode')} value={row.countryCode} onChange={(e) => updateRow(row.id, 'countryCode', e.target.value)} />
                <Select label={t('testimonials.status')} value={row.status} onChange={(e) => updateRow(row.id, 'status', e.target.value as TestimonialRow['status'])}>
                  {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
                </Select>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input label={t('testimonials.authorRoleFr')} value={row.authorRoleFr} onChange={(e) => updateRow(row.id, 'authorRoleFr', e.target.value)} />
                <Input label={t('testimonials.authorRoleEn')} value={row.authorRoleEn} onChange={(e) => updateRow(row.id, 'authorRoleEn', e.target.value)} />
                <Textarea label={t('testimonials.quoteFr')} rows={2} value={row.quoteFr} onChange={(e) => updateRow(row.id, 'quoteFr', e.target.value)} />
                <Textarea label={t('testimonials.quoteEn')} rows={2} value={row.quoteEn} onChange={(e) => updateRow(row.id, 'quoteEn', e.target.value)} />
              </div>
              <div className="mt-3 flex items-center gap-4">
                <button type="button" onClick={() => handleSave(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
                  <Save className="h-3.5 w-3.5" aria-hidden /> {t('testimonials.submit')}
                </button>
                <button type="button" onClick={() => handleDelete(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('testimonials.removeItem')}
                </button>
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-dashed border-line p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input label={t('testimonials.authorName')} value={newDraft.authorName} onChange={(e) => setNewDraft((d) => ({ ...d, authorName: e.target.value }))} />
              <Input label={t('testimonials.countryCode')} value={newDraft.countryCode} onChange={(e) => setNewDraft((d) => ({ ...d, countryCode: e.target.value }))} />
              <Select label={t('testimonials.status')} value={newDraft.status} onChange={(e) => setNewDraft((d) => ({ ...d, status: e.target.value as TestimonialRow['status'] }))}>
                {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
              </Select>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input label={t('testimonials.authorRoleFr')} value={newDraft.authorRoleFr} onChange={(e) => setNewDraft((d) => ({ ...d, authorRoleFr: e.target.value }))} />
              <Input label={t('testimonials.authorRoleEn')} value={newDraft.authorRoleEn} onChange={(e) => setNewDraft((d) => ({ ...d, authorRoleEn: e.target.value }))} />
              <Textarea label={t('testimonials.quoteFr')} rows={2} value={newDraft.quoteFr} onChange={(e) => setNewDraft((d) => ({ ...d, quoteFr: e.target.value }))} />
              <Textarea label={t('testimonials.quoteEn')} rows={2} value={newDraft.quoteEn} onChange={(e) => setNewDraft((d) => ({ ...d, quoteEn: e.target.value }))} />
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!newDraft.authorName || !newDraft.quoteFr || !newDraft.quoteEn || !newDraft.countryCode}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('testimonials.addCta')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
