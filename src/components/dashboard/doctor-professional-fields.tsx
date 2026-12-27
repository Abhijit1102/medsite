"use client";

import { useState } from "react";
import { useFieldArray, type Control, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import type { Site } from "@/types/site";

interface Props {
  control: Control<Site>;
  register: UseFormRegister<Site>;
  setValue: UseFormSetValue<Site>;
  index: number;
  doctorName: string;
}

function isUploadResponse(value: unknown): value is { url?: string; error?: string } {
  return typeof value === "object" && value !== null &&
    (!("url" in value) || typeof value.url === "string") &&
    (!("error" in value) || typeof value.error === "string");
}

export function DoctorProfessionalFields({ control, register, setValue, index, doctorName }: Props) {
  const profile = `practitioners.${index}.profile` as const;
  const education = useFieldArray({ control, name: `practitioners.${index}.profile.education` });
  const training = useFieldArray({ control, name: `practitioners.${index}.profile.specializedTraining` });
  const certificates = useFieldArray({ control, name: `practitioners.${index}.profile.certifications` });
  const experience = useFieldArray({ control, name: `practitioners.${index}.profile.experience` });
  const publications = useFieldArray({ control, name: `practitioners.${index}.profile.publications` });
  const achievements = useFieldArray({ control, name: `practitioners.${index}.profile.achievements` });

  const listRegister = (path: `practitioners.${number}.profile.${"specialties" | "skills" | "subspecialties" | "languages" | "clinicAffiliations"}`) =>
    register(path, { setValueAs: (value: unknown) => String(value).split(",").map((item) => item.trim()).filter(Boolean) });

  return (
    <div className="space-y-4 md:col-span-2">
      <Card className="grid gap-4 md:grid-cols-2">
        <h3 className="font-semibold md:col-span-2">Professional profile · {doctorName}</h3>
        <Field label="Professional title"><Input {...register(`${profile}.professionalTitle`)} /></Field>
        <Field label="Registration council"><Input {...register(`${profile}.registrationCouncil`)} /></Field>
        <Field label="Registration verification URL"><Input type="url" placeholder="https://" {...register(`${profile}.registrationVerificationUrl`)} /></Field>
        <Field label="ORCID profile URL"><Input type="url" placeholder="https://orcid.org/..." {...register(`${profile}.orcidUrl`)} /></Field>
        <Field label="Specializations (comma-separated)"><Input {...listRegister(`${profile}.specialties`)} /></Field>
        <Field label="Sub-specializations (comma-separated)"><Input {...listRegister(`${profile}.subspecialties`)} /></Field>
        <Field label="Languages spoken (comma-separated)"><Input {...listRegister(`${profile}.languages`)} /></Field>
        <Field label="Clinic / hospital affiliations (comma-separated)"><Input {...listRegister(`${profile}.clinicAffiliations`)} /></Field>
        <Field label="Clinical skills (comma-separated)" className="md:col-span-2">
          <Input {...register(`${profile}.skills`, { setValueAs: (value: unknown) => String(value).split(",").map((item) => item.trim()).filter(Boolean) })} />
        </Field>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Academic qualifications</h3><Button type="button" size="sm" variant="outline" onClick={() => education.append({ qualification: "", institution: "", university: "", country: "", year: "", details: "" })}>Add education</Button></div>
        {education.fields.map((field, itemIndex) => (
          <div key={field.id} className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <Field label="Degree / qualification"><Input {...register(`practitioners.${index}.profile.education.${itemIndex}.qualification`)} /></Field>
            <Field label="Degree title (optional)"><Input {...register(`practitioners.${index}.profile.education.${itemIndex}.degree`)} /></Field>
            <Field label="Institution"><Input {...register(`practitioners.${index}.profile.education.${itemIndex}.institution`)} /></Field>
            <Field label="University"><Input {...register(`practitioners.${index}.profile.education.${itemIndex}.university`)} /></Field>
            <Field label="Country"><Input {...register(`practitioners.${index}.profile.education.${itemIndex}.country`)} /></Field>
            <Field label="Graduation year"><Input {...register(`practitioners.${index}.profile.education.${itemIndex}.year`)} /></Field>
            <Field label="Additional details" className="sm:col-span-2"><Textarea rows={2} {...register(`practitioners.${index}.profile.education.${itemIndex}.details`)} /></Field>
            <Button type="button" variant="ghost" className="sm:col-span-2" onClick={() => education.remove(itemIndex)}>Remove education</Button>
          </div>
        ))}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Fellowship and specialized training</h3><Button type="button" size="sm" variant="outline" onClick={() => training.append({ qualification: "", institution: "", university: "", country: "", year: "", details: "" })}>Add training</Button></div>
        {training.fields.map((field, itemIndex) => (
          <div key={field.id} className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <Field label="Fellowship / training"><Input {...register(`practitioners.${index}.profile.specializedTraining.${itemIndex}.qualification`)} /></Field>
            <Field label="Institution"><Input {...register(`practitioners.${index}.profile.specializedTraining.${itemIndex}.institution`)} /></Field>
            <Field label="University"><Input {...register(`practitioners.${index}.profile.specializedTraining.${itemIndex}.university`)} /></Field>
            <Field label="Country"><Input {...register(`practitioners.${index}.profile.specializedTraining.${itemIndex}.country`)} /></Field>
            <Field label="Year"><Input {...register(`practitioners.${index}.profile.specializedTraining.${itemIndex}.year`)} /></Field>
            <Field label="Details"><Input {...register(`practitioners.${index}.profile.specializedTraining.${itemIndex}.details`)} /></Field>
            <Button type="button" variant="ghost" className="sm:col-span-2" onClick={() => training.remove(itemIndex)}>Remove training</Button>
          </div>
        ))}
      </Card>

      <Card className="space-y-4">
        <div>
          <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Certificates and credentials</h3><Button type="button" size="sm" variant="outline" onClick={() => certificates.append({ name: "", issuer: "", year: "", status: "unverified" })}>Add certificate</Button></div>
          <p className="mt-2 text-xs text-muted-foreground">Only upload files intended for public display. Files are stored in the configured public Supabase Storage bucket, with a 5 MB limit.</p>
        </div>
        {certificates.fields.map((field, itemIndex) => (
          <div key={field.id} className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <Field label="Certificate title"><Input {...register(`practitioners.${index}.profile.certifications.${itemIndex}.name`)} /></Field>
            <Field label="Issuing organization"><Input {...register(`practitioners.${index}.profile.certifications.${itemIndex}.issuer`)} /></Field>
            <Field label="Issue date"><Input type="date" {...register(`practitioners.${index}.profile.certifications.${itemIndex}.issueDate`)} /></Field>
            <Field label="Expiry date"><Input type="date" {...register(`practitioners.${index}.profile.certifications.${itemIndex}.expiryDate`)} /></Field>
            <Field label="Certificate number"><Input {...register(`practitioners.${index}.profile.certifications.${itemIndex}.certificateNumber`)} /></Field>
            <Field label="Credential status">
              <Select {...register(`practitioners.${index}.profile.certifications.${itemIndex}.status`)}>
                <option value="unverified">Unverified</option><option value="verified">Verified (source required)</option><option value="expired">Expired</option>
              </Select>
            </Field>
            <Field label="Verification URL"><Input type="url" placeholder="https://" {...register(`practitioners.${index}.profile.certifications.${itemIndex}.verificationUrl`)} /></Field>
            <Field label="Certificate file URL"><Input type="url" placeholder="Upload a file or paste an https:// URL" {...register(`practitioners.${index}.profile.certifications.${itemIndex}.documentUrl`)} /></Field>
            <CredentialUpload doctorIndex={index} certificateIndex={itemIndex} setValue={setValue} />
            <Button type="button" variant="ghost" className="sm:col-span-2" onClick={() => certificates.remove(itemIndex)}>Remove certificate</Button>
          </div>
        ))}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Professional experience</h3><Button type="button" size="sm" variant="outline" onClick={() => experience.append({ role: "", organization: "", period: "", description: "" })}>Add position</Button></div>
        {experience.fields.map((field, itemIndex) => (
          <div key={field.id} className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <Field label="Job designation"><Input {...register(`practitioners.${index}.profile.experience.${itemIndex}.role`)} /></Field>
            <Field label="Hospital / clinic"><Input {...register(`practitioners.${index}.profile.experience.${itemIndex}.organization`)} /></Field>
            <Field label="Employment duration"><Input placeholder="e.g. 2020–present" {...register(`practitioners.${index}.profile.experience.${itemIndex}.period`)} /></Field>
            <Field label="Start date"><Input type="date" {...register(`practitioners.${index}.profile.experience.${itemIndex}.startDate`)} /></Field>
            <Field label="End date"><Input type="date" {...register(`practitioners.${index}.profile.experience.${itemIndex}.endDate`)} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register(`practitioners.${index}.profile.experience.${itemIndex}.current`)} />Current position</label>
            <Field label="Clinical responsibilities / expertise" className="sm:col-span-2"><Textarea rows={3} {...register(`practitioners.${index}.profile.experience.${itemIndex}.description`)} /></Field>
            <Button type="button" variant="ghost" className="sm:col-span-2" onClick={() => experience.remove(itemIndex)}>Remove position</Button>
          </div>
        ))}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Research and publications</h3><Button type="button" size="sm" variant="outline" onClick={() => publications.append({ title: "", journal: "", year: "", description: "" })}>Add publication</Button></div>
        {publications.fields.map((field, itemIndex) => (
          <div key={field.id} className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <Field label="Paper title" className="sm:col-span-2"><Input {...register(`practitioners.${index}.profile.publications.${itemIndex}.title`)} /></Field>
            <Field label="Journal name"><Input {...register(`practitioners.${index}.profile.publications.${itemIndex}.journal`)} /></Field>
            <Field label="Publication year"><Input {...register(`practitioners.${index}.profile.publications.${itemIndex}.year`)} /></Field>
            <Field label="Publication date"><Input type="date" {...register(`practitioners.${index}.profile.publications.${itemIndex}.publicationDate`)} /></Field>
            <Field label="DOI"><Input placeholder="10.xxxx/..." {...register(`practitioners.${index}.profile.publications.${itemIndex}.doi`)} /></Field>
            <Field label="PubMed URL"><Input type="url" placeholder="https://" {...register(`practitioners.${index}.profile.publications.${itemIndex}.pubMedUrl`)} /></Field>
            <Field label="Google Scholar URL"><Input type="url" placeholder="https://" {...register(`practitioners.${index}.profile.publications.${itemIndex}.googleScholarUrl`)} /></Field>
            <Field label="Other publication URL"><Input type="url" placeholder="https://" {...register(`practitioners.${index}.profile.publications.${itemIndex}.externalUrl`)} /></Field>
            <Field label="Citation count (only with source)"><Input type="number" min="0" {...register(`practitioners.${index}.profile.publications.${itemIndex}.citationCount`, { setValueAs: (value: unknown) => value === "" ? undefined : Number(value) })} /></Field>
            <Field label="Citation source URL"><Input type="url" placeholder="https://" {...register(`practitioners.${index}.profile.publications.${itemIndex}.citationSourceUrl`)} /></Field>
            <Field label="Citation count checked on"><Input type="date" {...register(`practitioners.${index}.profile.publications.${itemIndex}.citationCheckedAt`)} /></Field>
            <Field label="Short abstract / description" className="sm:col-span-2"><Textarea rows={3} {...register(`practitioners.${index}.profile.publications.${itemIndex}.description`)} /></Field>
            <Button type="button" variant="ghost" className="sm:col-span-2" onClick={() => publications.remove(itemIndex)}>Remove publication</Button>
          </div>
        ))}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Awards and professional recognition</h3><Button type="button" size="sm" variant="outline" onClick={() => achievements.append({ title: "", category: "award" })}>Add recognition</Button></div>
        {achievements.fields.map((field, itemIndex) => (
          <div key={field.id} className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
            <Field label="Award / recognition title"><Input {...register(`practitioners.${index}.profile.achievements.${itemIndex}.title`)} /></Field>
            <Field label="Category"><Select {...register(`practitioners.${index}.profile.achievements.${itemIndex}.category`)}><option value="award">Award</option><option value="honor">Honor</option><option value="conference">Conference presentation</option><option value="cme">CME credit</option><option value="membership">Professional membership</option><option value="recognition">Recognition</option></Select></Field>
            <Field label="Organization"><Input {...register(`practitioners.${index}.profile.achievements.${itemIndex}.organization`)} /></Field>
            <Field label="Date"><Input type="date" {...register(`practitioners.${index}.profile.achievements.${itemIndex}.date`)} /></Field>
            <Field label="Details" className="sm:col-span-2"><Textarea rows={2} {...register(`practitioners.${index}.profile.achievements.${itemIndex}.description`)} /></Field>
            <Button type="button" variant="ghost" className="sm:col-span-2" onClick={() => achievements.remove(itemIndex)}>Remove entry</Button>
          </div>
        ))}
      </Card>
    </div>
  );
}

function CredentialUpload({ doctorIndex, certificateIndex, setValue }: {
  doctorIndex: number;
  certificateIndex: number;
  setValue: UseFormSetValue<Site>;
}) {
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setUploading(true);
    setMessage("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/credential-upload", { method: "POST", body });
      const result: unknown = await response.json().catch(() => null);
      if (!isUploadResponse(result)) throw new Error("The upload service returned an invalid response.");
      if (!response.ok) throw new Error(result.error || "Could not upload this file.");
      if (!result.url) throw new Error("The upload service did not return a file URL.");
      setValue(`practitioners.${doctorIndex}.profile.certifications.${certificateIndex}.documentUrl`, result.url, { shouldDirty: true, shouldValidate: true });
      setMessage("Uploaded. Save changes to publish this file.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not upload this file.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="sm:col-span-2">
      <label className="block text-sm font-medium">
        Upload certificate PDF or image
        <input className="mt-2 block w-full rounded-card border border-line bg-surface px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-brand-soft file:px-3 file:py-2 file:font-medium file:text-brand" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => { void upload(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} />
      </label>
      <p className="mt-1 text-xs text-muted-foreground">PDF, JPG, PNG, or WebP · maximum 5 MB. Only upload documents the doctor has approved for public display.</p>
      {uploading && <p role="status" className="mt-2 text-sm text-muted-foreground">Uploading…</p>}
      {message && <p role={message.startsWith("Uploaded") ? "status" : "alert"} className="mt-2 text-sm">{message}</p>}
    </div>
  );
}
