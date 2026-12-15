import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import { AppRoutes } from '../App';
import { SplashScreen } from '../components/SplashScreen';
import { OnboardingFlow } from '../components/OnboardingFlow';
import { DESTINATIONS, getDestinationBySlug } from '../services/dataService';
import { getDestinationQuiz } from '../services/quizService';

function renderApp(initialRoute = '/') {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </MemoryRouter>,
  );
}

describe('NUSANIMATOUR v2.0 Acceptance Flows & New Additions', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('AT-01 / AT-02 / AT-28: renders Home with desktop nav, 5-tab mobile bottom nav, and hamburger mobile drawer', async () => {
    const user = userEvent.setup();
    renderApp('/');

    expect(
      screen.getByRole('heading', {
        name: /Eksplorasi Pariwisata Indonesia Melalui Peta 3D/i,
      }),
    ).toBeInTheDocument();

    const desktopNav = screen.getByRole('navigation', { name: 'Navigasi Utama' });
    ['Home', 'Explore', 'Destinasi', 'Quest', 'Events', 'QR Code', 'Profile'].forEach((label) => {
      expect(within(desktopNav).getByRole('link', { name: label })).toBeInTheDocument();
    });

    const mobileNav = screen.getByRole('navigation', { name: 'Navigasi Bawah Mobile' });
    ['Home', 'Destinasi', 'Quest', 'Profile'].forEach((label) => {
      expect(within(mobileNav).getByRole('link', { name: label })).toBeInTheDocument();
    });
    const quickActionBtn = within(mobileNav).getByRole('button', {
      name: /Buka Quick Action/i,
    });
    expect(quickActionBtn).toBeInTheDocument();

    // SaaS Dashboard Stats tabs, 2-column feature cards, and Recent Activity on Home
    expect(screen.getByRole('tab', { name: /Stats/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Katalog/i }));
    expect(screen.getByText(/Katalog Destinasi & Event Nusantara/i)).toBeInTheDocument();
    expect(screen.getByText('FITUR UTAMA')).toBeInTheDocument();
    expect(screen.getByText('AKTIVITAS & MISI')).toBeInTheDocument();

    // Quick Action sheet opens cleanly with existing features only
    await user.click(quickActionBtn);
    const quickDialog = screen.getByRole('dialog', {
      name: /Aksi Cepat NUSANIMATOUR/i,
    });
    expect(within(quickDialog).getByRole('link', { name: /Pindai QR Lokasi/i })).toBeInTheDocument();
    await user.click(within(quickDialog).getByRole('button', { name: /Tutup aksi cepat/i }));
    expect(screen.queryByRole('dialog', { name: /Aksi Cepat NUSANIMATOUR/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Buka menu navigasi mobile/i }));
    const drawer = screen.getByRole('dialog', { name: /Menu Navigasi Lengkap/i });
    expect(within(drawer).getByRole('link', { name: /Profile Penjelajah/i })).toBeInTheDocument();
    await user.click(within(drawer).getByRole('button', { name: /Tutup menu navigasi/i }));
    expect(screen.queryByRole('dialog', { name: /Menu Navigasi Lengkap/i })).not.toBeInTheDocument();

    // Landing Page supporting visual showcase & 6 non-boxy real island-shaped cards
    expect(
      screen.getByRole('heading', { name: /Galeri Visual Pesona Nusantara/i }),
    ).toBeInTheDocument();
    const islandShapes = document.querySelectorAll('[data-island-shape="true"]');
    expect(islandShapes).toHaveLength(6);
    ['sumatera', 'jawa', 'kalimantan', 'sulawesi', 'bali-nusa-tenggara', 'maluku-papua'].forEach(
      (id) => {
        const el = document.querySelector(`[data-region-id="${id}"]`);
        expect(el).toBeInTheDocument();
        expect(el?.closest('a')).toHaveClass('island-region-card');
        expect(el?.closest('a')).not.toHaveClass('card');
      },
    );
    // Featured events on Home keep empty photo slots for user photos
    expect(screen.getAllByText('Slot foto event kosong (belum diisi)')).toHaveLength(3);
  });

  it('AT-03 / AT-04 / AT-08 / AT-09 / AT-31* / AT-32* / AT-35*: Explore shows 30 direct labels/markers without opening island categories, supports filters & search', async () => {
    const user = userEvent.setup();
    renderApp('/explore');

    const mapRegion = screen.getByRole('region', {
      name: /Peta Kepulauan Indonesia 2D/i,
    });
    expect(mapRegion).toBeInTheDocument();

    expect(within(mapRegion).getByText('Danau Toba')).toBeInTheDocument();
    expect(within(mapRegion).getByText('Candi Borobudur')).toBeInTheDocument();
    expect(within(mapRegion).getByText('Raja Ampat')).toBeInTheDocument();

    const rajaLink = within(mapRegion).getByRole('link', { name: 'Raja Ampat' });
    expect(rajaLink).toHaveAttribute('href', '/destinasi/raja-ampat?source=map');

    await user.click(screen.getByRole('button', { name: 'Jawa' }));
    expect(screen.getByText(/Menampilkan 5 destinasi/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Semua \(30\)/i }));
    const searchInput = screen.getByRole('searchbox', { name: /Cari destinasi/i });
    await user.type(searchInput, 'Borobudur');
    expect(screen.getByText(/Menampilkan 1 destinasi/i)).toBeInTheDocument();
  });

  it('AT-10 through AT-18 / AT-23: Detail renders empty video slot + fallback, empty 10-slide photo carousel, location, and nearby exploration', async () => {
    const user = userEvent.setup();
    renderApp('/destinasi/raja-ampat');

    // Empty video slot ready for user video URL + fallback simulation
    const videoSection = screen.getByRole('region', {
      name: /Video Pembuka Destinasi Raja Ampat/i,
    });
    expect(within(videoSection).getByText('Slot Video Kosong')).toBeInTheDocument();
    expect(
      within(videoSection).getByText(/Slot Video Pembuka — Raja Ampat/i),
    ).toBeInTheDocument();

    await user.click(
      within(videoSection).getByRole('button', { name: /Simulasi Video Gagal/i }),
    );
    expect(
      within(videoSection).getByText(/Video gagal dimuat — Tampilan alternatif ditampilkan/i),
    ).toBeInTheDocument();
    await user.click(within(videoSection).getByRole('button', { name: /Muat Ulang Video/i }));
    expect(within(videoSection).getByText('Slot Video Kosong')).toBeInTheDocument();

    // Photo Carousel with 10 empty formatted slots
    const galleryHeading = screen.getByRole('heading', {
      name: /Galeri Foto Destinasi \(Carousel\)/i,
    });
    expect(galleryHeading).toBeInTheDocument();
    expect(screen.getByText('Slide 1 / 10')).toBeInTheDocument();
    expect(
      screen.getByText(/Slot Foto Carousel 1 dari 10 — Raja Ampat/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Foto berikutnya' }));
    expect(screen.getByText('Slide 2 / 10')).toBeInTheDocument();
    expect(
      screen.getByText(/Slot Foto Carousel 2 dari 10 — Raja Ampat/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Slot 10 (Kosong)' }));
    expect(screen.getByText('Slide 10 / 10')).toBeInTheDocument();
    expect(
      screen.getByText(/Slot Foto Carousel 10 dari 10 — Raja Ampat/i),
    ).toBeInTheDocument();
    expect(screen.getByText('image_gallery[9]')).toBeInTheDocument();

    // Location validation & Nearby sections remain visible
    expect(
      screen.getByRole('heading', { name: 'Lokasi Geografis & Navigasi' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Koordinat Valid • WGS-84/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Buka Navigasi/i })).toHaveAttribute(
      'href',
      expect.stringContaining('-0.5642,130.2706'),
    );
    expect(screen.getByRole('link', { name: /Petunjuk Rute/i })).toHaveAttribute(
      'href',
      expect.stringContaining('destination=-0.5642,130.2706'),
    );
    expect(screen.getByRole('button', { name: /Cek Peta OSM/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Eksplorasi Lanjutan/i }),
    ).toBeInTheDocument();
  });

  it('NEW ADD: Interactive Mascot Nusa helps users understand current page, Q&A, and guided tour', async () => {
    const user = userEvent.setup();
    renderApp('/explore');

    const openMascotBtn = screen.getByRole('button', {
      name: /Buka pemandu maskot interaktif Nusa/i,
    });
    await user.click(openMascotBtn);

    const dialog = screen.getByRole('dialog', {
      name: /Asisten Pemandu Maskot Nusa/i,
    });
    expect(within(dialog).getByText(/Panduan Explore Peta 3D/i)).toBeInTheDocument();
    expect(within(dialog).getByText('Mengamati 30 Titik')).toBeInTheDocument();

    // Step forward inside page guide and verify pose changes per point!
    await user.click(within(dialog).getByRole('button', { name: /Berikutnya/i }));
    expect(within(dialog).getByText('Menunjuk Marker & Label')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Berikutnya/i }));
    expect(within(dialog).getByText('Membaca Daftar Alternatif')).toBeInTheDocument();

    // Switch to Tanya Nusa Q&A tab and ask about empty photo/video format
    await user.click(within(dialog).getByRole('tab', { name: /Tanya Nusa/i }));
    await user.click(
      within(dialog).getByRole('button', {
        name: /Bagaimana cara mengisi foto & video yang masih kosong\?/i,
      }),
    );
    expect(within(dialog).getByText('Membaca Panduan JSON')).toBeInTheDocument();
    expect(
      within(dialog).getByText(/src\/data\/destinations\.json/i),
    ).toBeInTheDocument();

    // Switch to Tur Web tab and navigate to Home
    await user.click(within(dialog).getByRole('tab', { name: /Tur Web/i }));
    expect(within(dialog).getByText(/1\. Beranda \(Home\)/i)).toBeInTheDocument();
    expect(within(dialog).getByText('Menyapa Hangat')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Lanjut Tur/i }));
    expect(
      screen.getByRole('heading', { name: /Explore Peta 3D Indonesia/i }),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('Menunjuk Peta 3D')).toBeInTheDocument();
  });

  it('AT-19 through AT-22 / AT-30: QR Hub lists 30 QR codes, opens Raja Ampat, and handles unknown slug', async () => {
    const user = userEvent.setup();
    renderApp('/qr');

    expect(
      screen.getByRole('heading', { name: /Katalog QR Code Unik \(30 dari 30 Destinasi\)/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('https://nusanimatour.vercel.app/destinasi/raja-ampat'),
    ).toBeInTheDocument();

    // Test scanning full production Vercel QR URL via input & quick scan
    const qrUrlInput = screen.getByLabelText(/Uji Buka URL atau Slug Hasil Pindai QR/i);
    await user.click(qrUrlInput);
    await user.paste('https://nusanimatour.vercel.app/destinasi/raja-ampat');
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    expect(screen.getByRole('heading', { name: 'Raja Ampat' })).toBeInTheDocument();
    expect(screen.getByText(/Akses via QR Code/i)).toBeInTheDocument();

    renderApp('/destinasi/slug-tidak-dikenal');
    expect(screen.getByText(/Destinasi tidak ditemukan/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Kembali ke Explore/i }),
    ).toBeInTheDocument();
  });

  it('AT-24 / AT-25 / AT-27 / AT-34*: tracks exploration anti-duplication, completes Pesona Sumatera Quest, and shows Badge & Character Picker on Profile', async () => {
    const user = userEvent.setup();
    renderApp('/destinasi/danau-toba?source=qr');
    cleanup();
    renderApp('/destinasi/danau-toba?source=map');
    cleanup();
    renderApp('/destinasi/jam-gadang?source=map');
    cleanup();
    renderApp('/destinasi/pulau-weh?source=search');
    cleanup();

    renderApp('/quest');
    const summarySection = screen.getByRole('region', {
      name: /Ringkasan Level & XP Quest/i,
    });
    expect(within(summarySection).getByText('180 XP')).toBeInTheDocument();
    expect(screen.getAllByText('3 / 5').length).toBeGreaterThan(0);
    expect(screen.getByText(/Selesai \(\+180 XP\)/i)).toBeInTheDocument();
    cleanup();

    renderApp('/profile');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Pilih Karakter Penjelajah/i }));
    const charDialog = screen.getByRole('dialog');
    expect(
      within(charDialog).getByRole('heading', {
        name: /Pilih Karakter Penjelajah \(5 Pilihan\)/i,
      }),
    ).toBeInTheDocument();
    await user.click(
      within(charDialog).getByRole('button', { name: /Pilih karakter Sari Pesona/i }),
    );
    expect(within(charDialog).getByText(/Aktif: Sari Pesona/i)).toBeInTheDocument();
    await user.click(within(charDialog).getByRole('button', { name: 'Selesai' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Sari Pesona')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Paspor Jelajah 6 Wilayah Nusantara/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Riwayat Eksplorasi \(3\)/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Badge Pesona Sumatera')).toBeInTheDocument();
    expect(screen.getByText('Penjelajah Wilayah')).toBeInTheDocument();
    expect(screen.getByText(/Sumber: Pindai QR Code/i)).toBeInTheDocument();
  });

  it('AT-26 / AT-29: filters Events consistently and handles accessibility settings', async () => {
    const user = userEvent.setup();
    renderApp('/events');

    expect(
      screen.getByRole('heading', { name: /Event Discovery Nusantara/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Slot foto event kosong (belum diisi)')).toHaveLength(25);
    expect(screen.getAllByText(/Jadwal:/i)).toHaveLength(25);
    expect(screen.getAllByText(/Lokasi:/i)).toHaveLength(25);
    expect(screen.getAllByText(/Kawasan Wisata:/i)).toHaveLength(25);
    expect(screen.queryByText(/Tiket & Akses/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Simpan Event/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(/Data demonstrasi — bukan informasi event terverifikasi/i),
    ).toBeInTheDocument();

    // Filter curated 2027 upcoming events cleanly and open modal from title & photo slot
    await user.click(screen.getByRole('button', { name: 'Kalender Terkurasi 2027' }));
    expect(screen.getByText(/Menampilkan 13 dari 25 event terdaftar/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Festival Pesona Bau Nyale 2027/i }));
    const titleModal = screen.getByRole('dialog');
    expect(within(titleModal).getByText(/Tiket & Akses/i)).toBeInTheDocument();
    expect(within(titleModal).getByText(/Penyelenggara/i)).toBeInTheDocument();
    expect(within(titleModal).getByRole('button', { name: /Simpan Event/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tutup detail event' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: /Buka detail foto dan informasi Festival Pesona Bau Nyale 2027/i,
      }),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tutup detail event' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Semua Periode' }));

    await user.click(screen.getByRole('tab', { name: 'Dibatalkan' }));
    expect(screen.getByText(/Menampilkan 1 dari 25 event terdaftar/i)).toBeInTheDocument();

    // Check Destinasi catalog preserves empty photo slots alongside visual filter banner
    cleanup();
    renderApp('/destinasi');
    expect(
      screen.getByRole('heading', { name: /Daftar Destinasi Nusantara \(30\)/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Slot foto kosong (belum diisi)')).toHaveLength(30);

    cleanup();
    renderApp('/pengaturan');
    await user.selectOptions(
      screen.getByRole('combobox', { name: /Ukuran Teks/i }),
      'xlarge',
    );
    await user.selectOptions(
      screen.getByRole('combobox', { name: /Mode Kontras/i }),
      'high',
    );
    expect(document.documentElement.getAttribute('data-text-size')).toBe('xlarge');
    expect(document.documentElement.getAttribute('data-contrast')).toBe('high');
  }, 30000);

  it('uses distinct right-side scrollbars per page and resets scroll to top across Home, Explore, Destinasi, Quest, Events, Profile', async () => {
    const user = userEvent.setup();
    renderApp('/');

    const expectRouteScrollReset = (expectedRoute: string) => {
      const viewport = document.querySelector('.page-scroll-viewport') as HTMLDivElement | null;
      expect(viewport).not.toBeNull();
      expect(viewport?.getAttribute('data-page-route')).toBe(expectedRoute);
      expect(viewport?.scrollTop).toBe(0);
      if (viewport) {
        viewport.scrollTop = 420;
        expect(viewport.scrollTop).toBe(420);
      }
    };

    expectRouteScrollReset('home');

    const nav = screen.getByRole('navigation', { name: 'Navigasi Utama' });
    await user.click(within(nav).getByRole('link', { name: 'Explore' }));
    expectRouteScrollReset('explore');

    await user.click(within(nav).getByRole('link', { name: 'Destinasi' }));
    expectRouteScrollReset('destinasi');

    await user.click(within(nav).getByRole('link', { name: 'Quest' }));
    expectRouteScrollReset('quest');

    await user.click(within(nav).getByRole('link', { name: 'Events' }));
    expectRouteScrollReset('events');

    await user.click(within(nav).getByRole('link', { name: 'Profile' }));
    expectRouteScrollReset('profile');

    await user.click(within(nav).getByRole('link', { name: 'Home' }));
    expectRouteScrollReset('home');
  }, 30000);

  it('supports Kok Bisa education highlights, destination quiz XP + ranking, and QR vs object-scan revision info', async () => {
    const user = userEvent.setup();
    renderApp('/destinasi/danau-toba?source=qr');

    expect(
      screen.getByText(/Video Edukasi Animasi \(Gaya Kok Bisa\?\) • Scan QR/i),
    ).toBeInTheDocument();
    expect(screen.getByText('1. Sejarah')).toBeInTheDocument();
    expect(screen.getByText('2. Demografi & Masyarakat')).toBeInTheDocument();
    expect(screen.getByText('3. Informasi Lokasi')).toBeInTheDocument();

    // Complete all 10 quiz questions for Danau Toba
    const tobaDest = getDestinationBySlug('danau-toba')!;
    const tobaQuiz = getDestinationQuiz(tobaDest, DESTINATIONS);
    expect(tobaQuiz).toHaveLength(10);

    const quizSection = screen.getByRole('region', {
      name: /Kuis Edukasi Danau Toba/i,
    });
    for (let i = 0; i < tobaQuiz.length; i += 1) {
      const q = tobaQuiz[i];
      const correctOptionText = q.options[q.correctIndex];
      const optionBtns = within(quizSection).getAllByRole('button', { pressed: false });
      const targetBtn = optionBtns.find(
        (btn) => btn.querySelector('span:last-child')?.textContent?.trim() === correctOptionText,
      );
      expect(targetBtn).toBeDefined();
      await user.click(targetBtn!);
      await user.click(within(quizSection).getByRole('button', { name: 'Periksa Jawaban' }));
      await user.click(
        within(quizSection).getByRole('button', {
          name: i < tobaQuiz.length - 1 ? 'Soal Berikutnya' : 'Selesaikan Kuis',
        }),
      );
    }

    expect(
      within(quizSection).getByText(/Selamat! Misi Kuis Danau Toba Tuntas/i),
    ).toBeInTheDocument();

    await user.click(within(quizSection).getByRole('link', { name: /Lihat Medali & Peringkat/i }));
    expect(
      screen.getByRole('heading', { name: /Papan Skor & Peringkat Penjelajah/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Medali Juara Kuis')).toBeInTheDocument();
    const summarySection = screen.getByRole('region', {
      name: /Ringkasan Level & XP Quest/i,
    });
    expect(within(summarySection).getByText('60 XP')).toBeInTheDocument();
    expect(within(summarySection).getByText('1 Kuis Lulus')).toBeInTheDocument();

    cleanup();
    renderApp('/qr');
    expect(
      screen.getByRole('heading', {
        name: /Mengapa Scan QR di Lokasi \(Bukan Scan Objek\/Bangunan\)\?/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/1\. Keterbatasan Sinyal Internet Wisata/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Kompleksitas Database & Objek Mirip/i)).toBeInTheDocument();
  }, 25000);

  it('shows brief Splash loading screen then interactive 3-slide Onboarding flow cleanly', async () => {
    const user = userEvent.setup();
    let splashCompleted = false;
    render(<SplashScreen durationMs={120} onComplete={() => { splashCompleted = true; }} />);
    expect(screen.getByRole('status', { name: /Memuat aplikasi NUSANIMATOUR/i })).toBeInTheDocument();
    expect(screen.getByText('NUSANIMATOUR')).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 450));
    expect(splashCompleted).toBe(true);
    cleanup();

    let finished = false;
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppProvider>
          <OnboardingFlow
            onFinish={() => {
              finished = true;
            }}
          />
        </AppProvider>
      </MemoryRouter>,
    );

    const dialog = screen.getByRole('dialog', {
      name: /Onboarding Pengenalan NUSANIMATOUR/i,
    });
    expect(within(dialog).getByText('Raja Ampat')).toBeInTheDocument();

    // Slide 1 interactive island tap
    await user.click(within(dialog).getByRole('tab', { name: 'Jawa' }));
    expect(within(dialog).getByText('Candi Borobudur')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Lanjut/i }));

    // Slide 2 interactive QR simulation
    await user.click(within(dialog).getByRole('button', { name: /Uji Pindai QR/i }));
    await new Promise((r) => setTimeout(r, 600));
    expect(within(dialog).getByText(/QR Terpindai • Raja Ampat/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Lanjut/i }));

    // Slide 3 interactive character selector + enter app
    await user.click(within(dialog).getByRole('button', { name: /Sari/i }));
    expect(within(dialog).getByText(/Aktif: Sari Pesona/i)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Mulai Menjelajah/i }));
    await new Promise((r) => setTimeout(r, 340));
    expect(finished).toBe(true);
  });
});
