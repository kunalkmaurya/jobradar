export interface AdminApplication {
  id: string;
  status: string;
  coverNote: string;
  reviewerNotes: string;
  resumeFileName: string;
  createdAt: string;
  candidateName: string | null;
  candidateEmail: string;
  jobId: string;
  role: string;
  company: string;
}
