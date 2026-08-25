import { useEffect, useState } from 'react'
import { useForm, useFieldArray, type Control, type UseFormRegister } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Plus, Trash2 } from 'lucide-react'
import { Seo } from '@/lib/seo'
import { useLang, useLocalizedPath } from '@/hooks/useLang'
import { getAlternatePaths } from '@/i18n/routes'
import { useAuth, ApiFetchError } from '@/hooks/useAuth'
import { Input, Select, Textarea, Checkbox } from '@/components/ui/Field'
import { Button } from '@/components/ui/Button'
import { CourseSessionsManager } from '@/components/admin/CourseSessionsManager'
import { CourseModulesManager } from '@/components/admin/CourseModulesManager'
import { courses } from '@/data/courses'

/**
 * This is a pure-SSG build with no catch-all SPA fallback (see public/.htaccess) — every
 * directly-loadable URL must be known at build time. New courses created through this form
 * after a deploy won't have a prerendered edit page until the next build/rebuild; existing
 * catalogue slugs (src/data/courses.ts) always do.
 */
export function getAdminCourseStaticPaths(): string[] {
  return courses.map((c) => c.slug)
}

const LEVEL_VALUES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS'] as const
const FORMAT_VALUES = ['IN_PERSON', 'VIRTUAL', 'ELEARNING', 'HYBRID', 'CORPORATE', 'COACHING'] as const
const STATUS_VALUES = ['OPEN_ENROLLMENT', 'COMING_SOON', 'FULL', 'WAITLIST', 'ON_DEMAND', 'ARCHIVED'] as const
const CURRENCY_VALUES = ['XAF', 'RWF', 'USD', 'EUR'] as const

interface StringItem { value: string }
interface ModuleItem { titleFr: string; titleEn: string; descriptionFr: string; descriptionEn: string }

interface FormValues {
  slug: string
  category: string
  level: (typeof LEVEL_VALUES)[number]
  durationFr: string
  durationEn: string
  formats: string[]
  languages: string[]
  priceAmount: string
  priceCurrency: string
  status: (typeof STATUS_VALUES)[number]
  featured: boolean
  certificateIncluded: boolean
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  audienceFr: string
  audienceEn: string
  prerequisitesFr: string
  prerequisitesEn: string
  objectivesFr: StringItem[]
  objectivesEn: StringItem[]
  skillsFr: StringItem[]
  skillsEn: StringItem[]
  tools: StringItem[]
  metaTitleFr: string
  metaTitleEn: string
  metaDescriptionFr: string
  metaDescriptionEn: string
  modules: ModuleItem[]
}

const EMPTY_VALUES: FormValues = {
  slug: '', category: '', level: 'BEGINNER', durationFr: '', durationEn: '',
  formats: [], languages: [], priceAmount: '', priceCurrency: '', status: 'COMING_SOON',
  featured: false, certificateIncluded: true,
  titleFr: '', titleEn: '', summaryFr: '', summaryEn: '',
  audienceFr: '', audienceEn: '', prerequisitesFr: '', prerequisitesEn: '',
  objectivesFr: [], objectivesEn: [], skillsFr: [], skillsEn: [], tools: [],
  metaTitleFr: '', metaTitleEn: '', metaDescriptionFr: '', metaDescriptionEn: '',
  modules: [],
}

interface RemoteCourse {
  id: string
  slug: string
  category: string
  level: string
  durationFr: string
  durationEn: string
  formats: string[]
  languages: string[]
  priceAmount: string | number | null
  priceCurrency: string | null
  status: string
  featured: boolean
  certificateIncluded: boolean
  titleFr: string
  titleEn: string
  summaryFr: string
  summaryEn: string
  audienceFr: string
  audienceEn: string
  prerequisitesFr: string
  prerequisitesEn: string
  objectivesFr: string[]
  objectivesEn: string[]
  skillsFr: string[]
  skillsEn: string[]
  tools: string[]
  metaTitleFr: string | null
  metaTitleEn: string | null
  metaDescriptionFr: string | null
  metaDescriptionEn: string | null
}

function toItems(values: string[]): StringItem[] {
  return values.map((value) => ({ value }))
}

function remoteToForm(course: RemoteCourse): FormValues {
  return {
    slug: course.slug,
    category: course.category,
    level: course.level as FormValues['level'],
    durationFr: course.durationFr,
    durationEn: course.durationEn,
    formats: course.formats,
    languages: course.languages,
    priceAmount: course.priceAmount != null ? String(course.priceAmount) : '',
    priceCurrency: course.priceCurrency ?? '',
    status: course.status as FormValues['status'],
    featured: course.featured,
    certificateIncluded: course.certificateIncluded,
    titleFr: course.titleFr,
    titleEn: course.titleEn,
    summaryFr: course.summaryFr,
    summaryEn: course.summaryEn,
    audienceFr: course.audienceFr,
    audienceEn: course.audienceEn,
    prerequisitesFr: course.prerequisitesFr,
    prerequisitesEn: course.prerequisitesEn,
    objectivesFr: toItems(course.objectivesFr),
    objectivesEn: toItems(course.objectivesEn),
    skillsFr: toItems(course.skillsFr),
    skillsEn: toItems(course.skillsEn),
    tools: toItems(course.tools),
    metaTitleFr: course.metaTitleFr ?? '',
    metaTitleEn: course.metaTitleEn ?? '',
    metaDescriptionFr: course.metaDescriptionFr ?? '',
    metaDescriptionEn: course.metaDescriptionEn ?? '',
    modules: [],
  }
}

function StringArrayField({
  control, register, name, label, addLabel,
}: {
  control: Control<FormValues>
  register: UseFormRegister<FormValues>
  name: 'objectivesFr' | 'objectivesEn' | 'skillsFr' | 'skillsEn' | 'tools'
  label: string
  addLabel: string
}) {
  const { fields, append, remove } = useFieldArray({ control, name })
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-navy-950">{label}</span>
      {fields.map((field, index) => (
        <div key={field.id} className="flex items-center gap-2">
          <Input className="flex-1" {...register(`${name}.${index}.value` as const)} />
          <button type="button" onClick={() => remove(index)} className="shrink-0 rounded-lg p-2 text-ink-soft hover:bg-danger/10 hover:text-danger">
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => append({ value: '' })}
        className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden /> {addLabel}
      </button>
    </div>
  )
}

export default function AdminCourseFormPage() {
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
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [missingFields, setMissingFields] = useState<string[]>([])
  const [courseId, setCourseId] = useState<string | null>(null)

  const { register, handleSubmit, control, reset } = useForm<FormValues>({ defaultValues: EMPTY_VALUES })
  const modulesArray = useFieldArray({ control, name: 'modules' })

  useEffect(() => {
    if (!isEdit || auth.isLoading || !auth.user) return
    auth.apiFetch<RemoteCourse>(`/courses/${params.slug}`)
      .then((course) => {
        reset(remoteToForm(course))
        setCourseId(course.id)
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, params.slug, auth.isLoading, auth.user])

  function validateRequired(values: FormValues): string[] {
    const missing: string[] = []
    const requiredText: (keyof FormValues)[] = [
      'slug', 'category', 'durationFr', 'durationEn', 'titleFr', 'titleEn',
      'summaryFr', 'summaryEn', 'audienceFr', 'audienceEn', 'prerequisitesFr', 'prerequisitesEn',
    ]
    for (const field of requiredText) {
      if (!String(values[field]).trim()) missing.push(field)
    }
    if (values.formats.length === 0) missing.push('formats')
    if (values.languages.length === 0) missing.push('languages')
    return missing
  }

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    setSubmitSuccess(false)
    const missing = validateRequired(values)
    setMissingFields(missing)
    if (missing.length > 0) return

    const payload: Record<string, unknown> = {
      slug: values.slug,
      category: values.category,
      level: values.level,
      durationFr: values.durationFr,
      durationEn: values.durationEn,
      formats: values.formats,
      languages: values.languages,
      status: values.status,
      featured: values.featured,
      certificateIncluded: values.certificateIncluded,
      titleFr: values.titleFr,
      titleEn: values.titleEn,
      summaryFr: values.summaryFr,
      summaryEn: values.summaryEn,
      audienceFr: values.audienceFr,
      audienceEn: values.audienceEn,
      prerequisitesFr: values.prerequisitesFr,
      prerequisitesEn: values.prerequisitesEn,
      objectivesFr: values.objectivesFr.map((i) => i.value).filter(Boolean),
      objectivesEn: values.objectivesEn.map((i) => i.value).filter(Boolean),
      skillsFr: values.skillsFr.map((i) => i.value).filter(Boolean),
      skillsEn: values.skillsEn.map((i) => i.value).filter(Boolean),
      tools: values.tools.map((i) => i.value).filter(Boolean),
      metaTitleFr: values.metaTitleFr || undefined,
      metaTitleEn: values.metaTitleEn || undefined,
      metaDescriptionFr: values.metaDescriptionFr || undefined,
      metaDescriptionEn: values.metaDescriptionEn || undefined,
      priceAmount: values.priceAmount ? Number(values.priceAmount) : undefined,
      priceCurrency: values.priceCurrency || undefined,
    }

    try {
      if (isEdit) {
        await auth.apiFetch(`/courses/${params.slug}`, { method: 'PATCH', body: JSON.stringify(payload) })
        setSubmitSuccess(true)
      } else {
        payload.modules = values.modules.map((m, index) => ({ ...m, order: index }))
        const created = await auth.apiFetch<{ slug: string }>('/courses', { method: 'POST', body: JSON.stringify(payload) })
        navigate(path('adminCourseEdit', { slug: created.slug }))
      }
    } catch (err) {
      setSubmitError(err instanceof ApiFetchError && err.status === 409 ? t('courses.form.slugConflict') : t('courses.form.error'))
    }
  })

  const meta = isEdit ? t('courses.form.editMeta', { returnObjects: true }) as { title: string; description: string }
    : t('courses.form.newMeta', { returnObjects: true }) as { title: string; description: string }

  if (loading) {
    return <p className="text-sm text-ink-soft">{t('guard.loading')}</p>
  }

  if (loadError) {
    return (
      <div className="flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>{t('courses.form.loadError')}</p>
      </div>
    )
  }

  return (
    <>
      <Seo title={meta.title} description={meta.description} lang={lang} path={path(isEdit ? 'adminCourseEdit' : 'adminCourseNew', isEdit ? { slug: params.slug! } : undefined)} alternates={getAlternatePaths(isEdit ? 'adminCourseEdit' : 'adminCourseNew', isEdit ? { slug: params.slug! } : undefined)} noIndex />

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-navy-950">{isEdit ? t('courses.form.editTitle') : t('courses.form.newTitle')}</h1>
        <Button to={path('adminCourses')} variant="ghost" size="sm">{t('courses.form.backToList')}</Button>
      </div>

      {submitError && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{submitError}</p>
        </div>
      )}
      {missingFields.length > 0 && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('courses.form.required')}</p>
        </div>
      )}
      {submitSuccess && (
        <div className="mt-6 flex items-start gap-2 rounded-lg bg-success/10 px-4 py-3 text-sm text-success">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p>{t('courses.form.success')}</p>
        </div>
      )}

      <form className="mt-6 space-y-8" noValidate onSubmit={onSubmit}>
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.identity')}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t('courses.form.slug')} hint={t('courses.form.slugHint')} required disabled={isEdit} {...register('slug')} />
            <Input label={t('courses.form.category')} required list="category-suggestions" {...register('category')} />
            <datalist id="category-suggestions">
              {['analytics', 'statistics', 'bi', 'programming', 'visualization', 'dataScience', 'ai', 'meal'].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <Select label={t('courses.form.level')} {...register('level')}>
              {LEVEL_VALUES.map((v) => <option key={v} value={v}>{t(`courses.levelValues.${v}`)}</option>)}
            </Select>
            <Select label={t('courses.form.status')} {...register('status')}>
              {STATUS_VALUES.map((v) => <option key={v} value={v}>{t(`courses.statusValues.${v}`)}</option>)}
            </Select>
          </div>
          <div className="mt-4 flex flex-wrap gap-6">
            <Checkbox label={t('courses.form.featured')} {...register('featured')} />
            <Checkbox label={t('courses.form.certificateIncluded')} {...register('certificateIncluded')} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.duration')}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t('courses.form.durationFr')} required {...register('durationFr')} />
            <Input label={t('courses.form.durationEn')} required {...register('durationEn')} />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="text-sm font-medium text-navy-950">{t('courses.form.formats')}</span>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {FORMAT_VALUES.map((f) => (
                  <label key={f} className="flex items-center gap-1.5 text-sm text-navy-950">
                    <input type="checkbox" value={f} {...register('formats')} />
                    {t(`courses.formatValues.${f}`)}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <span className="text-sm font-medium text-navy-950">{t('courses.form.languages')}</span>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {['fr', 'en'].map((l) => (
                  <label key={l} className="flex items-center gap-1.5 text-sm text-navy-950">
                    <input type="checkbox" value={l} {...register('languages')} />
                    {l.toUpperCase()}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.pricing')}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input type="number" min={0} step="0.01" label={t('courses.form.priceAmount')} {...register('priceAmount')} />
            <Select label={t('courses.form.priceCurrency')} placeholder="—" {...register('priceCurrency')}>
              {CURRENCY_VALUES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.contentFr')}</h2>
          <div className="mt-4 space-y-4">
            <Input label={t('courses.form.titleFr')} required {...register('titleFr')} />
            <Textarea label={t('courses.form.summaryFr')} required rows={3} {...register('summaryFr')} />
            <Textarea label={t('courses.form.audienceFr')} required rows={2} {...register('audienceFr')} />
            <Textarea label={t('courses.form.prerequisitesFr')} required rows={2} {...register('prerequisitesFr')} />
            <StringArrayField control={control} register={register} name="objectivesFr" label={t('courses.form.objectivesFr')} addLabel={t('courses.form.addItem')} />
            <StringArrayField control={control} register={register} name="skillsFr" label={t('courses.form.skillsFr')} addLabel={t('courses.form.addItem')} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.contentEn')}</h2>
          <div className="mt-4 space-y-4">
            <Input label={t('courses.form.titleEn')} required {...register('titleEn')} />
            <Textarea label={t('courses.form.summaryEn')} required rows={3} {...register('summaryEn')} />
            <Textarea label={t('courses.form.audienceEn')} required rows={2} {...register('audienceEn')} />
            <Textarea label={t('courses.form.prerequisitesEn')} required rows={2} {...register('prerequisitesEn')} />
            <StringArrayField control={control} register={register} name="objectivesEn" label={t('courses.form.objectivesEn')} addLabel={t('courses.form.addItem')} />
            <StringArrayField control={control} register={register} name="skillsEn" label={t('courses.form.skillsEn')} addLabel={t('courses.form.addItem')} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.tools')}</h2>
          <div className="mt-4">
            <StringArrayField control={control} register={register} name="tools" label={t('courses.form.tools')} addLabel={t('courses.form.addItem')} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.seo')}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label={t('courses.form.metaTitleFr')} {...register('metaTitleFr')} />
            <Input label={t('courses.form.metaTitleEn')} {...register('metaTitleEn')} />
            <Textarea label={t('courses.form.metaDescriptionFr')} rows={2} {...register('metaDescriptionFr')} />
            <Textarea label={t('courses.form.metaDescriptionEn')} rows={2} {...register('metaDescriptionEn')} />
          </div>
        </section>

        {!isEdit && (
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.modules')}</h2>
            <div className="mt-4 space-y-4">
              {modulesArray.fields.map((field, index) => (
                <div key={field.id} className="rounded-xl border border-line p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input label={t('courses.form.moduleTitleFr')} {...register(`modules.${index}.titleFr` as const)} />
                    <Input label={t('courses.form.moduleTitleEn')} {...register(`modules.${index}.titleEn` as const)} />
                    <Textarea label={t('courses.form.moduleDescriptionFr')} rows={2} {...register(`modules.${index}.descriptionFr` as const)} />
                    <Textarea label={t('courses.form.moduleDescriptionEn')} rows={2} {...register(`modules.${index}.descriptionEn` as const)} />
                  </div>
                  <button
                    type="button"
                    onClick={() => modulesArray.remove(index)}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-danger hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden /> {t('courses.form.removeItem')}
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => modulesArray.append({ titleFr: '', titleEn: '', descriptionFr: '', descriptionEn: '' })}
                className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-navy-950 hover:border-data-blue hover:text-data-blue"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden /> {t('courses.form.addModule')}
              </button>
            </div>
          </section>
        )}

        <Button type="submit" size="lg">{isEdit ? t('courses.form.submit') : t('courses.form.submitNew')}</Button>
      </form>

      {isEdit && (
        <>
          <div className="mt-8 rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-bold text-navy-950">{t('courses.form.sections.modules')}</h2>
            <p className="mt-1 text-xs text-ink-soft">{t('courses.form.modulesEditNotice')}</p>
            <div className="mt-4">
              <CourseModulesManager slug={params.slug!} />
            </div>
          </div>

          {courseId && (
            <div className="mt-8 rounded-2xl border border-line bg-white p-5">
              <CourseSessionsManager courseId={courseId} />
            </div>
          )}
        </>
      )}
    </>
  )
}
