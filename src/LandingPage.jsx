import { useState } from "react";
import { Droplets, Menu, Trash2, TrafficCone, X, Zap } from "lucide-react";
import {
  Brand,
  PortalFooter,
  StickyTop,
  UtilityBar,
} from "./components/Portal";

const nav = [
  ["Home", "#main"],
  ["About", "#about"],
  ["Services", "#services"],
  ["How to Report", "#process"],
  ["Contacts", "#contacts"],
];
const leaders = [
  ["governor", "Hon’ble Governor", "Shri Shiv Pratap Shukla"],
  ["cm", "Hon’ble Chief Minister", "Sri Anumula Revanth Reddy"],
  ["dcm", "Hon’ble Deputy Chief Minister", "Sri Bhatti Vikramarka Mallu"],
];
const services = [
  ["Garbage and waste", "Overflowing bins, litter, illegal dumping", Trash2],
  [
    "Roads and infrastructure",
    "Potholes, broken footpaths, streetlights",
    TrafficCone,
  ],
  ["Water and drainage", "Leaks, blocked drains, waterlogging", Droplets],
  ["Electricity", "Power faults, exposed wires", Zap],
];
const steps = [
  ["Register", "Create a citizen account with your email address."],
  [
    "Submit the complaint",
    "Add a photograph, the location and a short description.",
  ],
  [
    "Department action",
    "The complaint is forwarded to the department concerned.",
  ],
  [
    "Track status",
    "Follow progress and view the photograph of the completed work.",
  ],
];
const heading = "border-b-2 border-navy pb-2 text-2xl font-bold text-navy";

function LandingPage({ onAuth }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white text-ink">
      <StickyTop>
        <UtilityBar />
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
            <Brand />
            <button
              type="button"
              className="rounded-lg p-2 lg:hidden"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X /> : <Menu />}
            </button>
            <nav
              className={`${open ? "flex" : "hidden"} w-full flex-col gap-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6`}
            >
              {nav.map(([label, href], i) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`font-bold hover:underline ${i === 0 ? "text-teal" : "text-navy"}`}
                >
                  {label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => onAuth("login")}
                className="rounded-lg border border-navy px-4 py-2 text-sm font-bold text-navy hover:bg-sand"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onAuth("signup")}
                className="rounded-lg bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-teal"
              >
                Register
              </button>
            </nav>
          </div>
        </header>
      </StickyTop>

      <main id="main">
        <section className="border-b border-slate-200 bg-sand">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1.5fr_1fr] lg:px-8">
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-10 text-center shadow-sm">
              <img src="/portal/emblem.png" alt="" className="h-32 w-32" />
              <h1 className="mt-5 text-2xl font-bold text-navy sm:text-3xl">
                Register your civic grievance online
              </h1>
              <p className="mt-3 max-w-lg text-slate-600">
                Report problems with roads, sanitation, water supply and
                electricity in your locality, and follow them until they are
                resolved.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onAuth("signup")}
                  className="rounded-lg bg-navy px-6 py-3 font-bold text-white hover:bg-teal"
                >
                  Lodge a Complaint
                </button>
                <button
                  type="button"
                  onClick={() => onAuth("login")}
                  className="rounded-lg border border-navy px-6 py-3 font-bold text-navy hover:bg-sand"
                >
                  Track Complaint Status
                </button>
              </div>
            </div>
            <ul className="flex flex-col justify-between gap-4">
              {leaders.map(([img, title, name]) => (
                <li
                  key={img}
                  className="flex items-center gap-4 rounded-full border border-slate-300 bg-white pr-6 shadow-sm"
                >
                  <img
                    src={`/portal/${img}.png`}
                    alt={name}
                    className="h-28 w-28 shrink-0 rounded-full"
                  />
                  <span>
                    <b className="block text-navy">{title}</b>
                    <span className="text-slate-700">{name}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 lg:px-8">
          <section id="about">
            <h2 className={heading}>About the Portal</h2>
            <p className="mt-4 max-w-3xl leading-7 text-slate-700">
              ClickAFix is a single place for citizens to report public issues
              with a photograph and location. Department officials update the
              status of each complaint and attach proof when the work is
              completed.
            </p>
          </section>

          <section id="services">
            <h2 className={heading}>Services</h2>
            <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {services.map(([name, detail, Icon]) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => onAuth("signup")}
                    className="grid h-full min-h-32 w-full place-items-center gap-2 rounded-xl border border-slate-300 bg-white p-4 text-center transition hover:border-teal hover:bg-sand"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-mint bg-brand-light text-navy">
                      <Icon size={22} />
                    </span>
                    <b className="text-navy">{name}</b>
                    <span className="text-xs leading-5 text-slate-600">
                      {detail}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section id="process">
            <h2 className={heading}>How to Report</h2>
            <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([title, text], i) => (
                <li
                  key={title}
                  className="rounded-xl border border-slate-300 border-t-4 border-t-teal bg-white p-4 shadow-sm"
                >
                  <b className="text-navy">
                    {i + 1}. {title}
                  </b>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {text}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>
      <PortalFooter />
    </div>
  );
}

export default LandingPage;
