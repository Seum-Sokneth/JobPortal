import { useState, type FormEvent } from "react";
import axios from "axios";
import { ArrowRight, Building2, Mail, MessageSquare, Search, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { createContactMessage } from "../service/contactService";

export default function ContactUs() {
  const [formMessage, setFormMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSubmitting(true);
    setFormMessage("");

    try {
      await createContactMessage({
        name: String(formData.get("name") ?? "").trim(),
        email: String(formData.get("email") ?? "").trim(),
        message: String(formData.get("message") ?? "").trim(),
      });
      form.reset();
      setFormMessage("Your message was sent successfully. Thank you for contacting us.");
    } catch (error: unknown) {
      const serverMessage = axios.isAxiosError(error)
        ? error.response?.data?.message
        : null;
      setFormMessage(typeof serverMessage === "string"
        ? serverMessage
        : "We could not send your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <h2 className="text-2xl font-bold">How can we help?</h2>
          <p className="mt-3 leading-7 text-slate-600">Choose a starting point or send a note using the form.</p>

          <div className="mt-7 space-y-4">
            <Link to="/" className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="flex items-center gap-2 font-semibold">I’m looking for a job <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" /></span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">Browse opportunities and learn about employers.</span>
              </span>
            </Link>
            <Link to="/companies" className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="flex items-center gap-2 font-semibold">I’m hiring <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" /></span>
                <span className="mt-1 block text-sm leading-6 text-slate-600">Explore company profiles and employer tools.</span>
              </span>
            </Link>
          </div>

          <div className="mt-7 flex items-start gap-3 rounded-xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-900">
            <Mail className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>Send us a message using the form and our team will get back to you.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-bold">Send us a message</h2>
              <p className="text-sm text-slate-500">Fields marked with * are required.</p>
            </div>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700">
              Your name *
              <input name="name" required autoComplete="name" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Full name" />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Email address *
              <input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="you@example.com" />
            </label>
          </div>
          <label className="mt-5 block text-sm font-medium text-slate-700">
            Message *
            <textarea name="message" required rows={5} className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Write your message..." />
          </label>

          {formMessage && <p role="status" className="mt-4 text-sm text-indigo-700">{formMessage}</p>}
          <button type="submit" disabled={isSubmitting} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
            {isSubmitting ? "Sending..." : "Send Message"} <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  );
}
