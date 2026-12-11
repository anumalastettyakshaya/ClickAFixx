import { useEffect, useState } from "react";
import {
  Facebook,
  Instagram,
  MessageCircle,
  Twitter,
  Youtube,
} from "lucide-react";

export function UtilityBar() {
  const [size, setSize] = useState(
    () => parseInt(document.documentElement.style.fontSize, 10) || 100,
  );
  useEffect(() => {
    document.documentElement.style.fontSize = `${size}%`;
  }, [size]);
  const btn =
    "h-6 min-w-6 border border-white/50 px-1 font-bold hover:bg-white/15";
  return (
    <div className="bg-navy text-xs text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-end gap-2 px-4 py-1.5 lg:px-8">
        <a href="#main" className="mr-auto hover:underline">
          Skip to main content
        </a>
        <button
          type="button"
          className={btn}
          onClick={() => setSize(Math.max(90, size - 10))}
          aria-label="Decrease text size"
        >
          A-
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => setSize(100)}
          aria-label="Normal text size"
        >
          A
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => setSize(Math.min(120, size + 10))}
          aria-label="Increase text size"
        >
          A+
        </button>
        <button
          type="button"
          className={`${btn} bg-black`}
          onClick={() =>
            document.documentElement.classList.toggle("high-contrast")
          }
          aria-label="Toggle high contrast"
        >
          A
        </button>
      </div>
    </div>
  );
}

export function StickyTop({ children }) {
  return <div className="sticky top-0 z-40 bg-white shadow-sm">{children}</div>;
}

export function Brand() {
  return (
    <a href="#" className="flex items-center gap-3" aria-label="ClickAFix home">
      <img
        src="/portal/emblem.png"
        alt="Government of Telangana emblem"
        className="h-14 w-14 sm:h-16 sm:w-16"
      />
      <span>
        <span className="block text-xl font-bold leading-tight text-ink sm:text-2xl">
          ClickAFix
        </span>
        <span className="block text-xs text-slate-600 sm:text-sm">
          Civic Grievance Portal, Telangana
        </span>
      </span>
    </a>
  );
}

const directory = [
  ["State Web Directory", "https://www.telangana.gov.in"],
  ["District Web Directory", "https://igod.gov.in"],
  ["Other State Web Directory", "https://igod.gov.in"],
  ["Other Important Links", "https://www.india.gov.in"],
  ["Contact Directory", "https://www.telangana.gov.in"],
];
const media = ["Photo Gallery", "Video Gallery", "News & Press Releases"];
const emergency = [
  ["Police", "100"],
  ["Fire", "101"],
  ["Ambulance", "108"],
  ["Blood Bank", "040-24745243"],
];
// Replace with the project's own social media pages.
const social = [
  ["Facebook", Facebook, "https://facebook.com"],
  ["X", Twitter, "https://x.com"],
  ["YouTube", Youtube, "https://youtube.com"],
  ["Instagram", Instagram, "https://instagram.com"],
  ["WhatsApp", MessageCircle, "https://whatsapp.com"],
];

function Column({ title, children }) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      <ul className="space-y-1.5 text-sm">{children}</ul>
    </div>
  );
}

const out = {
  target: "_blank",
  rel: "noreferrer",
  className: "hover:underline",
};

export function PortalFooter() {
  return (
    <footer className="mt-14 border-t border-slate-200 bg-white">
      <div className="bg-navy text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <Column title="Directory Links">
            {directory.map(([label, url]) => (
              <li key={label}>
                <a href={url} {...out}>
                  {label}
                </a>
              </li>
            ))}
          </Column>

          <Column title="Media Corner">
            {media.map((item) => (
              <li key={item}>
                <a href="#main" className="hover:underline">
                  {item}
                </a>
              </li>
            ))}
          </Column>

          <Column title="Emergency Contacts">
            {emergency.map(([service, num]) => (
              <li key={service}>
                {service} : {num}
              </li>
            ))}
          </Column>

          <div>
            <h2 className="mb-3 text-lg font-bold">Connect With Us</h2>
            <div className="flex flex-wrap gap-2.5">
              {social.map(([name, Icon, url]) => (
                <a
                  key={name}
                  href={url}
                  aria-label={name}
                  {...out}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-mint hover:text-navy"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/15 px-4 py-4 text-center text-xs text-slate-200">
          &copy; 2026 ClickAFix &middot; Civic Grievance Portal, Telangana
        </div>
      </div>
    </footer>
  );
}