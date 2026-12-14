"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError, resolveMediaUrl } from "@/lib/api";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Clock, Users, Wallet } from "lucide-react";
import { Skeleton } from "@/components/Skeleton";
import { PhotoCarousel } from "@/components/PhotoCarousel";
import { BookingWizard, type BookingForm, type Slot } from "@/components/booking/BookingWizard";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { StateMessage } from "@/components/ui/StateMessage";
import { cn } from "@/components/ui/cn";
import { placeholderFor } from "@/lib/placeholder";
import { rupiah } from "@/lib/format";
import { categoryLabel } from "@/lib/labels";
import { useStudioChrome } from "@/context/StudioChromeContext";

export default function PackageView({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setStudio } = useStudioChrome();
  // Di HP wizard tampil layar penuh; di desktop selalu tampil di kolom kanan.
  const [wizardOpen, setWizardOpen] = useState(false);

  const [data, setData] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<BookingForm>({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    payment_option: "dp",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Muat detail paket dari API.
  useEffect(() => {
    api
      .getPackage(slug, id)
      .then((res: any) => setData(res.data))
      .catch(() => setError("Gagal memuat detail paket"));
  }, [slug, id]);

  // Group slot per tanggal
  const slotsByDate = useMemo(() => {
    const out: Record<string, Slot[]> = {};
    if (data?.availableSlots) {
      Object.entries(data.availableSlots as Record<string, Slot[]>).forEach(
        ([date, slots]) => {
          out[date] = slots;
        }
      );
    }
    return out;
  }, [data]);

  const galleryImages = useMemo(() => {
    const photos = data?.package?.photos || [];
    const packageName = data?.package?.name || "Foto paket";
    const list = photos
      .map((p: any, i: number) => ({
        src: resolveMediaUrl(p.photo_url) || "",
        alt: packageName,
        fallback: placeholderFor(`${id}-${i}`, "package", data?.package?.category),
      }))
      .filter((p: { src: string }) => p.src);
    return list.length
      ? list
      : [{ src: placeholderFor(id, "package", data?.package?.category), alt: `Contoh foto (bukan foto ${packageName})` }];
  }, [data, id]);

  // Nama studio di header pelanggan (respons paket tidak memuat nama studio).
  useEffect(() => {
    let alive = true;
    api
      .getStudio(slug)
      .then((res: any) => {
        if (alive && res?.data?.tenant?.name) setStudio({ name: res.data.tenant.name, slug });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [slug, setStudio]);

  const dates = useMemo(() => Object.keys(slotsByDate).sort(), [slotsByDate]);

  const isMobile = () => typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;

  const openWizard = useCallback(() => {
    if (!isMobile()) {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    // Entri riwayat supaya tombol kembali perangkat menutup wizard, bukan meninggalkan halaman.
    window.history.pushState({ wizard: true }, "");
    setWizardOpen(true);
  }, []);

  const closeWizard = useCallback(() => {
    if (window.history.state?.wizard) window.history.back();
    else setWizardOpen(false);
  }, []);

  useEffect(() => {
    // Ikuti entri riwayat: kembali menutup, maju ke entri wizard membuka lagi.
    const onPop = () => setWizardOpen(!!window.history.state?.wizard);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Dialog layar penuh di HP: fokus masuk ke dialog, Tab berputar di dalam, Escape menutup.
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!wizardOpen) return;
    const el = dialogRef.current;
    if (!el) return;
    const returnTo = document.activeElement as HTMLElement | null;
    el.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeWizard();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll<HTMLElement>("a[href],button:not([disabled]),input,select,textarea,[tabindex='0']")].filter(
        (n) => n.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (!el.contains(document.activeElement) || document.activeElement === el) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnTo?.focus?.();
    };
  }, [wizardOpen, closeWizard]);

  // Tautan "Booking" dari halaman studio membawa ?booking=1.
  useEffect(() => {
    if (data && searchParams.get("booking") === "1" && isMobile()) openWizard();
    // hanya saat data pertama kali siap
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(data)]);

  // Kunci scroll halaman saat wizard layar penuh terbuka.
  useEffect(() => {
    if (!wizardOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [wizardOpen]);

  // Bar harga di bawah (HP) memberi tahu tombol "kembali ke atas" supaya menyingkir.
  useEffect(() => {
    if (!data) return;
    document.body.setAttribute("data-bottom-bar", "");
    return () => document.body.removeAttribute("data-bottom-bar");
  }, [data]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;

    setLoading(true);
    setError(null);

    try {
      const res = await api.createBooking(slug, id, {
        ...formData,
        booking_slot_id: selectedSlot.id,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.replace(`/pesanan/${res.data.booking_code}`);
        }, 1200);
      }
    } catch (err: any) {
      if (err instanceof ApiError && err.status === 409) {
        // Jam keburu diambil orang lain: muat ulang jam kosong, kembali ke langkah pilih jam.
        setSelectedSlot(null);
        setStep(2);
        setError(err.message);
        setLoading(false);
        api
          .getPackage(slug, id)
          .then((res: any) => setData(res.data))
          .catch(() => setError("Jam ini sudah dipesan. Muat ulang halaman untuk melihat jam terbaru."));
        return;
      }
      setError(err.message || "Gagal membuat booking");
      setLoading(false);
    }
  };



  if (error && !data) {
    return (
      <StateMessage
        icon={AlertCircle}
        title="Paket tidak dapat dimuat"
        description={error}
        actions={<Button href={`/studio/${slug}`}>Kembali ke katalog</Button>}
      />
    );
  }

  if (!data) {
    return (
      <Container size="lg" className="py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
          <Skeleton className="aspect-[4/3] w-full rounded-card" />
          <Skeleton className="h-96 w-full rounded-card" />
        </div>
      </Container>
    );
  }

  const pkg = data.package;
  const price = Number(pkg.price);

  const facts = [
    { icon: Clock, label: "Durasi", value: `${pkg.duration_minutes} menit` },
    { icon: Users, label: "Kapasitas", value: `Maks ${pkg.max_persons} orang` },
    { icon: Wallet, label: "Bayar sebagian", value: rupiah(Math.round(price * 0.3)) },
  ];

  const wizard = (
    <BookingWizard
      packageName={pkg.name}
      price={price}
      dates={dates}
      slotsByDate={slotsByDate}
      selectedDate={selectedDate}
      onSelectDate={(d) => {
        setSelectedDate(d);
        setSelectedSlot(null);
      }}
      selectedSlot={selectedSlot}
      onSelectSlot={(slot) => {
        setSelectedSlot(slot);
        setError(null);
      }}
      form={formData}
      setForm={setFormData}
      step={step}
      setStep={setStep}
      loading={loading}
      error={error}
      success={success}
      onSubmit={handleSubmit}
      onClose={closeWizard}
    />
  );

  return (
    <>
      <Container size="lg" className="pb-28 pt-6 lg:pb-16">
        <Link href={`/studio/${slug}`} className="mb-5 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> Semua paket studio
        </Link>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-10">
          <div className="min-w-0 space-y-6">
            <PhotoCarousel images={galleryImages} label={`Foto ${pkg.name}`} priority />

            <div>
              {pkg.category && <p className="text-sm font-medium text-muted">{categoryLabel(pkg.category)}</p>}
              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{pkg.name}</h1>
              {pkg.description && <p className="mt-2 max-w-prose text-base leading-relaxed text-muted">{pkg.description}</p>}
            </div>

            <dl className="grid grid-cols-3 divide-x divide-line rounded-card border border-line bg-surface">
              {facts.map((f) => (
                <div key={f.label} className="space-y-1 p-3 sm:p-4">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <f.icon className="size-3.5 shrink-0" aria-hidden /> {f.label}
                  </dt>
                  <dd className="text-sm font-semibold tabular-nums text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Desktop: wizard di kolom kanan. HP: layar penuh saat dibuka. */}
          <div
            id="booking"
            ref={dialogRef}
            tabIndex={wizardOpen ? -1 : undefined}
            role={wizardOpen ? "dialog" : undefined}
            aria-modal={wizardOpen || undefined}
            aria-label={wizardOpen ? `Booking ${pkg.name}` : undefined}
            className={cn(
              "min-w-0 scroll-mt-20 flex-col bg-surface lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100dvh-6rem)] lg:overflow-hidden lg:rounded-card lg:border lg:border-line focus:outline-none",
              wizardOpen ? "fixed inset-0 z-[60] flex" : "hidden",
            )}
          >
            <div className="hidden items-end justify-between gap-4 border-b border-line px-5 py-4 lg:flex">
              <div>
                <span className="block text-xs text-muted">Harga paket</span>
                <span className="text-2xl font-bold tabular-nums text-ink">{rupiah(price)}</span>
              </div>
            </div>
            {wizard}
          </div>
        </div>
      </Container>

      {/* Bar bawah HP */}
      {!wizardOpen && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface lg:hidden">
          <Container className="flex items-center justify-between gap-4 py-3">
            <div>
              <span className="block text-xs text-muted">Harga paket</span>
              <span className="text-lg font-bold tabular-nums text-ink">{rupiah(price)}</span>
            </div>
            <Button onClick={openWizard} size="lg">
              Booking
            </Button>
          </Container>
        </div>
      )}
    </>
  );
}
