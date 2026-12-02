import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { ArrowLeft, Save } from 'lucide-react'
import { useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { coursesApi } from '../../api/courses'
import { AdminPageTitle } from '../../components/layout/AdminLayout'
import { CourseCard } from '../../components/course/CourseCard'
import { Button } from '../../components/ui/Button'
import { Alert, ErrorState, Spinner } from '../../components/ui/Feedback'
import { TextAreaField, TextField } from '../../components/ui/FormControls'
import { useAsync } from '../../hooks/useAsync'
import { titleCase } from '../../lib/format'
import { COURSE_LEVELS, courseSchema, type CourseValues } from '../../lib/validation'
import type { Course } from '../../types'

const EMPTY: CourseValues = { title: '', category: '', description: '', duration: '', trainer: '', fee: 0, level: 'BEGINNER' }

/** Add a course (/admin/courses/new) or edit one (/admin/courses/:id/edit). */
export function CourseFormPage() {
  const { id } = useParams()
  const isEdit = id !== undefined
  const existing = useAsync<Course | null>(() => (isEdit ? coursesApi.getById(id) : Promise.resolve(null)), [id])

  if (isEdit && existing.error) {
    return <ErrorState message={existing.error} onRetry={existing.reload} />
  }
  if (isEdit && !existing.data) {
    return <Spinner label="Loading course…" />
  }
  return <CourseForm course={existing.data ?? null} />
}

function CourseForm({ course }: { course: Course | null }) {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState<string | null>(null)
  const categories = useAsync(() => coursesApi.categories(), [])

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<CourseValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: course
      ? { title: course.title, category: course.category, description: course.description, duration: course.duration, trainer: course.trainer, fee: course.fee, level: course.level }
      : EMPTY,
  })

  const values = watch()
  const descriptionLength = values.description?.length ?? 0

  const onSubmit: SubmitHandler<CourseValues> = async (data) => {
    setServerError(null)
    try {
      const saved = course ? await coursesApi.update(course.id, data) : await coursesApi.create(data)
      toast.success(course ? 'Course updated' : 'Course created', { description: saved.title })
      navigate('/admin/courses')
    } catch (error) {
      const fieldErrors = getFieldErrors(error)
      Object.entries(fieldErrors).forEach(([field, message]) => setError(field as keyof CourseValues, { message }))
      if (Object.keys(fieldErrors).length === 0) setServerError(getErrorMessage(error, 'Could not save the course.'))
    }
  }

  // Live preview of how the course will look in the catalogue.
  const preview: Course = {
    id: course?.id ?? 0,
    title: values.title || 'Course title',
    category: values.category || 'Category',
    description: values.description || 'The course description will appear here.',
    duration: values.duration || 'Duration',
    trainer: values.trainer || 'Trainer',
    fee: Number.isFinite(values.fee) ? values.fee : 0,
    level: values.level ?? 'BEGINNER',
    createdAt: '',
    updatedAt: '',
  }

  return (
    <>
      <Link to="/admin/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
        <ArrowLeft className="size-4" /> Back to courses
      </Link>
      <AdminPageTitle
        title={course ? 'Edit course' : 'Add a new course'}
        description={course ? `Changes are visible to students as soon as you save.` : 'Fill in the details. Students can enroll as soon as you save.'}
      />

      <div className="grid gap-8 xl:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6 rounded-2xl border border-ink-200/80 bg-white p-6 shadow-soft sm:p-8">
          {serverError && <Alert>{serverError}</Alert>}

          <TextField label="Title" required placeholder="e.g. Spring Boot Microservices" error={errors.title?.message} {...register('title')} />

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <TextField
                label="Category"
                required
                list="category-options"
                placeholder="e.g. Programming"
                error={errors.category?.message}
                hint="Pick an existing one or type a new category"
                {...register('category')}
              />
              <datalist id="category-options">
                {(categories.data ?? []).map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <TextField label="Trainer" required placeholder="e.g. Rahul Mehta" error={errors.trainer?.message} {...register('trainer')} />
          </div>

          <TextAreaField
            label="Description"
            required
            rows={6}
            placeholder="What will students learn? Who is it for?"
            error={errors.description?.message}
            aside={
              <span className={clsx('text-xs tabular-nums', descriptionLength > 2000 ? 'text-rose-600' : 'text-ink-400')}>
                {descriptionLength}/2000
              </span>
            }
            {...register('description')}
          />

          <div className="grid gap-6 sm:grid-cols-2">
            <TextField label="Duration" required placeholder="e.g. 8 weeks" error={errors.duration?.message} {...register('duration')} />
            <TextField
              label="Fee (₹)"
              required
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              hint="Use 0 for a free course"
              error={errors.fee?.message}
              {...register('fee', { valueAsNumber: true })}
            />
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-ink-700">
              Level <span className="text-rose-500">*</span>
            </legend>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-ink-100 p-1">
              {COURSE_LEVELS.map((level) => (
                <label
                  key={level}
                  className={clsx(
                    'cursor-pointer rounded-lg py-2 text-center text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500',
                    values.level === level ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800',
                  )}
                >
                  <input
                    type="radio"
                    name="level"
                    value={level}
                    className="sr-only"
                    checked={values.level === level}
                    onChange={() => setValue('level', level, { shouldDirty: true, shouldValidate: true })}
                  />
                  {titleCase(level)}
                </label>
              ))}
            </div>
            {errors.level && <p className="mt-1.5 text-[13px] text-rose-600">{errors.level.message}</p>}
          </fieldset>

          <div className="flex flex-wrap justify-end gap-3 border-t border-ink-100 pt-6">
            <Button variant="outline" onClick={() => navigate('/admin/courses')} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting} disabled={course !== null && !isDirty} icon={<Save className="size-4" />}>
              {course ? 'Save changes' : 'Create course'}
            </Button>
          </div>
        </form>

        <aside className="hidden xl:block">
          <div className="sticky top-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-ink-400">Live preview</p>
            <div className="pointer-events-none">
              <CourseCard course={preview} />
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
