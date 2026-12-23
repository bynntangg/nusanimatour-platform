import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider } from '../context/AppContext';
import App, { AppRoutes } from '../App';
import { SplashScreen } from '../components/SplashScreen';
import { OnboardingFlow } from '../components/OnboardingFlow';
import { DestinationVideoPlayer } from '../components/DestinationVideoPlayer';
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
    ['Home', 'Explore', 'Destinasi', 'Quest', 'Events', 'QR Code'].forEach((label) => {
      expect(within(desktopNav).getByRole('link', { name: label })).toBeInTheDocument();
    });
    expect(within(desktopNav).queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();

    const mobileNav = screen.getByRole('navigation', { name: 'Navigasi Bawah Mobile' });
    ['Home', 'Destinasi', 'Quest', 'Profile'].forEach((label) => {
      expect(within(mobileNav).getByRole('link', { name: label })).toBeInTheDocument();
    });
    const langSwitchBtn = within(mobileNav).getByRole('button', {
      name: /Ubah Bahasa/i,
    });
    expect(langSwitchBtn).toBeInTheDocument();

    // SaaS Dashboard Stats tabs, 2-column feature cards, and Recent Activity on Home
    expect(screen.getByRole('tab', { name: /Stats/i })).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Katalog/i }));
    expect(screen.getByText(/Katalog Destinasi & Event Nusantara/i)).toBeInTheDocument();
    expect(screen.getByText('FITUR UTAMA')).toBeInTheDocument();
    expect(screen.getByText('AKTIVITAS & MISI')).toBeInTheDocument();

    // Center mobile Language Switcher button opens 6-language modal cleanly
    await user.click(langSwitchBtn);
    const langDialog = screen.getByRole('dialog', {
      name: /Pilih Bahasa/i,
    });
    expect(within(langDialog).getByText('English')).toBeInTheDocument();
    expect(within(langDialog).getByText('日本語')).toBeInTheDocument();
    await user.click(within(langDialog).getByRole('button', { name: /Tutup Pilihan Bahasa/i }));
    expect(screen.queryByRole('dialog', { name: /Pilih Bahasa/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Buka menu navigasi mobile/i }));
    const drawer = screen.getByRole('dialog', { name: /Menu Navigasi Lengkap/i });
    expect(within(drawer).getByRole('link', { name: /Profile Penjelajah/i })).toBeInTheDocument();
    await user.click(within(drawer).getByRole('button', { name: /Tutup menu navigasi/i }));
    expect(screen.queryByRole('dialog', { name: /Menu Navigasi Lengkap/i })).not.toBeInTheDocument();

    // Home keeps 6 non-boxy real island-shaped cards while removing Galeri Visual Pesona
    expect(
      screen.queryByRole('heading', { name: /Galeri Visual Pesona/i }),
    ).not.toBeInTheDocument();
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
    // Home browser bar hides raw URL text & featured events render explanation without empty photo slots
    expect(screen.queryByText(/https:\/\/nusanimatour\.vercel\.app/i)).not.toBeInTheDocument();
    expect(screen.getByText(/NUSANIMATOUR • PETA 3D & QR/i)).toBeInTheDocument();
    expect(screen.queryByText('Slot foto event kosong (belum diisi)')).not.toBeInTheDocument();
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
    const destSelect = screen.getByLabelText('Pilih destinasi eksplorasi') as HTMLSelectElement;
    expect(destSelect.options).toHaveLength(5);

    await user.click(screen.getByRole('button', { name: /Semua \(30\)/i }));
    const searchInput = screen.getByRole('searchbox', { name: /Cari destinasi/i });
    await user.type(searchInput, 'Borobudur');
    expect(screen.getByText(/Menampilkan 1 destinasi/i)).toBeInTheDocument();
    expect(destSelect.options).toHaveLength(1);
    expect(screen.getByRole('link', { name: /Buka Candi Borobudur/i })).toHaveAttribute(
      'href',
      '/destinasi/candi-borobudur?source=search',
    );
  });

  it('AT-10 through AT-18 / AT-23: Detail removes script summary, supports Animasi slot + fallback, visit upload, empty 10-slide carousel, location, and nearby', async () => {
    const user = userEvent.setup();
    renderApp('/destinasi/raja-ampat');

    // Empty animation slot ready for user animation URL + fallback simulation, without Ringkasan Naskah section
    const animSection = screen.getByRole('region', {
      name: /Animasi Pembuka Destinasi Raja Ampat/i,
    });
    expect(within(animSection).getByText('Slot Animasi Kosong')).toBeInTheDocument();
    expect(
      within(animSection).getByText(/Slot Animasi Pembuka — Raja Ampat/i),
    ).toBeInTheDocument();
    expect(within(animSection).queryByText(/Ringkasan Naskah/i)).not.toBeInTheDocument();
    expect(within(animSection).queryByText(/Naskah \/ Transkrip/i)).not.toBeInTheDocument();
    expect(within(animSection).queryByRole('button', { name: /Putar Animasi/i })).not.toBeInTheDocument();
    expect(within(animSection).queryByRole('button', { name: /Matikan Suara|Aktifkan Suara/i })).not.toBeInTheDocument();
    expect(within(animSection).queryByRole('button', { name: /Layar Penuh/i })).not.toBeInTheDocument();
    expect(within(animSection).queryByRole('button', { name: /Simulasi Animasi Gagal/i })).not.toBeInTheDocument();

    // When a real video animation URL is present, no obstructing overlay renders on top of <video>, and native onError fallback works
    const rajaDest = getDestinationBySlug('raja-ampat')!;
    const playerUnmount = render(
      <MemoryRouter>
        <AppProvider>
          <DestinationVideoPlayer destination={rajaDest} customAnimationUrl="/sample-anim.mp4" />
        </AppProvider>
      </MemoryRouter>,
    );
    const activePlayer = playerUnmount.container.querySelector('#animasi-destinasi')!;
    const activeVideo = activePlayer.querySelector('video')!;
    expect(activeVideo).toHaveAttribute('src', '/sample-anim.mp4');
    expect(within(activePlayer as HTMLElement).queryByText('RAJA AMPAT')).not.toBeInTheDocument();
    expect(
      within(activePlayer as HTMLElement).queryByText(/Ketuk: Aktifkan Suara|Suara Aktif/i),
    ).not.toBeInTheDocument();
    fireEvent.error(activeVideo);
    expect(
      within(activePlayer as HTMLElement).getByText(/Animasi gagal dimuat — Tampilan alternatif ditampilkan/i),
    ).toBeInTheDocument();
    await user.click(
      within(activePlayer as HTMLElement).getByRole('button', { name: /Muat Ulang Animasi/i }),
    );
    expect(activePlayer.querySelector('video')).toHaveAttribute('src', '/sample-anim.mp4');
    playerUnmount.unmount();

    // Photo Gallery with 10 empty formatted slots initially, without (Carousel) label or caption/Perbesar bar
    const galleryHeading = screen.getByRole('heading', {
      name: /^Galeri Foto Destinasi$/i,
    });
    expect(galleryHeading).toBeInTheDocument();
    const galleryRegion = galleryHeading.closest('section')!;
    expect(galleryRegion.querySelector('.carousel-caption-bar')).toBeNull();
    expect(within(galleryRegion).queryByRole('button', { name: /Perbesar/i })).not.toBeInTheDocument();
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

    // Visitor upload feature works & rewards +20 XP on first destination memory
    const uploadSection = screen.getByRole('region', {
      name: /Unggah Gambar & Animasi Kunjungan/i,
    });
    const fileInput = within(uploadSection).getByLabelText(/Pilih Berkas Gambar \/ Animasi/i);
    const captionInput = within(uploadSection).getByLabelText(/Catatan Kunjungan/i);
    const sampleFile = new File(['dummy-png'], 'piaynemo.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [sampleFile] } });
    await user.type(captionInput, 'Sunrise di Piaynemo');
    await user.click(within(uploadSection).getByRole('button', { name: /Unggah Momen Kunjungan/i }));
    await waitFor(() =>
      expect(
        within(uploadSection).getByText(/Berhasil mengunggah momen Raja Ampat/i),
      ).toBeInTheDocument(),
    );
    expect(within(uploadSection).getByText('Sunrise di Piaynemo')).toBeInTheDocument();
    expect(within(uploadSection).getByText('1 Unggahan')).toBeInTheDocument();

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

    // Switch to Tanya Nusa Q&A tab and ask about empty photo/animation upload
    await user.click(within(dialog).getByRole('tab', { name: /Tanya Nusa/i }));
    await user.click(
      within(dialog).getByRole('button', {
        name: /Bagaimana cara mengisi foto & animasi yang masih kosong\?/i,
      }),
    );
    expect(within(dialog).getByText('Membaca Panduan Unggahan')).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Unggah Gambar & Animasi Kunjungan/i),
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
    expect(document.querySelectorAll('.qr-url-pill')).toHaveLength(0);
    expect(
      screen.queryByText(/^https:\/\/nusanimatour\.vercel\.app\/destinasi\//i),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Unduh JPG/i })).toHaveLength(30);
    expect(screen.queryByRole('button', { name: /Unduh SVG/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Tautan uji lokal/i)).not.toBeInTheDocument();
    const simButtons = screen.getAllByRole('button', { name: /Simulasi Pindai QR/i });
    expect(simButtons).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /Uji QR Tidak Dikenal/i })).not.toBeInTheDocument();

    // Test scanning full production Vercel QR URL via input & quick scan
    const qrUrlInput = screen.getByLabelText(/Uji Buka URL atau Slug Hasil Pindai QR/i);
    await user.click(qrUrlInput);
    await user.paste('https://nusanimatour.vercel.app/destinasi/raja-ampat');
    await user.click(screen.getByRole('button', { name: 'Buka' }));
    expect(screen.getByRole('heading', { name: 'Raja Ampat' })).toBeInTheDocument();
    expect(screen.getByText(/Akses via QR Code/i)).toBeInTheDocument();
    const fsDialog = screen.getByRole('dialog', { name: /Tampilan Penuh Animasi Raja Ampat/i });
    expect(fsDialog).toBeInTheDocument();
    await user.click(within(fsDialog).getByRole('button', { name: /Tutup & Lihat Detail Destinasi/i }));
    expect(screen.queryByRole('dialog', { name: /Tampilan Penuh Animasi Raja Ampat/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Raja Ampat' })).toBeInTheDocument();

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
    expect(screen.queryByText('Slot foto event kosong (belum diisi)')).not.toBeInTheDocument();
    expect(screen.getAllByText(/Jadwal:/i)).toHaveLength(25);
    expect(screen.getAllByText(/Lokasi:/i)).toHaveLength(25);
    expect(screen.getAllByText(/Kawasan Wisata:/i)).toHaveLength(25);
    expect(screen.queryByText(/Tiket & Akses/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Simpan Event/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(/Data demonstrasi — bukan informasi event terverifikasi/i),
    ).toBeInTheDocument();

    // Removed status & period filter pill bars should not render
    expect(screen.queryByRole('tab', { name: 'Semua Status' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Dibatalkan' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Semua Periode' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Kalender Terkurasi 2027' })).not.toBeInTheDocument();

    // Open event modal from title & Detail Event button
    await user.click(screen.getByRole('button', { name: /^Festival Pesona Bau Nyale 2027/i }));
    const titleModal = screen.getByRole('dialog');
    expect(within(titleModal).getByText(/Tiket & Akses/i)).toBeInTheDocument();
    expect(within(titleModal).getByText(/Penyelenggara/i)).toBeInTheDocument();
    expect(within(titleModal).getByRole('button', { name: /Simpan Event/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tutup detail event' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: /Buka detail informasi Festival Pesona Bau Nyale 2027/i,
      }),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tutup detail event' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Verify search filter works cleanly without status/period pills
    const eventSearch = screen.getByRole('searchbox');
    await user.type(eventSearch, 'Bau Nyale');
    expect(screen.getByText(/Menampilkan 1 dari 25 event terdaftar/i)).toBeInTheDocument();

    // Check Destinasi header removes (30) while catalog preserves empty photo slots for unpopulated destinations & renders configured thumbnails cleanly
    cleanup();
    renderApp('/destinasi');
    expect(
      screen.getByRole('heading', { name: /^Daftar Destinasi Nusantara$/i }),
    ).toBeInTheDocument();
    const expectedEmptyDestCount = DESTINATIONS.filter(
      (d) => !d.thumbnail_url.trim() && !d.image_gallery.some((g) => g.url.trim()),
    ).length;
    expect(screen.queryAllByText('Slot foto kosong (belum diisi)')).toHaveLength(
      expectedEmptyDestCount,
    );
    expect(
      screen.getByAltText(/Foto destinasi Danau Toba di Sumatera Utara/i),
    ).toBeInTheDocument();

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

    const mobileBottomNav = screen.getByRole('navigation', { name: 'Navigasi Bawah Mobile' });
    await user.click(within(mobileBottomNav).getByRole('link', { name: 'Profile' }));
    expectRouteScrollReset('profile');

    await user.click(within(nav).getByRole('link', { name: 'Home' }));
    expectRouteScrollReset('home');
  }, 30000);

  it('supports Kok Bisa education highlights and destination quiz XP + ranking without removed QR info card', async () => {
    const user = userEvent.setup();
    renderApp('/destinasi/danau-toba?source=qr');

    // Close fullscreen animation overlay cleanly inside detail section
    const tobaFs = screen.getByRole('dialog', { name: /Tampilan Penuh Animasi Danau Toba/i });
    await user.click(within(tobaFs).getByRole('button', { name: /Tutup & Lihat Detail Destinasi/i }));

    expect(
      screen.getByText(/Animasi Edukasi • Scan QR/i),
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
      screen.queryByRole('heading', {
        name: /Mengapa Scan QR di Lokasi \(Bukan Scan Objek\/Bangunan\)\?/i,
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/1\. Keterbatasan Sinyal Internet Wisata/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/2\. Kompleksitas Database & Objek Mirip/i)).not.toBeInTheDocument();
  }, 25000);

  it('shows brief Splash loading screen then interactive 3-slide Onboarding flow cleanly', async () => {
    const user = userEvent.setup();
    let splashCompleted = false;
    render(<SplashScreen durationMs={120} onComplete={() => { splashCompleted = true; }} />);
    expect(screen.getByRole('status', { name: /Memuat aplikasi NUSANIMATOUR/i })).toBeInTheDocument();
    expect(screen.getByText('NUSANIMATOUR')).toBeInTheDocument();
    await waitFor(
      () => {
        expect(splashCompleted).toBe(true);
      },
      { timeout: 2500 },
    );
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

    // Onboarding renders compact language <select> box cleanly
    const onbLangSelect = within(dialog).getByRole('combobox', {
      name: /Ubah Bahasa/i,
    });
    await user.selectOptions(onbLangSelect, 'en');
    expect(within(dialog).getByRole('button', { name: /Skip/i })).toBeInTheDocument();
    await user.selectOptions(onbLangSelect, 'id');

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

  it('starts from 0 with clean history and executes Loading -> Onboarding -> Fullscreen Animasi -> Detail on QR URL scan', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'nusanimatour_prototype_v2',
      JSON.stringify({ user: { total_xp: 999 } }),
    );
    renderApp('/profile');
    expect(screen.getByText('0 XP • Lv.1')).toBeInTheDocument();
    expect(screen.getByText(/Riwayat Eksplorasi \(0\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Kenangan Kunjungan Diunggah \(0\)/i)).toBeInTheDocument();
    expect(window.localStorage.getItem('nusanimatour_prototype_v2')).toBeNull();
    cleanup();

    window.history.pushState({}, '', '/destinasi/raja-ampat?source=qr');
    render(<App />);

    // 1. Loading Screen appears first
    expect(screen.getByRole('status', { name: /Memuat aplikasi NUSANIMATOUR/i })).toBeInTheDocument();

    // 2. Automatically transitions to Onboarding after splash loading completes
    const onboarding = await screen.findByRole(
      'dialog',
      { name: /Onboarding Pengenalan NUSANIMATOUR/i },
      { timeout: 3500 },
    );
    await user.click(within(onboarding).getByRole('button', { name: /Lewati/i }));

    // 3. Opens Fullscreen Animation directly once Onboarding finishes
    const fullscreenAnim = await screen.findByRole(
      'dialog',
      { name: /Tampilan Penuh Animasi Raja Ampat/i },
      { timeout: 2500 },
    );
    expect(within(fullscreenAnim).getByText(/Animasi Edukasi Nusantara/i)).toBeInTheDocument();

    // 4. Closing Fullscreen keeps the user inside Destination Detail section
    await user.click(
      within(fullscreenAnim).getByRole('button', { name: /Tutup & Lihat Detail Destinasi/i }),
    );
    expect(
      screen.queryByRole('dialog', { name: /Tampilan Penuh Animasi Raja Ampat/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Animasi Pembuka Destinasi Raja Ampat/i }),
    ).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  }, 15000);

  it('automatically launches edge-to-edge fullscreen video after Loading -> Onboarding when scanning bare /destinasi/danau-toba QR URL without ?source=qr', async () => {
    const user = userEvent.setup();
    window.history.pushState({}, '', '/destinasi/danau-toba');
    render(<App />);

    // 1. Loading Screen appears first
    expect(screen.getByRole('status', { name: /Memuat aplikasi NUSANIMATOUR/i })).toBeInTheDocument();

    // 2. Transitions to Onboarding and completes via "Mulai Menjelajah"
    const onboarding = await screen.findByRole(
      'dialog',
      { name: /Onboarding Pengenalan NUSANIMATOUR/i },
      { timeout: 3500 },
    );
    await user.click(within(onboarding).getByRole('button', { name: /Lanjut/i }));
    await user.click(within(onboarding).getByRole('button', { name: /Lanjut/i }));
    await user.click(within(onboarding).getByRole('button', { name: /Mulai Menjelajah/i }));

    // 3. Automatically opens edge-to-edge landscape Fullscreen Video with sound active once Onboarding finishes
    const fullscreenVideoDialog = await screen.findByRole(
      'dialog',
      { name: /Tampilan Penuh Animasi Danau Toba/i },
      { timeout: 2500 },
    );
    expect(fullscreenVideoDialog).toHaveClass('is-video-mode');
    expect(fullscreenVideoDialog).toHaveClass('is-landscape-auto');
    // Strictly a single <video> element may be mounted during fullscreen so audio never doubles
    expect(document.querySelectorAll('video')).toHaveLength(1);
    const vid = fullscreenVideoDialog.querySelector('video.anim-fullscreen-video-edge') as HTMLVideoElement;
    expect(vid).toBeInTheDocument();
    expect(vid).toHaveAttribute('src', '/aset/video/danau-toba.mp4');
    expect(vid.muted).toBe(false);

    // Fullscreen HUD shows ONLY destination name/origin pill and Close & View Destination Detail button
    expect(within(fullscreenVideoDialog).getByText(/Danau Toba • Sumatera Utara/i)).toBeInTheDocument();
    const fsButtons = within(fullscreenVideoDialog).getAllByRole('button');
    expect(fsButtons).toHaveLength(1);
    expect(fsButtons[0]).toHaveTextContent(/Tutup & Lihat Detail Destinasi/i);

    // 4. Closing Fullscreen keeps user in Destination Detail section with QR source badge
    await user.click(
      within(fullscreenVideoDialog).getByRole('button', {
        name: /Tutup & Lihat Detail Destinasi/i,
      }),
    );
    expect(
      screen.queryByRole('dialog', { name: /Tampilan Penuh Animasi Danau Toba/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Animasi Pembuka Destinasi Danau Toba/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Akses via QR Code/i)).toBeInTheDocument();

    // 5. Clicking header back button from Destination Detail redirects directly to /destinasi even on fresh QR landing
    await user.click(
      screen.getByRole('button', { name: /Kembali ke halaman sebelumnya/i }),
    );
    expect(
      await screen.findByRole('heading', { name: /Daftar Destinasi Nusantara/i }),
    ).toBeInTheDocument();
    window.history.pushState({}, '', '/');
  }, 15000);

  it('supports Quest Arena Kuis flow with rich visual feedback on wrong, correct streak, and quiz completion', async () => {
    const user = userEvent.setup();
    renderApp('/quest');

    expect(
      screen.getByRole('heading', { name: /Arena Kuis Edukasi \(0\/30 Lulus\)/i }),
    ).toBeInTheDocument();

    // Verify quick chip selection and switch to Raja Ampat via Arena Kuis dropdown
    const jamGadangChip = screen.getByRole('button', { name: /Jam Gadang/i });
    await user.click(jamGadangChip);
    expect(jamGadangChip).toHaveAttribute('aria-pressed', 'true');
    await user.selectOptions(
      screen.getByLabelText('Pilih destinasi Arena Kuis'),
      'raja-ampat',
    );
    await user.click(screen.getByRole('button', { name: /Mulai Kuis • Raja Ampat/i }));

    const dialog = screen.getByRole('dialog', { name: /Arena Kuis Edukasi \(\+60 XP\)/i });
    const soundBtn = within(dialog).getByRole('button', { name: /Matikan efek suara kuis/i });
    expect(soundBtn).toHaveAttribute('aria-pressed', 'true');
    await user.click(soundBtn);
    expect(within(dialog).getByRole('button', { name: /Aktifkan efek suara kuis/i })).toHaveAttribute('aria-pressed', 'false');
    await user.click(within(dialog).getByRole('button', { name: /Aktifkan efek suara kuis/i }));
    const quiz = getDestinationQuiz(getDestinationBySlug('raja-ampat')!, DESTINATIONS);

    for (let i = 0; i < quiz.length; i += 1) {
      const q = quiz[i];
      const wrongIdx = (q.correctIndex + 1) % q.options.length;
      const pickedIdx = i === 0 ? wrongIdx : q.correctIndex;
      const pickedText = q.options[pickedIdx];
      const optionBtns = within(dialog).getAllByRole('button', { pressed: false });
      const btn = optionBtns.find(
        (b) => b.querySelector('span:last-child')?.textContent?.trim() === pickedText,
      );
      expect(btn).toBeDefined();
      await user.click(btn!);
      await user.click(within(dialog).getByRole('button', { name: 'Periksa Jawaban' }));

      if (i === 0) {
        // Wrong answer visual banner & clue badge
        expect(within(dialog).getByText(/Fakta Baru/i)).toBeInTheDocument();
        expect(within(dialog).getByText(/Belum Tepat — Jawaban benar:/i)).toBeInTheDocument();
      } else {
        // Correct answer visual banner (+ streak on 2+ consecutive answers)
        expect(within(dialog).getByText(/\+1 Poin Benar/i)).toBeInTheDocument();
        expect(within(dialog).getByText(/Jawaban Tepat!/i)).toBeInTheDocument();
        if (i >= 2) {
          expect(within(dialog).getAllByText(new RegExp(`Streak ${i}x Beruntun!`, 'i')).length).toBeGreaterThan(0);
        }
      }

      await user.click(
        within(dialog).getByRole('button', {
          name: i < quiz.length - 1 ? 'Soal Berikutnya' : 'Selesaikan Kuis',
        }),
      );
    }

    // Completion visual showcase: trophy, accuracy ring, +60 XP pill, and 10-question scorecard
    expect(within(dialog).getByText(/Kuis Tuntas!/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Selamat! Misi Kuis Raja Ampat Tuntas/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/\+60 XP Baru/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/90%/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Rincian 10 Soal/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/9 Benar • 1 Salah/i)).toBeInTheDocument();

    // Close modal and confirm Quest Arena Kuis reflects 1/30 Lulus & passed status
    await user.click(within(dialog).getByRole('button', { name: /Tutup arena kuis/i }));
    expect(
      screen.getByRole('heading', { name: /Arena Kuis Edukasi \(1\/30 Lulus\)/i }),
    ).toBeInTheDocument();
  }, 25000);

  it('supports interactive Exploration Challenge filters & mission modal plus interactive Achievement Badge Showcase', async () => {
    const user = userEvent.setup();
    renderApp('/destinasi/danau-toba?source=qr');
    cleanup();
    renderApp('/quest');

    // Interactive Quest Challenge filter tabs
    const questFilterList = screen.getByRole('tablist', {
      name: /Filter status tantangan eksplorasi/i,
    });
    await user.click(within(questFilterList).getByRole('tab', { name: /Berjalan \(6\)/i }));
    expect(screen.getByText('Pesona Sumatera')).toBeInTheDocument();

    // Open Pesona Sumatera challenge detail modal and verify interactive destination checklist
    await user.click(
      screen.getByRole('button', { name: /Lihat detail misi Pesona Sumatera/i }),
    );
    const questModal = screen.getByRole('dialog');
    expect(within(questModal).getByRole('heading', { name: 'Pesona Sumatera' })).toBeInTheDocument();
    expect(within(questModal).getByText('Danau Toba')).toBeInTheDocument();
    expect(within(questModal).getByText('Tercatat')).toBeInTheDocument();
    await user.click(within(questModal).getByRole('button', { name: /Tutup detail tantangan/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Interactive Achievement Badge filters & Collector Showcase modal
    const badgeFilterList = screen.getByRole('tablist', {
      name: /Filter status Achievement Badge/i,
    });
    await user.click(within(badgeFilterList).getByRole('tab', { name: /Terkunci \(7\)/i }));
    expect(screen.getByText('Badge Pesona Sumatera')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Lihat detail Medali Juara Kuis/i }),
    );
    const badgeModal = screen.getByRole('dialog');
    expect(
      within(badgeModal).getByRole('heading', { name: 'Medali Juara Kuis' }),
    ).toBeInTheDocument();
    expect(within(badgeModal).getByText(/Cendekia Nusantara|Edukasi • Epik/i)).toBeInTheDocument();
    expect(
      within(badgeModal).getByRole('button', { name: /Buka Arena Kuis/i }),
    ).toBeInTheDocument();
    await user.click(within(badgeModal).getByRole('button', { name: /Tutup detail medali/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('switches across languages and translates pages without video subtitles', async () => {
    const user = userEvent.setup();
    renderApp('/');

    // Open Language Switcher from center mobile button and switch to English
    const mobileNav = screen.getByRole('navigation', { name: 'Navigasi Bawah Mobile' });
    await user.click(
      within(mobileNav).getByRole('button', { name: /Ubah Bahasa/i }),
    );
    const langDialog = screen.getByRole('dialog', { name: /Pilih Bahasa/i });
    await user.click(within(langDialog).getByRole('radio', { name: /English/i }));
    expect(screen.queryByRole('dialog', { name: /Pilih Bahasa|Choose Language/i })).not.toBeInTheDocument();

    // Primary navigation and Home copy translate to English immediately
    const desktopNav = screen.getByRole('navigation', { name: /Primary Desktop Navigation|Primary Navigation/i });
    expect(within(desktopNav).getByRole('link', { name: 'Destinations' })).toBeInTheDocument();
    expect(within(desktopNav).getByRole('link', { name: 'Quest' })).toBeInTheDocument();

    // Navigate to Danau Toba detail page: translated title & fullscreen HUD has only origin pill + Close Detail button (no subtitles)
    cleanup();
    renderApp('/destinasi/danau-toba');

    expect(screen.getByRole('heading', { name: 'Lake Toba' })).toBeInTheDocument();
    expect(document.querySelector('.video-subtitle-overlay')).toBeNull();
    expect(screen.queryByRole('button', { name: /CC On|CC Off/i })).not.toBeInTheDocument();
  });
});
