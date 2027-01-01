import { Globe } from "lucide-react";
import type { Candidate } from "../lib/types";

export function CandidateLinks({ candidate }: { candidate: Candidate }) {
  const links = [
    { name: "Website", url: candidate.website, icon: <Globe size={20} aria-hidden="true" /> },
    { name: "GitHub", url: candidate.github, icon: <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.23c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.65.25 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.6-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" /></svg> },
    { name: "LinkedIn", url: candidate.linkedin, icon: <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.97V9.2h2.96v9.55ZM6.45 7.89a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.3 10.86H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.5V9.2h2.84v1.31h.04a3.11 3.11 0 0 1 2.8-1.54c3 0 3.57 1.98 3.57 4.56v5.22Z" /></svg> },
  ].filter(({ url }) => url && (url.startsWith("https://") || /^\/(?!\/)/.test(url)));

  if (!links.length) return null;
  return (
    <div className="relative z-10 flex items-center gap-3">
      {links.map(({ name, url, icon }) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`${candidate.name} ${name}`} title={name} className="rounded text-gray-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-400">
          {icon}
        </a>
      ))}
    </div>
  );
}
