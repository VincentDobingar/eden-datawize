import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, Save, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Input, Select } from '@/components/ui/Field'

const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface PartnerRow {
  id: string
  name: string
  logoUrl: string
  status: (typeof STATUS_VALUES)[number]
}

type PartnerDraft = Omit<PartnerRow, 'id'>

const EMPTY_DRAFT: PartnerDraft = { name: '', logoUrl: '', status: 'DRAFT' }

export default function AdminPartnersPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [rows, setRows] = useState<PartnerRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState(false)
  const [newDraft, setNewDraft] = useState(EMPTY_DRAFT)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<PartnerRow[]>('/partners')
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user])

  useEffect(() => {
    load()
  }, [load])

  function updateRow<K extends keyof PartnerRow>(id: string, field: K, value: PartnerRow[K]) {
    setRows((current) => current.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  async function handleSave(id: string) {
    const row = rows.find((r) => r.id === id)
    if (!row) return
    setActionError(false)
    try {
      const updated = await auth.apiFetch<PartnerRow>(`/partners/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name: row.name, logoUrl: row.logoUrl, status: row.status }),
      })
      setRows((current) => current.map((r) => (r.id === id ? updated : r)))
    } catch {
      setActionError(true)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t('partners.deleteConfirm'))) return
    setActionError(false)
    try {
      await auth.apiFetch(`/partners/${id}`, { method: 'DELETE' })
      setRows((current) => current.filter((r) => r.id !== id))
    } catch {
      setActionError(true)
    }
  }

  async function handleAdd() {
    setActionError(false)
    try {
      const created = await auth.apiFetch<PartnerRow>('/partners', { method: 'POST', body: JSON.stringify(newDraft) })
      setRows((current) => [...current, created])
      setNewDraft(EMPTY_DRAFT)
    } catch {
      setActionError(true)
    }
  }

  return (
    <>
      <Seo title={t('partners.meta.title')} description={t('partners.meta.description')} lang={lang} path={path('adminPartners')} alternates={getAlternatePaths('adminPartners')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('partners.title')}</h1>

      {actionError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('partners.updateError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : error ? (
        <p className="mt-6 text-sm text-danger">{t('partners.error')}</p>
      ) : (
        <div className="mt-6 space-y-4">
          {rows.length === 0 && <p className="text-sm text-ink-soft">{t('partners.empty')}</p>}
          {rows.map((row) => (
            <div key={row.id} className="rounded-xl border border-line bg-white p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input label={t('partners.name')} value={row.name} onChange={(e) => updateRow(row.id, 'name', e.target.value)} />
                <Input label={t('partners.logoUrl')} value={row.logoUrl} onChange={(e) => updateRow(row.id, 'logoUrl', e.target.value)} />
                <Select label={t('partners.status')} value={row.status} onChange={(e) => updateRow(row.id, 'status', e.target.value as PartnerRow['status'])}>
                  {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
                </Select>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <button type="button" onClick={() => handleSave(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-data-blue hover:underline">
                  <Save className="h-3.5 w-3.5" aria-hidden /> {t('partners.submit')}
                </button>
                <button type="button" onClick={() => handleDelete(row.id)} className="inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('partners.removeItem')}
                </button>
              </div>
            </div>
          ))}

          <div className="rounded-xl border border-dashed border-line p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input label={t('partners.name')} value={newDraft.name} onChange={(e) => setNewDraft((d) => ({ ...d, name: e.target.value }))} />
              <Input label={t('partners.logoUrl')} value={newDraft.logoUrl} onChange={(e) => setNewDraft((d) => ({ ...d, logoUrl: e.target.value }))} />
              <Select label={t('partners.status')} value={newDraft.status} onChange={(e) => setNewDraft((d) => ({ ...d, status: e.target.value as PartnerRow['status'] }))}>
                {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
              </Select>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!newDraft.name || !newDraft.logoUrl}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('partners.addCta')}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
