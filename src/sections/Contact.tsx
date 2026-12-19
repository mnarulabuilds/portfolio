import { lazy, useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import Icon from "../components/Icon";
import LazyScene from "../components/LazyScene";
import SectionHeading from "../components/SectionHeading";
import SocialLinks from "../components/SocialLinks";
import { profile } from "../content/profile";
import { asset, responsiveSrcSet } from "../lib/asset";
import {
  CONTACT_LIMITS,
  getSubmitCooldownRemaining,
  isEmailJsConfigured,
  isHoneypotTriggered,
  markSubmitTimestamp,
  sendContactMessage,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "../lib/contact";

const ContactScene = lazy(() => import("../components/three/ContactScene"));

type FieldName = keyof ContactFormValues;
type Status = Readonly<{ kind: "idle" | "sending" | "success" | "error"; message: string }>;

const EMPTY: ContactFormValues = { name: "", email: "", message: "" };
const IDLE: Status = { kind: "idle", message: "" };

const Contact = () => {
  const [values, setValues] = useState<ContactFormValues>(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [status, setStatus] = useState<Status>(IDLE);
  const configured = isEmailJsConfigured();
  const sending = status.kind === "sending";

  const onChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = event.target.name as FieldName;
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    // Re-validate live only after the visitor has left the field once.
    if (touched[name])
      setErrors((current) => ({ ...current, [name]: validateContactForm(next)[name] }));
  };

  const onBlur = (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = event.target.name as FieldName;
    setTouched((current) => ({ ...current, [name]: true }));
    if (values[name])
      setErrors((current) => ({ ...current, [name]: validateContactForm(values)[name] }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    if (isHoneypotTriggered(honeypot)) {
      setStatus({ kind: "success", message: "Thanks, your message has been sent." });
      return;
    }

    const nextErrors = validateContactForm(values);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, message: true });
    const firstInvalid = (Object.keys(nextErrors) as Array<FieldName>)[0];
    if (firstInvalid) {
      setStatus({ kind: "error", message: "Please fix the highlighted fields and try again." });
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    const cooldown = getSubmitCooldownRemaining();
    if (cooldown > 0) {
      setStatus({
        kind: "error",
        message: `Please wait ${Math.ceil(cooldown / 1000)} seconds before sending another message.`,
      });
      return;
    }

    if (!configured) {
      setStatus({
        kind: "error",
        message: `The form is not configured yet. Please email ${profile.email} instead.`,
      });
      return;
    }

    setStatus({ kind: "sending", message: "Sending your message…" });
    try {
      await sendContactMessage(values);
      markSubmitTimestamp();
      setValues(EMPTY);
      setTouched({});
      setErrors({});
      setStatus({
        kind: "success",
        message: "Thanks, your message has been sent. I’ll reply soon.",
      });
    } catch {
      setStatus({
        kind: "error",
        message: `The message could not be sent. Please try again, or email ${profile.email}.`,
      });
    }
  };

  const fieldProps = (name: FieldName) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange,
    onBlur,
    maxLength: CONTACT_LIMITS[name],
    required: true,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  const fieldError = (name: FieldName) =>
    errors[name] ? (
      <p id={`contact-${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null;

  return (
    <section id="contact" className="section container" aria-labelledby="contact-heading">
      <SectionHeading
        id="contact-heading"
        eyebrow="Contact"
        title="Let’s build something together"
        description="Hiring for a full stack or ML role, or have a product idea? Send a message and I’ll get back to you."
      />

      <div className="contact-grid">
        <div className="card contact-form-card">
          <form onSubmit={onSubmit} noValidate aria-describedby="contact-status">
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="contact-company">Company</label>
              <input
                id="contact-company"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(event) => setHoneypot(event.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input
                type="text"
                autoComplete="name"
                placeholder="Your name"
                {...fieldProps("name")}
              />
              {fieldError("name")}
            </div>

            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@company.com"
                {...fieldProps("email")}
              />
              {fieldError("email")}
            </div>

            <div className="field">
              <div className="field-label-row">
                <label htmlFor="contact-message">Message</label>
                <span className="char-count" aria-hidden="true">
                  {values.message.length}/{CONTACT_LIMITS.message}
                </span>
              </div>
              <textarea
                rows={5}
                placeholder="Tell me about the role or project"
                {...fieldProps("message")}
              />
              {fieldError("message")}
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={sending}>
              {sending ? "Sending…" : "Send message"}
            </button>

            <p
              id="contact-status"
              className={`form-status ${status.kind}`}
              role="status"
              aria-live="polite"
            >
              {status.message}
            </p>
          </form>
        </div>

        <aside className="contact-aside" aria-label="Other ways to reach me">
          <div className="card contact-direct">
            <a className="contact-email" href={`mailto:${profile.email}`}>
              <Icon name="email" size={22} />
              <span>{profile.email}</span>
            </a>
            <p className="contact-location">
              <Icon name="pin" size={18} />
              {profile.location}
            </p>
            <SocialLinks links={profile.socials} />
          </div>
          <div className="contact-visual">
            <LazyScene
              label="Decorative 3D model of a computer desk"
              fallbackImage={asset("images/contact-desk-900.webp")}
              fallbackSrcSet={responsiveSrcSet("images/contact-desk", [560, 900])}
              fallbackSizes="(min-width: 1024px) 45vw, 100vw"
              className="contact-scene"
              render={(props) => <ContactScene {...props} />}
            />
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Contact;
