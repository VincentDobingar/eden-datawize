import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, ShieldCheck, ShieldOff, Copy } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth } from '@/hooks/useAuth'
import { Input } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'

type SetupState = { secret: string; otpauthUrl: string; qrCodeDataUrl: string } | null

export default function AdminSecurityPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const auth = useAuth()

  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [setup, setSetup] = useState<SetupState>(null)
  const [code, setCode] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const [disableCode, setDisableCode] = useState('')

  const load = useCallback(() => {
    if (!auth.user) return
    setLoading(true)
    setError(false)
    auth.apiFetch<{ enabled: boolean }>('/2fa/status')
      .then((res) => setEnabled(res.enabled))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.user])

  useEffect(() => {
    load()
  }, [load])

  async function startSetup() {
    setActionError(null)
    try {
      const result = await auth.apiFetch<SetupState>('/2fa/setup', { method: 'POST' })
      setSetup(result)
      setCode('')
    } catch {
      setActionError(t('security.setupError'))
    }
  }

  async function confirmEnable() {
    setSubmitting(true)
    setActionError(null)
    try {
      const result = await auth.apiFetch<{ backupCodes: string[] }>('/2fa/enable', { method: 'POST', body: JSON.stringify({ code }) })
      setBackupCodes(result.backupCodes)
      setSetup(null)
      setEnabled(true)
      await auth.refreshProfile()
    } catch {
      setActionError(t('security.codeError'))
    } finally {
      setSubmitting(false)
    }
  }

  async function confirmDisable() {
    setSubmitting(true)
    setActionError(null)
    try {
      await auth.apiFetch('/2fa/disable', { method: 'POST', body: JSON.stringify({ code: disableCode }) })
      setEnabled(false)
      setDisableCode('')
      await auth.refreshProfile()
    } catch {
      setActionError(t('security.codeError'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Seo title={t('security.meta.title')} description={t('security.meta.description')} lang={lang} path={path('adminSecurity')} alternates={getAlternatePaths('adminSecurity')} noIndex />

      <h1 className="text-2xl font-bold text-navy-950">{t('security.title')}</h1>
      <p className="mt-2 max-w-xl text-sm text-ink-soft">{t('security.description')}</p>

      {(error || actionError) && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{actionError ?? t('security.loadError')}</p>
        </div>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">{t('guard.loading')}</p>
      ) : backupCodes ? (
        <div className="mt-6 max-w-md rounded-2xl border border-warning/30 bg-warning/5 p-6">
          <p className="font-semibold text-navy-950">{t('security.backupCodesTitle')}</p>
          <p className="mt-1 text-sm text-ink-soft">{t('security.backupCodesWarning')}</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 font-mono text-sm text-navy-950">
            {backupCodes.map((c) => <li key={c} className="rounded-lg bg-white px-3 py-2 text-center">{c}</li>)}
          </ul>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            icon={<Copy className="h-3.5 w-3.5" aria-hidden />}
            onClick={() => navigator.clipboard.writeText(backupCodes.join('\n')).catch(() => {})}
          >
            {t('security.copyBackupCodes')}
          </Button>
          <Button className="mt-4 w-full" onClick={() => setBackupCodes(null)}>{t('security.doneCta')}</Button>
        </div>
      ) : enabled ? (
        <div className="mt-6 max-w-md rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center gap-2 text-success">
            <ShieldCheck className="h-5 w-5" aria-hidden />
            <p className="font-semibold">{t('security.enabledStatus')}</p>
          </div>
          <p className="mt-4 text-sm font-medium text-navy-950">{t('security.disablePrompt')}</p>
          <div className="mt-3 flex items-end gap-3">
            <Input label={t('security.codeLabel')} value={disableCode} onChange={(e) => setDisableCode(e.target.value)} />
            <Button variant="secondary" disabled={submitting || !disableCode} onClick={confirmDisable}>
              {t('security.disableCta')}
            </Button>
          </div>
        </div>
      ) : setup ? (
        <div className="mt-6 max-w-md rounded-2xl border border-line bg-white p-6">
          <p className="text-sm text-ink-soft">{t('security.qrInstructions')}</p>
          <img src={setup.qrCodeDataUrl} alt="" className="mx-auto mt-4 h-48 w-48" />
          <p className="mt-4 text-xs text-ink-soft">{t('security.manualEntryLabel')}</p>
          <p className="mt-1 break-all rounded-lg bg-surface px-3 py-2 font-mono text-xs text-navy-950">{setup.secret}</p>
          <div className="mt-4 flex items-end gap-3">
            <Input label={t('security.codeLabel')} value={code} onChange={(e) => setCode(e.target.value)} />
            <Button disabled={submitting || !code} onClick={confirmEnable}>{t('security.confirmCta')}</Button>
          </div>
        </div>
      ) : (
        <div className="mt-6 max-w-md rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center gap-2 text-ink-soft">
            <ShieldOff className="h-5 w-5" aria-hidden />
            <p className="font-semibold text-navy-950">{t('security.disabledStatus')}</p>
          </div>
          <Button className="mt-4" onClick={startSetup}>{t('security.enableCta')}</Button>
        </div>
      )}
    </>
  )
}
