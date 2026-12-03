import { CDN_URL } from "../data/portfolio";

const BASE_RESUME_URL = `${CDN_URL}/resume/latest.pdf`;
const RESUME_FETCH_URL = import.meta.env.DEV
  ? "/cdn-proxy/resume/latest.pdf"
  : BASE_RESUME_URL;

export function getResumeUrl(): string {
  return `${BASE_RESUME_URL}?_=${Date.now()}`;
}

export const RESUME_URL = getResumeUrl();

export function openResume(): void {
  window.open(getResumeUrl(), "_blank", "noopener,noreferrer");
}

export function getResumeFileName(): string {
  const currentDate = new Date();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const currentMonth = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();
  return `Sushil_Thakur_Resume_${currentMonth}_${currentYear}.pdf`;
}

export async function downloadResume(): Promise<void> {
  try {
    const response = await fetch(`${RESUME_FETCH_URL}?_=${Date.now()}`);
    if (!response.ok) throw new Error("Network response was not ok");
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = getResumeFileName();
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("Failed to download resume:", error);
    // Fallback: open in new tab if CORS or network fails
    openResume();
  }
}
