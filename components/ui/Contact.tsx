const PEOPLE = [
  {
    name: "MD H R Shahin",
    email: "shahin@softrly.com",
    links: [
      ["GitHub", "https://github.com/mdhrshahin20"],
      ["LinkedIn", "https://www.linkedin.com/in/hasanur-rahman-shahin-872197158/"],
    ],
  },
  {
    name: "Towfik Ahmed",
    email: "towfikahmed@softrly.com",
    links: [
      ["GitHub", "https://github.com/towfikahmed0"],
      ["Instagram", "https://www.instagram.com/towfikahmed07"],
    ],
  },
];

const LINK = "font-bold underline decoration-2 underline-offset-4";

/** Who runs FIRSTS and how to reach them. Sits inside <Prose>, whose heading and list styles it overrides. */
export const Contact = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section id="contact" className="!mt-10 scroll-mt-4 rounded-3xl border-[3px] border-ink bg-tomato p-4 shadow-[6px_6px_0_#17120d] sm:p-6">
    <h2 className="!mt-0 !text-3xl leading-tight !text-white">{title}</h2>
    <p className="mt-2 font-semibold text-white [&_a]:text-white">{children}</p>
    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
      {PEOPLE.map((p) => (
        <li key={p.email} className="!ml-0 !list-none !pl-4 rounded-2xl border-[3px] border-ink bg-cream p-4">
          <p className="font-display text-xl font-extrabold">{p.name}</p>
          <p className="mt-1 text-sm"><a href={`mailto:${p.email}`} className={`${LINK} break-all`}>{p.email}</a></p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {p.links.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="btn btn-sm">{label} ↗</a>
            ))}
          </div>
        </li>
      ))}
    </ul>
  </section>
);
