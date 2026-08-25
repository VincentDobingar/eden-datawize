import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { Input, Textarea } from '@/components/ui/Field'

interface ModuleRow {
  id: string
  order: number
  titleFr: string
  titleEn: string
  descriptionFr: string
  descriptionEn: string
}

const EMPTY_DRAFT = { titleFr: '', titleEn: '', descriptionFr: '', descriptionEn: '' }

export function CourseModulesManager({ slug }: { slug: string }) {
  const { t } = useTranslation('admin')
  const auth = useAuth()
  const [modules, setModules] = useState<ModuleRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState(EMPTY_DRAFT)

  const load = useCallback(() => {
    setLoading(true)
    setError(false)
    auth.apiFetch<{ modules: ModuleRow[] }>(`/courses/${slug}`)
      .then((course) => setModules(course.modules))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  useEffect(() => {
    load()
  }, [load])

  function updateDraft(id: string, field: keyof ModuleRow, value: string) {
    setModules((current) => current.map((m) => (m.id === id ? { ...m, [field]: value } : m)))
  }

  async function handleSave(id: string) {
    const row = modules.find((m) => m.id === id)
    if (!row) return
    setActionError(false)
    try {
      const updated = await auth.apiFetch<ModuleRow>(`/courses/${slug}/modules/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ titleFr: row.titleFr, titleEn: row.titleEn, descriptionFr: row.descriptionFr, descriptionEn: row.descriptionEn }),
      })
      setModules((current) => current.map((m) => (m.id === id ? updated : m)))
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(id: string) {
    setActionError(false)
    try {
      await auth.apiFetch(`/courses/${slug}/modules/${id}`, { method: 'DELETE' })
      setModules((current) => current.filter((m) => m.id !== id))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<ModuleRow>(`/courses/${slug}/modules`, {
        method: 'POST',
        body: JSON.stringify({ ...newDraft, order: modules.length }),
      })
      setModules((current) => [...current, created])
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  if (loading) return <p className="text-sm text-ink-soft">{t('guard.loading')}</p>
  if (error) return <p className="text-sm text-danger">{t('courses.form.loadError')}</p>

  return (
    <div className="space-y-4">
      {actionError && (
        <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('courses.form.error')}</p>
        </div>
      )}

      {modules.map((m) => (
        <div key={m.id} className="rounded-xl border border-line p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label={t('courses.form.moduleTitleFr')} value={m.titleFr} onChange={(e) => updateDraft(m.id, 'titleFr', e.target.value)} />
            <Input label={t('courses.form.moduleTitleEn')} value={m.titleEn} onChange={(e) => updateDraft(m.id, 'titleEn', e.target.value)} />
            <Textarea label={t('courses.form.moduleDescriptionFr')} rows={2} value={m.descriptionFr} onChange={(e) => updateDraft(m.id, 'descriptionFr', e.target.value)} />
            <Textarea label={t('courses.form.moduleDescriptionEn')} rows={2} value={m.descriptionEn} onChange={(e) => updateDraft(m.id, 'descriptionEn', e.target.value)} />
          </div>
          <div className="mt-3 flex items-center gap-4">
            <button type="button" onClick={() => handleSave(m.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
              <Save className="h-3.5 w-3.5" aria-hidden /> {t('courses.form.submit')}
            </button>
            <button type="button" onClick={() => handleDelete(m.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('courses.form.removeItem')}
            </button>
          </div>
        </div>
      ))}

      <div className="rounded-xl border border-dashed border-line p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={t('courses.form.moduleTitleFr')} value={newDraft.titleFr} onChange={(e) => setNewDraft((d) => ({ ...d, titleFr: e.target.value }))} />
          <Input label={t('courses.form.moduleTitleEn')} value={newDraft.titleEn} onChange={(e) => setNewDraft((d) => ({ ...d, titleEn: e.target.value }))} />
          <Textarea label={t('courses.form.moduleDescriptionFr')} rows={2} value={newDraft.descriptionFr} onChange={(e) => setNewDraft((d) => ({ ...d, descriptionFr: e.target.value }))} />
          <Textarea label={t('courses.form.moduleDescriptionEn')} rows={2} value={newDraft.descriptionEn} onChange={(e) => setNewDraft((d) => ({ ...d, descriptionEn: e.target.value }))} />
        </div>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newDraft.titleFr || !newDraft.titleEn}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> {t('courses.form.addModule')}
        </button>
      </div>
    </div>
  )
}
