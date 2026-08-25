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
import { blogPosts } from '@/data/blogPosts'

export function getAdminBlogStaticPaths(): string[] {
  return blogPosts.map((p) => p.slug)
}

const STATUS_VALUES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const

interface StringItem { value: string }

interface FormValues {
  slug: string
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  contentFr: string
  contentEn: string
  author: string
  publishedAt: string
  readTimeMinutes: string
  tags: StringItem[]
  status: (typeof STATUS_VALUES)[number]
}

const EMPTY_VALUES: FormValues = {
  slug: '', titleFr: '', titleEn: '', summaryFr: '', summaryEn: '', contentFr: '', contentEn: '',
  author: '', publishedAt: '', readTimeMinutes: '', tags: [], status: 'DRAFT',
}

interface RemotePost {
  slug: string
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  contentFr: string
  contentEn: string
  author: string
  publishedAt: string | null
  readTimeMinutes: number
  tags: string[]
  status: (typeof STATUS_VALUES)[number]
}

function remoteToForm(post: RemotePost): FormValues {
  return {
    slug: post.slug,
    titleFr: post.titleFr,
    titleEn: post.titleEn,
    summaryFr: post.summaryFr,
    summaryEn: post.summaryEn,
    contentFr: post.contentFr,
    contentEn: post.contentEn,
    author: post.author,
    publishedAt: post.publishedAt ? post.publishedAt.slice(0, 10) : '',
    readTimeMinutes: String(post.readTimeMinutes),
    tags: post.tags.map((value) => ({ value })),
    status: post.status,
  }
}

export default function AdminBlogFormPage() {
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
    auth.apiFetch<RemotePost>(`/blog/${params.slug}`)
      .then((post) => reset(remoteToForm(post)))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, params.slug, auth.isLoading, auth.user])

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    const requiredOk = values.slug && values.titleFr && values.titleEn && values.summaryFr && values.summaryEn
      && values.contentFr && values.contentEn && values.author && values.readTimeMinutes
    setMissing(!requiredOk)
    if (!requiredOk) return

    const payload = {
      slug: values.slug,
      titleFr: values.titleFr,
      titleEn: values.titleEn,
      summaryFr: values.summaryFr,
      summaryEn: values.summaryEn,
      contentFr: values.contentFr,
      contentEn: values.contentEn,
      author: values.author,
      publishedAt: values.publishedAt || undefined,
      readTimeMinutes: Number(values.readTimeMinutes),
      tags: values.tags.map((i) => i.value).filter(Boolean),
      status: values.status,
    }

    try {
      if (isEdit) {
        await auth.apiFetch(`/blog/${params.slug}`, { method: 'PATCH', body: JSON.stringify(payload) })
        navigate(path('adminBlog'))
      } else {
        const created = await auth.apiFetch<{ slug: string }>('/blog', { method: 'POST', body: JSON.stringify(payload) })
        navigate(path('adminBlogEdit', { slug: created.slug }))
      }
    } catch (err) {
      setSubmitError(err instanceof ApiFetchError && err.status === 409 ? t('blog.form.slugConflict') : t('blog.form.error'))
    }
  })

  const meta = isEdit
    ? t('blog.form.editMeta', { returnObjects: true }) as { title: string; description: string }
    : t('blog.form.newMeta', { returnObjects: true }) as { title: string; description: string }

  if (loading) return <p className="text-sm text-ink-soft">{t('guard.loading')}</p>
  if (loadError) {
    return (
      <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>{t('blog.form.loadError')}</p>
      </div>
    )
  }

  return (
    <>
      <Seo
        title={meta.title} description={meta.description} lang={lang}
        path={path(isEdit ? 'adminBlogEdit' : 'adminBlogNew', isEdit ? { slug: params.slug! } : undefined)}
        alternates={getAlternatePaths(isEdit ? 'adminBlogEdit' : 'adminBlogNew', isEdit ? { slug: params.slug! } : undefined)}
        noIndex
      />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-950">{isEdit ? t('blog.form.editTitle') : t('blog.form.newTitle')}</h1>
        <Button to={path('adminBlog')} variant="ghost" size="sm">{t('blog.form.backToList')}</Button>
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
          <p>{t('blog.form.required')}</p>
        </div>
      )}

      <form className="mt-6 space-y-6" noValidate onSubmit={onSubmit}>
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t('blog.form.slug')} hint={t('blog.form.slugHint')} required disabled={isEdit} {...register('slug')} />
            <Input label={t('blog.form.author')} required {...register('author')} />
            <Input type="date" label={t('blog.form.publishedAt')} {...register('publishedAt')} />
            <Input type="number" min={1} label={t('blog.form.readTimeMinutes')} required {...register('readTimeMinutes')} />
            <Select label={t('blog.form.status')} {...register('status')}>
              {STATUS_VALUES.map((s) => <option key={s} value={s}>{t(`contentStatusValues.${s}`)}</option>)}
            </Select>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <Input label={t('blog.form.titleFr')} required {...register('titleFr')} />
          <div className="mt-4"><Textarea label={t('blog.form.summaryFr')} required rows={3} {...register('summaryFr')} /></div>
          <div className="mt-4"><Textarea label={t('blog.form.contentFr')} required rows={8} {...register('contentFr')} /></div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <Input label={t('blog.form.titleEn')} required {...register('titleEn')} />
          <div className="mt-4"><Textarea label={t('blog.form.summaryEn')} required rows={3} {...register('summaryEn')} /></div>
          <div className="mt-4"><Textarea label={t('blog.form.contentEn')} required rows={8} {...register('contentEn')} /></div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5">
          <span className="text-sm font-medium text-navy-950">{t('blog.form.tags')}</span>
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
              <Plus className="h-3.5 w-3.5" aria-hidden /> {t('blog.form.addItem')}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg">{isEdit ? t('blog.form.submit') : t('blog.form.submitNew')}</Button>
      </form>
    </>
  )
}
