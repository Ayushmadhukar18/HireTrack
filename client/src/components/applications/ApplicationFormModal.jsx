import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Link2, MapPin } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useUI } from '../../context/UIContext';
import { useCreateApplication, useUpdateApplication } from '../../hooks/useApplications';
import { EMPLOYMENT_TYPES, PRIORITIES, SOURCES, STATUSES, WORK_TYPES } from '../../lib/constants';
import { Button } from '../ui/Button';
import { Field, Input, Select, Textarea } from '../ui/Field';
import { Modal } from '../ui/Overlay';
import { applicationFormSchema, emptyForm, toFormValues, toPayload } from './applicationSchema';

function Section({ title, children }) {
  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">{title}</legend>
      {children}
    </fieldset>
  );
}

export function ApplicationFormModal() {
  const { form, closeForm } = useUI();
  const isEdit = form?.mode === 'edit';
  const createMutation = useCreateApplication();
  const updateMutation = useUpdateApplication();
  const mutation = isEdit ? updateMutation : createMutation;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(applicationFormSchema), defaultValues: emptyForm });

  useEffect(() => {
    if (!form) return;
    reset(isEdit ? toFormValues(form.application) : { ...emptyForm, ...form.defaults });
  }, [form, isEdit, reset]);

  const onSubmit = async (values) => {
    try {
      const payload = toPayload(values);
      if (isEdit) {
        await updateMutation.mutateAsync({ id: form.application.id, data: payload });
        toast.success('Changes saved');
      } else {
        await createMutation.mutateAsync(payload);
      }
      closeForm();
    } catch (err) {
      // Surface server-side validation next to the matching field.
      const unmatched = [];
      for (const d of err.details ?? []) {
        if (d.field && d.field in emptyForm) setError(d.field, { message: d.message });
        else unmatched.push(d.message);
      }
      if (!err.details?.length || unmatched.length)
        toast.error(err.message, { description: unmatched.join(', ') || undefined });
    }
  };

  const e = (name) => errors[name]?.message;

  return (
    <Modal
      open={Boolean(form)}
      onClose={closeForm}
      size="lg"
      title={isEdit ? `Edit ${form.application.company}` : 'New application'}
      description={
        isEdit ? 'Update the details of this application.' : 'Track a role you applied for, or one you plan to.'
      }
      footer={
        <>
          <Button variant="secondary" onClick={closeForm}>
            Cancel
          </Button>
          <Button type="submit" form="application-form" loading={mutation.isPending} disabled={isEdit && !isDirty}>
            {isEdit ? 'Save changes' : 'Add application'}
          </Button>
        </>
      }
    >
      <form id="application-form" onSubmit={handleSubmit(onSubmit)} className="space-y-7" noValidate>
        <Section title="Role">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company" required error={e('company')}>
              {(p) => (
                <Input
                  {...p}
                  {...register('company')}
                  icon={Building2}
                  placeholder="e.g. Northwind Labs"
                  data-autofocus
                />
              )}
            </Field>
            <Field label="Position" required error={e('position')}>
              {(p) => <Input {...p} {...register('position')} placeholder="e.g. Full Stack Developer" />}
            </Field>
            <Field label="Stage">{(p) => <Select {...p} {...register('status')} options={STATUSES} />}</Field>
            <Field label="Priority">{(p) => <Select {...p} {...register('priority')} options={PRIORITIES} />}</Field>
          </div>
        </Section>

        <Section title="Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Location" error={e('location')}>
              {(p) => <Input {...p} {...register('location')} icon={MapPin} placeholder="City, country or Remote" />}
            </Field>
            <Field label="Work type">{(p) => <Select {...p} {...register('workType')} options={WORK_TYPES} />}</Field>
            <Field label="Employment">
              {(p) => <Select {...p} {...register('employmentType')} options={EMPLOYMENT_TYPES} />}
            </Field>
            <Field label="Source">{(p) => <Select {...p} {...register('source')} options={SOURCES} />}</Field>
            <Field label="Job posting URL" error={e('jobUrl')} className="sm:col-span-2">
              {(p) => <Input {...p} {...register('jobUrl')} icon={Link2} type="url" placeholder="https://" />}
            </Field>
          </div>
        </Section>

        <Section title="Compensation">
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_110px]">
            <Field label="Min salary" error={e('salaryMin')}>
              {(p) => <Input {...p} {...register('salaryMin')} inputMode="numeric" placeholder="80000" />}
            </Field>
            <Field label="Max salary" error={e('salaryMax')}>
              {(p) => <Input {...p} {...register('salaryMax')} inputMode="numeric" placeholder="100000" />}
            </Field>
            <Field label="Currency" error={e('currency')}>
              {(p) => <Input {...p} {...register('currency')} maxLength={3} className="uppercase" />}
            </Field>
          </div>
        </Section>

        <Section title="Timeline">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date applied" hint="Filled in automatically when moved to Applied">
              {(p) => <Input {...p} {...register('appliedAt')} type="date" />}
            </Field>
            <Field label="Follow-up reminder">{(p) => <Input {...p} {...register('followUpAt')} type="date" />}</Field>
            <Field label="Reminder note" error={e('followUpNote')} className="sm:col-span-2">
              {(p) => (
                <Input {...p} {...register('followUpNote')} placeholder="e.g. Email the recruiter about next steps" />
              )}
            </Field>
          </div>
        </Section>

        <Section title="Contact & notes">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact name" error={e('contactName')}>
              {(p) => <Input {...p} {...register('contactName')} placeholder="Recruiter or hiring manager" />}
            </Field>
            <Field label="Contact email" error={e('contactEmail')}>
              {(p) => <Input {...p} {...register('contactEmail')} type="email" placeholder="name@company.com" />}
            </Field>
            <Field
              label="Tags"
              hint="Comma separated, e.g. react, remote, startup"
              error={e('tags')}
              className="sm:col-span-2"
            >
              {(p) => <Input {...p} {...register('tags')} placeholder="react, node" />}
            </Field>
            <Field label="Notes" error={e('notes')} className="sm:col-span-2">
              {(p) => (
                <Textarea
                  {...p}
                  {...register('notes')}
                  rows={4}
                  placeholder="Interview prep, questions to ask, impressions…"
                />
              )}
            </Field>
          </div>
        </Section>
      </form>
    </Modal>
  );
}
