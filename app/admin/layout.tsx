// app/admin/layout.tsx
export const metadata = { title: "Content Manager · Dian Huo" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen px-6 py-8" style={{ background: "var(--color-bg)" }}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center gap-3">
          <span
            className="text-xl font-semibold"
            style={{ color: "var(--color-red)", fontFamily: "var(--font-serif-zh)" }}
          >
            點火心窩
          </span>
          <span className="text-sm tracking-widest uppercase" style={{ color: "rgba(247,238,233,0.4)" }}>
            Content Manager
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
