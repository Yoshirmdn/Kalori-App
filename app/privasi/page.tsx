import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import ThemeToggle from "@/components/fragments/ThemeToggle";

export const metadata: Metadata = {
  title: "Kebijakan Privasi - Kalori",
  description:
    "Data apa yang dikumpulkan Kalori, untuk apa dipakai, dan cara menghapusnya.",
};

const UPDATED = "3 Desember 2026";
const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-[24px] border border-line bg-card p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-muted [&_b]:text-fg [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-3 p-4 pb-10">
      <header className="flex items-center gap-3 py-2">
        <Link
          href="/"
          aria-label="Kembali"
          className="grid h-11 w-11 place-items-center rounded-full border border-line bg-card transition active:scale-95"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-semibold">Kebijakan Privasi</h1>
          <p className="text-xs text-muted">Terakhir diperbarui {UPDATED}</p>
        </div>
        <ThemeToggle />
      </header>

      <Section title="Ringkasan">
        <p>
          Kalori membantu memperkirakan kalori dan makro dari foto makanan.
          Karena aplikasi ini memproses data tubuh dan kebiasaan makan, yang
          termasuk data pribadi yang sensitif, kami hanya memakai datamu untuk
          menjalankan fitur aplikasi, tidak menjualnya, dan kamu bisa
          menghapusnya kapan saja.
        </p>
      </Section>

      <Section title="Data yang kami simpan">
        <ul>
          <li>
            <b>Akun:</b> nama, alamat email, foto profil, dan ID akun Google,
            dari proses masuk dengan Google.
          </li>
          <li>
            <b>Profil dan target:</b> jenis kelamin, usia, tinggi, berat,
            tingkat aktivitas, tujuan, serta target harian hasil perhitungan.
          </li>
          <li>
            <b>Catatan makan:</b> nama makanan, porsi, kalori, protein, lemak,
            karbo, waktu makan, dan tanggal.
          </li>
          <li>
            <b>Berat badan</b> yang kamu catat dari hari ke hari.
          </li>
          <li>
            <b>Pemakaian scan:</b> jumlah scan per hari, untuk membatasi
            penyalahgunaan.
          </li>
        </ul>
      </Section>

      <Section title="Foto makanan">
        <p>
          Foto dikompres di perangkatmu, lalu dikirim lewat server kami ke
          layanan <b>Gemini API milik Google</b> untuk dianalisis.{" "}
          <b>Kami tidak menyimpan fotonya</b> di basis data kami. Penanganan
          data oleh Google mengikuti ketentuan Google untuk layanan tersebut.
          Sebaiknya hanya memotret makanan, bukan wajah, dokumen, atau hal
          pribadi lainnya.
        </p>
      </Section>

      <Section title="Untuk apa data dipakai">
        <ul>
          <li>
            Menghitung target, menampilkan ringkasan harian, dan grafik
            progresmu.
          </li>
          <li>Menjaga keamanan akun dan mencegah penyalahgunaan layanan.</li>
        </ul>
        <p>
          Kami tidak memakai datamu untuk iklan dan tidak menjualnya kepada
          siapa pun.
        </p>
      </Section>

      <Section title="Cookie dan penyimpanan lokal">
        <ul>
          <li>
            <b>Cookie sesi</b> agar kamu tetap masuk (berlaku sekitar 7 hari)
            dan cookie sementara saat proses masuk dengan Google (sekitar 10
            menit).
          </li>
          <li>
            <b>Penyimpanan lokal di perangkat</b> untuk pilihan tema terang atau
            gelap dan penanda bahwa ajakan memasang aplikasi sudah kamu tutup.
          </li>
        </ul>
        <p>Kami tidak memakai cookie iklan atau pelacak pihak ketiga.</p>
      </Section>

      <Section title="Penyimpanan dan keamanan">
        <p>
          Datamu disimpan di basis data yang kami kelola pada penyedia hosting
          dan basis data pihak ketiga. Kami berupaya melindunginya, tetapi tidak
          ada sistem yang sepenuhnya bebas risiko. Data disimpan selama akunmu
          aktif dan dihapus permanen saat kamu menghapus akun.
        </p>
      </Section>

      <Section title="Pihak ketiga">
        <ul>
          <li>
            <b>Google:</b> untuk masuk dengan akun Google dan untuk analisis
            foto lewat Gemini API.
          </li>
          <li>
            <b>Penyedia hosting dan basis data:</b> untuk menjalankan aplikasi
            dan menyimpan data.
          </li>
        </ul>
      </Section>

      <Section title="Hak dan kendalimu">
        <ul>
          <li>
            <b>Hapus akun dan semua data:</b> menu{" "}
            <b>Akun → Hapus akun dan data</b>. Penghapusan bersifat permanen.
          </li>
          <li>
            <b>Koreksi:</b> ubah target di menu Akun, serta edit atau hapus
            catatan makan dan berat badan langsung di aplikasi.
          </li>
          <li>
            <b>Cabut izin Google:</b> lewat pengaturan akun Google kamu (bagian
            keamanan, aplikasi pihak ketiga).
          </li>
        </ul>
      </Section>

      <Section title="Bukan saran medis">
        <p>
          Hasil scan dan target kalori berupa perkiraan, bukan diagnosis atau
          pengganti saran dokter atau ahli gizi. Jika kamu punya kondisi
          kesehatan tertentu, sedang hamil atau menyusui, atau punya riwayat
          gangguan makan, konsultasikan dulu dengan tenaga kesehatan.
        </p>
      </Section>

      <Section title="Batas usia">
        <p>Aplikasi ini hanya untuk pengguna berusia 18 tahun ke atas.</p>
      </Section>

      <Section title="Perubahan kebijakan">
        <p>
          Jika kebijakan ini berubah, tanggal pembaruan di bagian atas halaman
          akan diperbarui. Untuk perubahan yang penting, kami akan memberi tahu
          lewat aplikasi.
        </p>
      </Section>

      <Section title="Hubungi kami">
        <p>
          Pertanyaan soal privasi atau permintaan terkait datamu:{" "}
          {CONTACT ? (
            <a
              href={`mailto:${CONTACT}`}
              className="font-medium text-fg underline"
            >
              {CONTACT}
            </a>
          ) : (
            "hubungi pengembang aplikasi."
          )}
        </p>
      </Section>
    </main>
  );
}
