
"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createPortal } from "react-dom";

const subjects = [
  "Languages",
  "Science",
  "Mathematics",
  "History",
  "Geography",
  "Technology",
  "Arts",
  "Business",
  "General",
  "Other",
];

type EditDeckButtonProps = {
  deckId: string;
  deckTitle: string;
  deckDescription: string | null;
  deckSubject: string;
};

export default function EditDeckButton({
  deckId,
  deckTitle,
  deckDescription,
  deckSubject,
}: EditDeckButtonProps) {
  const router = useRouter();
  const id = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState(deckTitle);
  const [description, setDescription] = useState(deckDescription ?? "");
  const [subject, setSubject] = useState(
    subjects.includes(deckSubject) && deckSubject !== "Other"
      ? deckSubject
      : "Other"
  );
  const [customSubject, setCustomSubject] = useState(
    subjects.includes(deckSubject) ? "" : deckSubject
  );
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const titleId = `edit-deck-title-${id}`;
  const subjectId = `edit-deck-subject-${id}`;
  const customSubjectId = `edit-custom-subject-${id}`;
  const descriptionId = `edit-deck-description-${id}`;

  function resetForm() {
    setTitle(deckTitle);
    setDescription(deckDescription ?? "");
    setSubject(
      subjects.includes(deckSubject) && deckSubject !== "Other"
        ? deckSubject
        : "Other"
    );
    setCustomSubject(
      subjects.includes(deckSubject) ? "" : deckSubject
    );
    setErrorMessage("");
  }

  function closeDialog() {
    if (loading) return;
    setIsOpen(false);
    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const finalTitle = title.trim();
    const finalSubject =
      subject === "Other" ? customSubject.trim() : subject;

    if (!finalTitle) {
      setErrorMessage("Please enter a deck title.");
      return;
    }

    if (!finalSubject) {
      setErrorMessage("Please enter a subject.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const { data: updatedDeck, error: updateError } = await supabase
        .from("decks")
        .update({
          title: finalTitle,
          description: description.trim() || null,
          subject: finalSubject,
        })
        .eq("id", deckId)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (updateError) {
        throw updateError;
      }

      if (!updatedDeck) {
        throw new Error(
          "The deck could not be found or you don't have permission to edit it."
        );
      }

      setIsOpen(false);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't update your deck. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          resetForm();
          setIsOpen(true);
        }}
        className="rounded-full border border-[#253D35]/20 px-3 py-1.5 text-xs font-medium text-[#253D35] transition hover:bg-[#E9E5D9]"
      >
        Edit deck
      </button>

      {isOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251F]/50 px-4 py-8 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDialog();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${titleId}-heading`}
            className="w-full max-w-lg rounded-3xl bg-[#F7F3EA] p-7 shadow-2xl sm:p-9"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#B47D45]">
                  YOUR LEARNING SPACE
                </p>
                <h2
                  id={`${titleId}-heading`}
                  className="mt-2 font-serif text-3xl text-[#253D35]"
                >
                  Edit your deck.
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#253D35]/60">
                  Update your collection details. Your flashcards will stay
                  exactly as they are.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDialog}
                disabled={loading}
                aria-label="Close"
                className="rounded-full px-3 py-1 text-2xl text-[#253D35]/50 transition hover:bg-white hover:text-[#253D35] disabled:opacity-40"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor={titleId}
                  className="mb-2 block text-sm font-medium text-[#253D35]"
                >
                  Deck title
                </label>
                <input
                  id={titleId}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  required
                  maxLength={100}
                  className="w-full rounded-xl border border-[#253D35]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#49675A] focus:ring-2 focus:ring-[#49675A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor={subjectId}
                  className="mb-2 block text-sm font-medium text-[#253D35]"
                >
                  Subject
                </label>
                <select
                  id={subjectId}
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  className="w-full rounded-xl border border-[#253D35]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#49675A] focus:ring-2 focus:ring-[#49675A]/15"
                >
                  {subjects.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {subject === "Other" && (
                <div>
                  <label
                    htmlFor={customSubjectId}
                    className="mb-2 block text-sm font-medium text-[#253D35]"
                  >
                    Your subject
                  </label>
                  <input
                    id={customSubjectId}
                    value={customSubject}
                    onChange={(event) =>
                      setCustomSubject(event.target.value)
                    }
                    maxLength={50}
                    required
                    placeholder="e.g. Photography"
                    className="w-full rounded-xl border border-[#253D35]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#49675A] focus:ring-2 focus:ring-[#49675A]/15"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor={descriptionId}
                  className="mb-2 block text-sm font-medium text-[#253D35]"
                >
                  Description{" "}
                  <span className="font-normal text-[#253D35]/45">
                    (optional)
                  </span>
                </label>
                <textarea
                  id={descriptionId}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={500}
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[#253D35]/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#49675A] focus:ring-2 focus:ring-[#49675A]/15"
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#F1DFD2] px-4 py-3 text-sm text-[#914B3D]"
                >
                  {errorMessage}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={loading}
                  onClick={closeDialog}
                  className="rounded-full border border-[#253D35]/20 px-6 py-3 text-sm font-medium text-[#253D35] transition hover:bg-white disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-full bg-[#253D35] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#36564A] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Saving..." : "Save changes →"}
                </button>
              </div>
            </form>
          </div>
        </div>,
    document.body
  )}
    </>
  );
}
