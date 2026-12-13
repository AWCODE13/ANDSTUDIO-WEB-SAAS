import type { Metadata } from "next";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";

export const metadata: Metadata = {
  title: "Tentang",
  description: "AndStudio dibuat untuk studio foto UMKM di Indonesia: reservasi, pembayaran, dan jadwal dalam satu sistem yang sederhana.",
};

const TEAM_VALUES = [
  {
    title: "Inovasi tanpa henti",
    desc: "Kami membangun teknologi yang beradaptasi dengan kebutuhan studio foto modern, bukan sebaliknya.",
  },
  {
    title: "Kolaborasi jujur",
    desc: "Masukan langsung dari studio partner menjadi bahan utama pengembangan produk kami.",
  },
  {
    title: "Obsesi detail",
    desc: "Dari alur pembayaran sampai tampilan halaman booking, setiap bagian dirancang dengan teliti.",
  },
  {
    title: "Misi sosial",
    desc: "Kami percaya studio foto adalah bisnis keluarga. Kami membantu UMKM bertahan dan berkembang.",
  },
];

const TEAM_MEMBERS = [
  { name: "Achmad Fauzin", role: "Founder & Product Lead", bio: "12 tahun pengalaman backend development. Punya studio foto sendiri di Bandung." },
  { name: "Rina Sutrisno", role: "Co-Founder & Design", bio: "UX designer dari agensi branding. Peduli pada tipografi dan spacing." },
  { name: "Budi Santoso", role: "Engineering Lead", bio: "Spesialis DevOps dan infrastruktur." },
  { name: "Siti Nurhaliza", role: "Customer Success", bio: "Mantan project manager di studio foto. Paham kebutuhan klien dari dalam." },
];

const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

export default function TentangPage() {
  return (
    <>
      <section className="pb-12 pt-16 sm:pt-24">
        <Container size="lg">
          <Reveal className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Tentang kami</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-ink text-balance sm:text-5xl">
              Teknologi untuk studio foto yang lebih manusiawi.
            </h1>
            <p className="mt-5 text-lg text-muted text-pretty">
              AndStudio lahir dari pertanyaan sederhana: mengapa sistem untuk studio harus rumit dan jauh dari kebutuhan UMKM? Kami
              percaya setiap studio foto berhak punya sistem yang rapi, mudah dipakai, dan dibuat khusus untuk mereka.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="pb-20">
        <Container size="lg">
          <RevealGroup className="grid gap-5 md:grid-cols-2">
            <RevealItem className="rounded-card border border-line bg-surface p-7">
              <h2 className="text-sm font-medium uppercase tracking-[0.14em] text-muted">Misi</h2>
              <p className="mt-3 text-lg text-ink text-pretty">
                Membantu studio foto di Indonesia dengan teknologi yang mudah, aman, dan terjangkau, supaya mereka bisa fokus pada
                fotografi, bukan administrasi.
              </p>
            </RevealItem>
            <RevealItem className="rounded-card border border-line bg-surface p-7">
              <h2 className="text-sm font-medium uppercase tracking-[0.14em] text-muted">Visi</h2>
              <p className="mt-3 text-lg text-ink text-pretty">
                Menjadi sistem manajemen studio foto yang paling dipercaya, dengan kualitas setara produk internasional dan tetap
                memahami konteks UMKM Indonesia.
              </p>
            </RevealItem>
          </RevealGroup>
        </Container>
      </section>

      <Section tone="raised">
        <Container size="lg">
          <SectionHeading eyebrow="Nilai" title="Prinsip yang memandu keputusan kami." />
          <RevealGroup className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_VALUES.map((v, i) => (
              <RevealItem key={v.title}>
                <span className="font-mono text-sm tabular-nums text-accent">0{i + 1}</span>
                <h3 className="mt-3 font-medium text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{v.desc}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </Section>

      <Section>
        <Container size="lg" className="grid gap-10 md:grid-cols-[200px_1fr]">
          <Reveal>
            <p className="font-mono text-sm text-accent">2024</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Awal mula</h2>
          </Reveal>
          <Reveal className="max-w-2xl text-lg leading-relaxed text-muted">
            <p>
              Dimulai dari masalah pribadi: teman fotografer kewalahan mengelola reservasi secara manual. Jadwal bentrok, bukti
              transfer tercecer di chat, dan link hasil foto dikirim satu per satu. AndStudio dibuat untuk merapikan semua itu dalam
              satu sistem.
            </p>
          </Reveal>
        </Container>
      </Section>

      <Section tone="raised">
        <Container size="lg">
          <SectionHeading eyebrow="Tim" title="Orang di balik AndStudio." />
          <RevealGroup className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_MEMBERS.map((m) => (
              <RevealItem key={m.name} className="rounded-card border border-line bg-canvas p-6">
                <span aria-hidden className="grid size-11 place-items-center rounded-full bg-surface-2 text-sm font-semibold text-ink">
                  {initials(m.name)}
                </span>
                <h3 className="mt-4 font-medium text-ink">{m.name}</h3>
                <p className="text-sm text-accent">{m.role}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{m.bio}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </Section>

      <Section>
        <Container size="md" className="text-center">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-ink text-balance">Siap mencoba AndStudio?</h2>
            <p className="mx-auto mt-3 max-w-lg text-muted">Trial 14 hari dengan semua fitur. Tidak perlu kartu kredit.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/daftar" size="lg">
                Mulai Trial 14 Hari
              </Button>
              <Button href="/pricing" size="lg" variant="secondary">
                Lihat harga
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
