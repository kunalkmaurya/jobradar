import Link from 'next/link';

export type SavedResume = { id: string; title: string; role: string; fileName: string };

export function ResumePicker({
  loading,
  resumes,
  value,
  onChange,
}: {
  loading: boolean;
  resumes: SavedResume[];
  value: string;
  onChange: (value: string) => void;
}) {
  if (loading) return <p className="text-sm text-(--text-muted)">Loading resumes...</p>;
  if (!resumes.length)
    return (
      <p className="text-sm text-(--text-secondary)">
        Add a PDF resume in{' '}
        <Link
          href="/dashboard?tab=resumes"
          className="font-semibold text-(--accent-primary) underline"
        >
          Resumes
        </Link>{' '}
        before applying.
      </p>
    );
  return (
    <label className="block text-sm font-medium">
      Choose a saved resume
      <select
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-sm border border-(--border-subtle) bg-(--bg-app) px-3 py-2"
      >
        {resumes.map((resume) => (
          <option key={resume.id} value={resume.id}>
            {resume.title} · {resume.role} ({resume.fileName})
          </option>
        ))}
      </select>
    </label>
  );
}
