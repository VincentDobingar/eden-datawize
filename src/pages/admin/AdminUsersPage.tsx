import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Plus, ShieldAlert } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Container } from '@/components/ui/Container'
import { Input, Select } from '@/components/ui/Field'

const ROLE_VALUES = [
  'SUPER_ADMIN', 'ADMIN', 'COURSE_MANAGER', 'ENROLLMENT_MANAGER',
  'FINANCE_MANAGER', 'TRAINER', 'CONTENT_EDITOR', 'SUPPORT', 'LEARNER',
] as const

interface UserRow {
  id: string
  email: string
  firstName: string
  lastName: string
  role: (typeof ROLE_VALUES)[number]
  countryCode: string | null
  preferredLanguage: string
  isActive: boolean
  createdAt: string
}

const EMPTY_NEW_USER = { firstName: '', lastName: '', email: '', password: '', role: 'LEARNER' as (typeof ROLE_VALUES)[number] }

export default function AdminUsersPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const canManageUsers = auth.user ? ['SUPER_ADMIN', 'ADMIN'].includes(auth.user.role) : false
  const isSuperAdmin = auth.user?.role === 'SUPER_ADMIN'

  const [rows, setRows] = useState<UserRow[]>([])
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER)
  const [creating, setCreating] = useState(false)

  const load = useCallback(() => {
    if (auth.isLoading || !auth.user || !canManageUsers) return
    setLoading(true)
    setError(false)
    const params = roleFilter ? `?role=${roleFilter}` : ''
    auth.apiFetch<UserRow[]>(`/users${params}`)
      .then(setRows)
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isLoading, auth.user, canManageUsers, roleFilter])

  useEffect(() => {
    load()
  }, [load])

  async function updateRole(id: string, role: string) {
    const previous = rows
    setRows((current) => current.map((r) => (r.id === id ? { ...r, role: role as UserRow['role'] } : r)))
    setActionError(null)
    try {
      await auth.apiFetch(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) })
    } catch {
      setRows(previous)
      setActionError(t('users.updateError'))
    }
  }

  async function updateStatus(id: string, isActive: boolean) {
    const previous = rows
    setRows((current) => current.map((r) => (r.id === id ? { ...r, isActive } : r)))
    setActionError(null)
    try {
      await auth.apiFetch(`/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) })
    } catch {
      setRows(previous)
      setActionError(t('users.updateError'))
    }
  }

  async function handleCreate() {
    setCreating(true)
    setActionError(null)
    try {
      const created = await auth.apiFetch<UserRow>('/users', { method: 'POST', body: JSON.stringify(newUser) })
      setRows((current) => [created, ...current])
      setNewUser(EMPTY_NEW_USER)
    } catch {
      setActionError(t('users.createError'))
    } finally {
      setCreating(false)
    }
  }

  if (!auth.isLoading && auth.user && !canManageUsers) {
    return (
      <Container className="max-w-md py-24 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-danger" aria-hidden />
        <h1 className="mt-4 text-xl font-bold text-navy-950">{t('guard.forbiddenTitle')}</h1>
        <p className="mt-2 text-sm text-ink-soft">{t('guard.forbiddenBody')}</p>
      </Container>
    )
  }

  return (
    <>
      <Seo title={t('users.meta.title')} description={t('users.meta.description')} lang={lang} path={path('adminUsers')} alternates={getAlternatePaths('adminUsers')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('users.title')}</h1>

      <div className="mt-6 max-w-xs">
        <Select label={t('users.filters.role')} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">{t('users.filters.all')}</option>
          {ROLE_VALUES.map((r) => <option key={r} value={r}>{t(`users.roleValues.${r}`)}</option>)}
        </Select>
      </div>

      {(error || actionError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{error ? t('users.error') : actionError}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : rows.length === 0 && !error ? (
        <p className="mt-6 text-sm text-ink-soft">{t('users.empty')}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs font-bold uppercase tracking-wide text-ink-soft">
                <th className="px-4 py-3">{t('users.table.name')}</th>
                <th className="px-4 py-3">{t('users.table.country')}</th>
                <th className="px-4 py-3">{t('users.table.role')}</th>
                <th className="px-4 py-3">{t('users.table.status')}</th>
                <th className="px-4 py-3">{t('users.table.date')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isSelf = row.id === auth.user?.id
                return (
                  <tr key={row.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium text-navy-950">{row.firstName} {row.lastName}</p>
                      <p className="text-xs text-ink-soft">{row.email}</p>
                    </td>
                    <td className="px-4 py-3 uppercase text-ink-soft">{row.countryCode ?? '—'}</td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs disabled:bg-surface disabled:text-ink-soft"
                        value={row.role}
                        disabled={!isSuperAdmin || isSelf}
                        onChange={(e) => updateRole(row.id, e.target.value)}
                      >
                        {ROLE_VALUES.map((r) => <option key={r} value={r}>{t(`users.roleValues.${r}`)}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-lg border border-line bg-white px-2 py-1.5 text-xs disabled:bg-surface disabled:text-ink-soft"
                        value={row.isActive ? 'active' : 'inactive'}
                        disabled={isSelf}
                        onChange={(e) => updateStatus(row.id, e.target.value === 'active')}
                      >
                        <option value="active">{t('users.statusValues.active')}</option>
                        <option value="inactive">{t('users.statusValues.inactive')}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-ink-soft">{new Date(row.createdAt).toLocaleDateString(lang)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-dashed border-line p-4">
        <p className="text-sm font-semibold text-navy-950">{t('users.createTitle')}</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input label={t('users.form.firstName')} value={newUser.firstName} onChange={(e) => setNewUser((u) => ({ ...u, firstName: e.target.value }))} />
          <Input label={t('users.form.lastName')} value={newUser.lastName} onChange={(e) => setNewUser((u) => ({ ...u, lastName: e.target.value }))} />
          <Input type="email" label={t('users.form.email')} value={newUser.email} onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))} />
          <Input type="password" label={t('users.form.password')} value={newUser.password} onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))} />
          <Select label={t('users.form.role')} value={newUser.role} onChange={(e) => setNewUser((u) => ({ ...u, role: e.target.value as UserRow['role'] }))}>
            {ROLE_VALUES.map((r) => <option key={r} value={r}>{t(`users.roleValues.${r}`)}</option>)}
          </Select>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          disabled={creating || !newUser.firstName || !newUser.lastName || !newUser.email || newUser.password.length < 10}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> {t('users.createCta')}
        </button>
      </div>
    </>
  )
}
