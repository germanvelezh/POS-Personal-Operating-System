// Shared shell for the private-access pages (/os and /os/denied):
// centered card over navy with the GV monogram.

type Props = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export function OsCard({ title, description, children }: Props) {
  return (
    <main className="dark-section grid-texture flex min-h-svh items-center justify-center bg-navy px-5 py-16 [background-attachment:fixed]">
      <div className="w-full max-w-sm rounded-lg border border-bone/10 bg-navy-deep/80 p-8 text-center shadow-[0_30px_80px_-30px_rgba(0,0,0,0.6)] backdrop-blur-sm">
        <span
          aria-hidden
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-terracotta/50 font-display text-xl font-semibold text-bone"
        >
          GV
        </span>
        <h1 className="mt-5 font-display text-2xl font-semibold text-bone">{title}</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-bone/65">{description}</p>
        {children}
      </div>
    </main>
  );
}
