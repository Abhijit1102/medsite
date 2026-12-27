"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, type Control, type UseFormRegister } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { DoctorProfessionalFields } from "@/components/dashboard/doctor-professional-fields";
import { DAY_NAMES } from "@/lib/utils/format";
import { siteSchema } from "@/lib/validation/schemas";
import type { PractitionerProfile } from "@/types/doctor";
import type { Site } from "@/types/site";
import type { Tab } from "./dashboard";

const EDIT_TABS: Tab[] = ["Profile", "Services & fees", "Availability", "AI assistant", "All content"];
interface Part { control: Control<Site>; register: UseFormRegister<Site> }
const EMPTY_PROFILE: PractitionerProfile = {
  specialties: [], skills: [], education: [], certifications: [], experience: [], publications: [], caseStudies: [],
  subspecialties: [], languages: [], clinicAffiliations: [], specializedTraining: [], achievements: [],
};

export function SiteEditor({ site, tab }: { site: Site; tab: Tab }) {
  const router = useRouter();
  const defaultValues: Site = {
    ...site,
    practitioners: site.practitioners.map((doctor) => ({
      ...doctor,
      profile: {
        ...EMPTY_PROFILE,
        ...doctor.profile,
        subspecialties: doctor.profile?.subspecialties ?? [],
        languages: doctor.profile?.languages ?? [],
        clinicAffiliations: doctor.profile?.clinicAffiliations ?? [],
        specializedTraining: doctor.profile?.specializedTraining ?? [],
        achievements: doctor.profile?.achievements ?? [],
      },
    })),
  };
  const { register, control, handleSubmit, reset, getValues, setValue, formState: { isSubmitting, isDirty } } = useForm<Site>({ defaultValues });
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [json, setJson] = useState<string | null>(null);
  const services = useFieldArray({ control, name: "services" });
  const knowledge = useFieldArray({ control, name: "ai.knowledge" });

  async function save(data: unknown) {
    setStatus(null);
    const parsed = siteSchema.safeParse(data);
    if (!parsed.success) {
      const i = parsed.error.issues[0];
      return setStatus({ ok: false, text: `${i.path.join(" → ")}: ${i.message}` });
    }
    const res = await fetch("/api/admin/site", { method: "PUT", body: JSON.stringify(parsed.data) }).catch(() => null);
    if (!res?.ok) return setStatus({ ok: false, text: (await res?.json().catch(() => null))?.error ?? "Could not save." });
    reset(parsed.data); setJson(null); setStatus({ ok: true, text: "Saved. The website is updated." });
    router.refresh();
  }
  function submit(e: React.FormEvent) {
    if (tab !== "All content" || json === null) return handleSubmit(save)(e);
    e.preventDefault();
    try { return save(JSON.parse(json)); } catch { setStatus({ ok: false, text: "That is not valid JSON." }); }
  }
  // Kept mounted on other tabs so unsaved edits are not lost.
  return (
    <form onSubmit={submit} noValidate className={EDIT_TABS.includes(tab) ? "space-y-5" : "hidden"}>
      {tab === "Profile" && (
        <Card className="grid gap-4 md:grid-cols-2">
          <Field label="Website name"><Input {...register("name")} /></Field>
          <Field label="Tagline"><Input {...register("tagline")} /></Field>
          <Field label="About" className="md:col-span-2"><Textarea rows={4} {...register("about")} /></Field>
          <Field label="Phone"><Input {...register("phone")} /></Field>
          <Field label="WhatsApp (with country code)"><Input {...register("whatsapp")} /></Field>
          <Field label="Email"><Input {...register("email")} /></Field>
          <Field label="Address"><Input {...register("address")} /></Field>
          <Field label="Calendly booking link (optional)" className="md:col-span-2"><Input type="url" placeholder="https://calendly.com/your-event" {...register("calendlyUrl")} /></Field>
          <Field label="Map search (blank hides map)"><Input {...register("mapQuery")} /></Field>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("isDemo")} />Demo site (shows the fictional-content notice)</label>
          <label className="flex items-center gap-2 text-sm md:col-span-2"><input type="checkbox" {...register("showTestimonials")} />Show testimonials (check your medical council&apos;s advertising rules first)</label>
          {site.practitioners.map((p, i) => (
            <fieldset key={p.id} className="grid gap-4 border-t border-line pt-4 md:col-span-2 md:grid-cols-2">
              <legend className="sr-only">Doctor {i + 1}</legend>
              <Field label="Doctor name"><Input {...register(`practitioners.${i}.name`)} /></Field>
              <Field label="Specialization"><Input {...register(`practitioners.${i}.specialty`)} /></Field>
              <Field label="Qualifications"><Input {...register(`practitioners.${i}.qualifications`)} /></Field>
              <Field label="Years of experience"><Input type="number" {...register(`practitioners.${i}.experienceYears`, { valueAsNumber: true })} /></Field>
              <Field label="Medical registration"><Input {...register(`practitioners.${i}.registration`)} /></Field>
              <Field label="Photo URL (https:// or /file.jpg in public)"><Input {...register(`practitioners.${i}.photoUrl`)} /></Field>
              <Field label="Bio" className="md:col-span-2"><Textarea rows={2} {...register(`practitioners.${i}.bio`)} /></Field>
              <DoctorProfessionalFields control={control} register={register} setValue={setValue} index={i} doctorName={p.name} />
            </fieldset>
          ))}
        </Card>
      )}
      {tab === "Services & fees" && (
        <>
          <Card className="space-y-3">
            <h2 className="font-semibold">Services</h2>
            {services.fields.map((f, i) => (
              <div key={f.id} className="grid gap-3 border-t border-line pt-3 md:grid-cols-2">
                <Field label="Service name"><Input {...register(`services.${i}.name`)} /></Field>
                <Field label="Type"><Select {...register(`services.${i}.type`)}><option value="">General service</option><option value="consultation">Consultation</option><option value="procedure">Procedure</option></Select></Field>
                <Field label="Service description" className="md:col-span-2"><Textarea rows={2} {...register(`services.${i}.description`)} /></Field>
                <Field label="Patient preparation instructions" className="md:col-span-2"><Textarea rows={2} {...register(`services.${i}.preparation`)} /></Field>
                <Button type="button" variant="ghost" className="md:col-span-2" onClick={() => services.remove(i)}>Remove service</Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => services.append({ name: "", description: "", type: "consultation", preparation: "" })}>Add service</Button>
          </Card>
          {site.practitioners.map((p, i) => <Fees key={p.id} index={i} name={p.name} control={control} register={register} />)}
        </>
      )}
      {tab === "Availability" && site.practitioners.map((p, i) => <Availability key={p.id} index={i} name={p.name} control={control} register={register} />)}
      {tab === "AI assistant" && (
        <Card className="space-y-4">
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register("ai.enabled")} />Show the assistant on the website</label>
          <Field label="Greeting"><Input {...register("ai.greeting")} /></Field>
          <Field label="Tone instructions (safety rules cannot be overridden)"><Textarea rows={2} {...register("ai.instructions")} /></Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Emergency number"><Input {...register("emergencyNumber")} /></Field>
            <Field label="Crisis helpline"><Input {...register("crisisLine")} /></Field>
          </div>
          <h2 className="font-semibold">Knowledge base</h2>
          {knowledge.fields.map((f, i) => (
            <div key={f.id} className="space-y-2 border-t border-line pt-3">
              <Input aria-label="Question" {...register(`ai.knowledge.${i}.question`)} />
              <Textarea aria-label="Answer" rows={2} {...register(`ai.knowledge.${i}.answer`)} />
              <Button variant="ghost" size="sm" onClick={() => knowledge.remove(i)}>Remove</Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => knowledge.append({ question: "", answer: "" })}>Add entry</Button>
        </Card>
      )}
      {tab === "All content" && (
        <Card className="space-y-2">
          <p className="text-sm text-muted-foreground">Everything on the website, including departments, facilities and testimonials. Saving this replaces unsaved edits from other tabs.</p>
          <Textarea aria-label="Website content as JSON" rows={24} className="font-mono text-xs" spellCheck={false} value={json ?? JSON.stringify(getValues(), null, 2)} onChange={(e) => setJson(e.target.value)} />
        </Card>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={isSubmitting || (!isDirty && json === null)}>{isSubmitting ? "Saving…" : "Save changes"}</Button>
        {status && <p role="status" className={status.ok ? "text-sm text-green-800" : "text-sm text-green-800 dark:text-green-300"}>{status.text}</p>}
      </div>
    </form>
  );
}

function Fees({ index, name, control, register }: Part & { index: number; name: string }) {
  const list = useFieldArray({ control, name: `practitioners.${index}.consultationTypes` });
  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">Consultation fees: {name}</h2>
      {list.fields.map((f, j) => (
        <div key={f.id} className="grid gap-2 md:grid-cols-[2fr_1fr_1fr_auto]">
          <Input aria-label="Label" {...register(`practitioners.${index}.consultationTypes.${j}.label`)} />
          <Input aria-label="Fee" type="number" {...register(`practitioners.${index}.consultationTypes.${j}.fee`, { valueAsNumber: true })} />
          <Select aria-label="Mode" {...register(`practitioners.${index}.consultationTypes.${j}.mode`)}><option value="in-person">In person</option><option value="video">Video</option></Select>
          <Button variant="ghost" onClick={() => list.remove(j)}>Remove</Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => list.append({ id: `type-${Date.now().toString(36)}`, label: "", fee: 0, mode: "in-person" })}>Add consultation type</Button>
    </Card>
  );
}

function Availability({ index, name, control, register }: Part & { index: number; name: string }) {
  const list = useFieldArray({ control, name: `practitioners.${index}.availability` });
  return (
    <Card className="space-y-3">
      <h2 className="font-semibold">Weekly hours: {name}</h2>
      <Field label="Slot length (minutes)" className="w-48"><Input type="number" {...register(`practitioners.${index}.slotMinutes`, { valueAsNumber: true })} /></Field>
      {list.fields.map((f, j) => (
        <div key={f.id} className="flex flex-wrap gap-2">
          <Select aria-label="Day" className="w-28" {...register(`practitioners.${index}.availability.${j}.day`, { valueAsNumber: true })}>{DAY_NAMES.map((d, n) => <option key={d} value={n}>{d}</option>)}</Select>
          <Input aria-label="Start" type="time" className="w-36" {...register(`practitioners.${index}.availability.${j}.start`)} />
          <Input aria-label="End" type="time" className="w-36" {...register(`practitioners.${index}.availability.${j}.end`)} />
          <Button variant="ghost" onClick={() => list.remove(j)}>Remove</Button>
        </div>
      ))}
      <Button variant="outline" size="sm" onClick={() => list.append({ day: 1, start: "10:00", end: "13:00" })}>Add hours</Button>
    </Card>
  );
}
