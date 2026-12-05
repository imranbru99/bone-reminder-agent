"use client";

import { useActionState } from "react";
import { changePassword, updateProfile } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveQuestions, saveVisit } from "@/server/visit-actions";
import type { FormState, PersonOption } from "@/lib/types";
import { VISIT_STATUSES, visitStatusLabel } from "@/lib/visits";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Create your year"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnVisit,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnVisit: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label className="check-list">
        <span>
          <input type="checkbox" name="notifyOnVisit" defaultChecked={notifyOnVisit} /> Receive a notice 30 days before
          a clinic date when remindEnabled is on.
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </button>
    </form>
  );
}

export function VisitForm({
  id,
  clinicName,
  placeNote,
  day,
  timeOfDay,
  status,
  questionNote,
  ownerId,
  people,
}: {
  id?: string;
  clinicName: string;
  placeNote: string;
  day: string;
  timeOfDay: string;
  status: string;
  questionNote: string;
  ownerId: string;
  people: PersonOption[];
}) {
  const [state, action, pending] = useActionState(saveVisit, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      {people.length > 1 ? (
        <label>
          Person
          <select name="ownerId" defaultValue={ownerId}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="ownerId" value={ownerId} />
      )}
      <label>
        Clinic that set the date
        <input name="clinicName" defaultValue={clinicName} required minLength={2} maxLength={120} />
      </label>
      <label>
        Place note
        <input name="placeNote" defaultValue={placeNote} maxLength={180} placeholder="Entrance, floor, or desk name" />
      </label>
      <label>
        Date the clinic set
        <input name="day" type="date" defaultValue={day} required />
      </label>
      <label>
        Time
        <input name="timeOfDay" type="time" defaultValue={timeOfDay} required />
      </label>
      <label>
        Status
        <select name="status" defaultValue={status}>
          {VISIT_STATUSES.map((item) => (
            <option key={item} value={item}>
              {visitStatusLabel(item)}
            </option>
          ))}
        </select>
      </label>
      <p className="muted">
        If the clinic moves the date, change the date and leave the status as Scheduled. Moved, attended, and cancelled
        rows leave the upcoming list and hold the 30-day notice.
      </p>
      <label>
        Questions to bring
        <textarea name="questionNote" defaultValue={questionNote} maxLength={2000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save clinic date"}
      </button>
    </form>
  );
}

export function QuestionForm({ id, questionNote }: { id: string; questionNote: string }) {
  const [state, action, pending] = useActionState(saveQuestions, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="id" value={id} />
      <label>
        Questions to bring
        <textarea name="questionNote" defaultValue={questionNote} maxLength={2000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save questions"}
      </button>
    </form>
  );
}

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  notifyOnVisit,
  roles,
  lockRole,
}: {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  roleId: string;
  active: boolean;
  notifyOnVisit: boolean;
  roles: { id: string; name: string }[];
  lockRole: boolean;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label>
        Role
        <select name="roleId" defaultValue={roleId} disabled={lockRole}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      {lockRole ? <input type="hidden" name="roleId" value={roleId} /> : null}
      {lockRole ? <p className="muted">Staff cannot change roles.</p> : null}
      <label className="check-list">
        <span>
          <input type="checkbox" name="active" defaultChecked={active} /> Active account
        </span>
      </label>
      <label className="check-list">
        <span>
          <input type="checkbox" name="notifyOnVisit" defaultChecked={notifyOnVisit} /> Visit notices when remindEnabled
          is on
        </span>
      </label>
      <label>
        {id ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={id ? undefined : 8} maxLength={72} required={!id} />
      </label>
      {id ? <p className="muted">Leave the password blank to keep the current one.</p> : null}
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function BlogForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  authorName: string;
  published: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields panel" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={title} required minLength={4} maxLength={140} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug} maxLength={80} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={excerpt} required minLength={12} maxLength={280} />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={content} required minLength={40} maxLength={12000} />
      </label>
      <label>
        Author name
        <input name="authorName" defaultValue={authorName} maxLength={80} />
      </label>
      <label className="check-list">
        <span>
          <input type="checkbox" name="published" defaultChecked={published} /> Published
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
