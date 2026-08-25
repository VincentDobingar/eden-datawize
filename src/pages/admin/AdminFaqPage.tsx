import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Input, Select, Textarea } from '@/components/ui/Field'

const CATEGORY_VALUES = ['general', 'enrollment', 'payment', 'courses', 'certificates', 'corporate'] as const
const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface FaqRow {
  id: string
  category: (typeof CATEGORY_VALUES)[number]
  questionFr: string
  questionEn: string
  answerFr: string
  answerEn: string
  order: number
  status: (typeof STATUS_VALUES)[number]
}

type FaqDraft = Omit<FaqRow, 'id'>

const EMPTY_DRAFT: FaqDraft = { category: 'general', questionFr: '', questionEn: '', answerFr: '', answerEn: '', order: 0, status: 'PUBLISHED' }

export default function AdminFaqPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<FaqRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState(EMPTY_DRAFT)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<FaqRow[]>('/faq')
      .then((items) => setRows([...items].sort((a, b) => a.order - b.order)))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  function updateRow<K extends keyof FaqRow>(id: string, field: K, value: FaqRow[K]) {
    setRows((current) => current.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  async function handleSave(id: string) {
    const row = rows.find((r) => r.id === id)
    if (!row) return
    setActionError(false)
    try {
      const { id: _id, ...data } = row
      const updated = await auth.apiFetch<FaqRow>(`/faq/${id}`, { method: 'PATCH', body: JSON.stringify(data) })
      setRows((current) => current.map((r) => (r.id === id ? updated : r)).sort((a, b) => a.order - b.order))
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t('faq.deleteConfirm'))) return
    setActionError(false)
    try {
      await auth.apiFetch(`/faq/${id}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.id !== id))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<FaqRow>('/faq', { method: 'POST', body: JSON.stringify(newDraft) })
      setRows((current) => [...current, created].sort((a, b) => a.order - b.order))
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  return (
    <>
      <Seo title={t('faq.meta.title')} description={t('faq.meta.description')} lang={lang} path={path('adminFaq')} alternates={getAlternatePaths('adminFaq')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('faq.title')}</h1>

      {actionError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('faq.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : error ? (
        <p className="mt-6 text-sm text-danger">{t('faq.error')}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.length === 0 && <p className="text-sm text-ink-soft">{t('faq.empty')}</p>}
          {rows.map((row) => (
            <div key={row.id} className="rounded-xl border border-line bg-white p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Select label={t('faq.category')} value={row.category} onChange={(e) => updateRow(row.id, 'category', e.target.value as FaqRow['category'])}>
                  {CATEGORY_VALUES.map((c) => <option key={c} value={c}>{t(`faq.categoryValues.${c}`)}</option>)}
                </Select>
                <Input type="number" label={t('faq.order')} value={row.order} onChange={(e) => updateRow(row.id, 'order', Number(e.target.value))} />
                <Select label={t('faq.status')} value={row.status} onChange={(e) => updateRow(row.id, 'status', e.target.value as FaqRow['status'])}>
                  {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
                </Select>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input label={t('faq.questionFr')} value={row.questionFr} onChange={(e) => updateRow(row.id, 'questionFr', e.target.value)} />
                <Input label={t('faq.questionEn')} value={row.questionEn} onChange={(e) => updateRow(row.id, 'questionEn', e.target.value)} />
                <Textarea label={t('faq.answerFr')} rows={2} value={row.answerFr} onChange={(e) => updateRow(row.id, 'answerFr', e.target.value)} />
                <Textarea label={t('faq.answerEn')} rows={2} value={row.answerEn} onChange={(e) => updateRow(row.id, 'answerEn', e.target.value)} />
              </div>
              <div className="mt-3 flex items-center gap-4">
                <button type="button" onClick={() => handleSave(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
                  <Save className="h-3.5 w-3.5" aria-hidden /> {t('faq.submit')}
                </button>
                <button type="button" onClick={() => handleDelete(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('faq.removeItem')}
                </button>
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-dashed border-line p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Select label={t('faq.category')} value={newDraft.category} onChange={(e) => setNewDraft((d) => ({ ...d, category: e.target.value as FaqRow['category'] }))}>
                {CATEGORY_VALUES.map((c) => <option key={c} value={c}>{t(`faq.categoryValues.${c}`)}</option>)}
              </Select>
              <Input type="number" label={t('faq.order')} value={newDraft.order} onChange={(e) => setNewDraft((d) => ({ ...d, order: Number(e.target.value) }))} />
              <Select label={t('faq.status')} value={newDraft.status} onChange={(e) => setNewDraft((d) => ({ ...d, status: e.target.value as FaqRow['status'] }))}>
                {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
              </Select>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input label={t('faq.questionFr')} value={newDraft.questionFr} onChange={(e) => setNewDraft((d) => ({ ...d, questionFr: e.target.value }))} />
              <Input label={t('faq.questionEn')} value={newDraft.questionEn} onChange={(e) => setNewDraft((d) => ({ ...d, questionEn: e.target.value }))} />
              <Textarea label={t('faq.answerFr')} rows={2} value={newDraft.answerFr} onChange={(e) => setNewDraft((d) => ({ ...d, answerFr: e.target.value }))} />
              <Textarea label={t('faq.answerEn')} rows={2} value={newDraft.answerEn} onChange={(e) => setNewDraft((d) => ({ ...d, answerEn: e.target.value }))} />
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!newDraft.questionFr || !newDraft.questionEn || !newDraft.answerFr || !newDraft.answerEn}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('faq.addCta')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
