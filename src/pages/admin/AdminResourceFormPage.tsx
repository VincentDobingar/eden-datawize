import { useEffect, useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, Plus, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth, ApiFetchError } from '@/hooks/useAuth'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { resources } from '@/data/resources'

export function getAdminResourceStaticPaths(): string[] {
  return resources.map((r) => r.slug)
}

const CATEGORY_VALUES = ['article', 'tutorial', 'guide', 'template', 'study', 'webinar'] as const
const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface StringItem { value: string }

interface FormValues {
  slug: string
  category: (typeof CATEGORY_VALUES)[number]
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  contentFr: string
  contentEn: string
  publishedAt: string
  readTimeMinutes: string
  downloadUrl: string
  tags: StringItem[]
  status: (typeof STATUS_VALUES)[number]
}

const EMPTY_VALUES: FormValues = {
  slug: '', category: 'article', titleFr: '', titleEn: '', summaryFr: '', summaryEn: '',
  contentFr: '', contentEn: '', publishedAt: '', readTimeMinutes: '', downloadUrl: '', tags: [], status: 'DRAFT',
}

interface RemoteResource {
  slug: string
  category: string
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  contentFr: string
  contentEn: string
  publishedAt: string | null
  readTimeMinutes: number
  downloadUrl: string | null
  tags: string[]
  status: (typeof STATUS_VALUES)[number]
}

function remoteToForm(resource: RemoteResource): FormValues {
  return {
    slug: resource.slug,
    category: resource.category as FormValues['category'],
    titleFr: resource.titleFr,
    titleEn: resource.titleEn,
    summaryFr: resource.summaryFr,
    summaryEn: resource.summaryEn,
    contentFr: resource.contentFr,
    contentEn: resource.contentEn,
    publishedAt: resource.publishedAt ? resource.publishedAt.slice(0, 10) : '',
    readTimeMinutes: String(resource.readTimeMinutes),
    downloadUrl: resource.downloadUrl ?? '',
    tags: resource.tags.map((value) => ({ value })),
    status: resource.status,
  }
}

export default function AdminResourceFormPage() {
  const { t } = useTranslation('admin')
  const lang = useLang()
  const path = useLocalizedPath()
  const navigate = useNavigate()
  const auth = useAuth()
  const params = useParams<{ slug?: string }>()
  const isEdit = !!params.slug

  const [loading, setLoading] = useState(isEdit)
  const [loadError, setLoadError] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [missing, setMissing] = useState(false)

  const { register, handleSubmit, control, reset } = useForm<FormValues>({ defaultValues: EMPTY_VALUES })
  const tagsArray = useFieldArray({ control, name: 'tags' })

  useEffect(() => {
    if (!isEdit || auth.isLoading || !auth.user) return
    auth.apiFetch<RemoteResource>(`/resources/${params.slug}`)
      .then((resource) => reset(remoteToForm(resource)))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, params.slug, auth.isLoading, auth.user])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    const requiredOk = values.slug && values.titleFr && values.titleEn && values.summaryFr && values.summaryEn
      && values.contentFr && values.contentEn && values.readTimeMinutes
    setMissing(!requiredOk)
    if (!requiredOk) return

    const payload = {
      slug: values.slug,
      category: values.category,
      titleFr: values.titleFr,
      titleEn: values.titleEn,
      summaryFr: values.summaryFr,
      summaryEn: values.summaryEn,
      contentFr: values.contentFr,
      contentEn: values.contentEn,
      publishedAt: values.publishedAt || undefined,
      readTimeMinutes: Number(values.readTimeMinutes),
      downloadUrl: values.downloadUrl || undefined,
      tags: values.tags.map((i) => i.value).filter(Boolean),
      status: values.status,
    }

    try {
      if (isEdit) {
        await auth.apiFetch(`/resources/${params.slug}`, { method: 'PATCH', body: JSON.stringify(payload) })
        navigate(path('adminResources'))
      } else {
        const created = await auth.apiFetch<{ slug: string }>('/resources', { method: 'POST', body: JSON.stringify(payload) })
        navigate(path('adminResourceEdit', { slug: created.slug }))
      }
    } catch (err) {
      setSubmitError(err instanceof ApiFetchError && err.status === 409 ? t('resources.form.slugConflict') : t('resources.form.error'))
    }
  })

  const meta = isEdit
    ? t('resources.form.editMeta', { returnObjects: true }) as { title: string; description: string }
    : t('resources.form.newMeta', { returnObjects: true }) as { title: string; description: string }

  if (loading) return <p className="text-sm text-ink-soft">{t('guard.loading')}</p>
  if (loadError) {
    return (
      <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>{t('resources.form.loadError')}</p>
      </div>
    )
  }

  return (
    <>
      <Seo
        title={meta.title} description={meta.description} lang={lang}
        path={path(isEdit ? 'adminResourceEdit' : 'adminResourceNew', isEdit ? { slug: params.slug! } : undefined)}
        alternates={getAlternatePaths(isEdit ? 'adminResourceEdit' : 'adminResourceNew', isEdit ? { slug: params.slug! } : undefined)}
        noIndex
      />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-950">{isEdit ? t('resources.form.editTitle') : t('resources.form.newTitle')}</h1>
        <Button to={path('adminResources')} variant="ghost" size="sm">{t('resources.form.backToList')}</Button>
      </div>

      {submitError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{submitError}</p>
        </div>
      )}
      {missing && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('resources.form.required')}</p>
        </div>
      )}

      <form className="mt-6 space-y-6" noValidate onSubmit={onSubmit}>
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t('resources.form.slug')} hint={t('resources.form.slugHint')} required disabled={isEdit} {...register('slug')} />
            <Select label={t('resources.form.category')} {...register('category')}>
              {CATEGORY_VALUES.map((c) => <option key={c} value={c}>{t(`resources.categoryValues.${c}`)}</option>)}
            </Select>
            <Input type="date" label={t('resources.form.publishedAt')} {...register('publishedAt')} />
            <Input type="number" min={1} label={t('resources.form.readTimeMinutes')} required {...register('readTimeMinutes')} />
            <Input label={t('resources.form.downloadUrl')} {...register('downloadUrl')} />
            <Select label={t('resources.form.status')} {...register('status')}>
              {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
            </Select>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <Input label={t('resources.form.titleFr')} required {...register('titleFr')} />
          <div className="mt-4"><Textarea label={t('resources.form.summaryFr')} required rows={3} {...register('summaryFr')} /></div>
          <div className="mt-4"><Textarea label={t('resources.form.contentFr')} required rows={8} {...register('contentFr')} /></div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <Input label={t('resources.form.titleEn')} required {...register('titleEn')} />
          <div className="mt-4"><Textarea label={t('resources.form.summaryEn')} required rows={3} {...register('summaryEn')} /></div>
          <div className="mt-4"><Textarea label={t('resources.form.contentEn')} required rows={8} {...register('contentEn')} /></div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <span className="text-sm font-medium text-navy-950">{t('resources.form.tags')}</span>
          <div className="mt-2 flex flex-col gap-2">
            {tagsArray.fields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <Input className="flex-1" {...register(`tags.${index}.value` as const)} />
                <button type="button" onClick={() => tagsArray.remove(index)} className="shrink-0 rounded-lg p-2 text-ink-soft hover:bg-danger/10 hover:text-danger">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => tagsArray.append({ value: '' })}
              className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('resources.form.addItem')}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg">{isEdit ? t('resources.form.submit') : t('resources.form.submitNew')}</Button>
      </form>
    </>
  )
}
