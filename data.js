// Data lengkap berita, iklan, pasar, opini, polling, dan shorts untuk poros borneo.com
window.POROSBORNEO_DATA = {
  weatherCities: [
    { city: 'Pontianak', temp: '31°C', cond: 'Cerah Berawan', icon: '⛅' },
    { city: 'Singkawang', temp: '30°C', cond: 'Cerah', icon: '☀️' },
    { city: 'Sintang', temp: '29°C', cond: 'Berawan', icon: '🌤️' },
    { city: 'Ketapang', temp: '31°C', cond: 'Cerah Berangin', icon: '🌴' },
    { city: 'Sambas', temp: '30°C', cond: 'Hujan Ringan', icon: '🌦️' },
    { city: 'Putussibau', temp: '28°C', cond: 'Sejuk Berawan', icon: '⛅' }
  ],

  kalbarRegions: [
    { id: 'semua', name: 'Semua Daerah' },
    { id: 'pontianak', name: 'Pontianak' },
    { id: 'singkawang', name: 'Singkawang' },
    { id: 'kubu-raya', name: 'Kubu Raya' },
    { id: 'mempawah', name: 'Mempawah' },
    { id: 'sambas', name: 'Sambas' },
    { id: 'bengkayang', name: 'Bengkayang' },
    { id: 'landak', name: 'Landak' },
    { id: 'sanggau', name: 'Sanggau' },
    { id: 'sekadau', name: 'Sekadau' },
    { id: 'sintang', name: 'Sintang' },
    { id: 'melawi', name: 'Melawi' },
    { id: 'kapuas-hulu', name: 'Kapuas Hulu' },
    { id: 'ketapang', name: 'Ketapang' },
    { id: 'kayong-utara', name: 'Kayong Utara' }
  ],

  marketTicker: [
    { label: 'IHSG', value: '7.642,80', change: '+1,14%', up: true },
    { label: 'USD/IDR', value: 'Rp15.480', change: '-0,28%', up: true },
    { label: 'EUR/IDR', value: 'Rp16.715', change: '+0,12%', up: false },
    { label: 'EMAS ANTAM', value: 'Rp1.545.000/gr', change: '+Rp12.000', up: true },
    { label: 'BTC/USD', value: '$98.420', change: '+3,45%', up: true },
    { label: 'BRENT OIL', value: '$74,20', change: '-0,65%', up: false }
  ],

  breakingNews: [
    { id: 'mrt-fase-3-smart-city', badge: 'TERKINI', text: 'Koridor MRT Fase Baru & Integrasi AI Lalu Lintas Resmi Uji Coba di Jakarta' },
    { id: 'startup-ai-nusantara', badge: 'TEKNOLOGI', text: 'Konsorsium Riset AI Lokal Rilis Model Bahasa Nusantara Berbasis Open-Source' },
    { id: 'qris-cross-border-2026', badge: 'EKONOMI', text: 'Transaksi QRIS Lintas Negara Melonjak 148% Sepanjang Kuartal Akhir' },
    { id: 'bulutangkis-world-tour', badge: 'OLAHRAGA', text: 'Ganda Putra Indonesia Segel Tiket Final Usai Laga Dramatis Tiga Gim' },
    { id: 'ekowisata-raja-ampat', badge: 'GAYA HIDUP', text: 'Kapal Wisata Listrik Pertama Mulai Beroperasi di Kawasan Konservasi Raja Ampat' }
  ],

  categories: [
    { id: 'semua', name: 'Beranda', color: '#0d9488' },
    { id: 'kalimantan', name: 'Kalimantan Barat', color: '#0d9488' },
    { id: 'teknologi', name: 'Teknologi', color: '#2563eb' },
    { id: 'ekonomi', name: 'Ekonomi', color: '#059669' },
    { id: 'olahraga', name: 'Olahraga', color: '#d97706' },
    { id: 'gaya-hidup', name: 'Gaya Hidup', color: '#7c3aed' },
    { id: 'otomotif', name: 'Otomotif', color: '#0891b2' },
    { id: 'opini', name: 'Opini', color: '#475569' }
  ],

  articles: [
    {
      id: 'mrt-fase-3-smart-city',
      title: 'Transformasi Mobilitas Urban: Koridor Transit Pintar & Sensor AI Mulai Urai Kemacetan Ibu Kota',
      subtitle: 'Integrasi angkutan massal terpadu dengan sistem prediksi kepadatan berbasis kecerdasan buatan memangkas waktu tempuh komuter hingga 34 persen.',
      category: 'kalimantan',
      categoryLabel: 'Kalimantan Barat',
      author: {
        name: 'Nadira Kusuma',
        role: 'Editor Infrastruktur & Kota',
        initials: 'NK',
        color: '#e11d48'
      },
      publishedAt: '10 Des 2026, 19:45 WIB',
      readTime: 5,
      views: 48200,
      featured: true,
      image: 'assets/images/hero-smartcity.svg',
      imageCaption: 'Rangkaian kereta komuter layang melintas di koridor bisnis Jakarta saat senja dengan sistem kendali sinyal pintar. (Foto: Dok. Poros Borneo)',
      tags: ['Smart City', 'Transportasi Publik', 'MRT Jakarta', 'AI Perkotaan'],
      summaryPoints: [
        'Sistem manajemen sinyal adaptif berbasis AI kini terhubung ke 420 persimpangan utama dan halte transit.',
        'Integrasi tiket satu pintu (single-tap mobility) memungkinkan perpindahan antar-moda dalam radius 5 menit.',
        'Target penurunan emisi karbon sektor transportasi harian diproyeksikan mencapai 18.000 ton per tahun.'
      ],
      body: [
        'Pemandangan lalu lintas di koridor pusat bisnis Jakarta kini memperlihatkan wajah baru yang lebih teratur. Sejak uji coba koridor transit pintar yang memadukan jalur layang angkutan cepat dengan jaringan bus pengumpan listrik, ritme perjalanan komuter pada jam sibuk sore mengalami perubahan signifikan.',
        'Di balik kelancaran tersebut terdapat pusat kendali mobilitas terpadu yang memproses ribuan data sensor secara real-time. Algoritma prediksi arus penumpang secara otomatis menyesuaikan frekuensi keberangkatan kereta dan durasi lampu lalu lintas di titik-titik simpul kemacetan.',
        'Menurut laporan evaluasi teknis triwulan keempat, komuter yang melintas dari kawasan penyangga menuju pusat kota kini menghemat rata-rata 28 hingga 34 menit setiap hari. Angka ini berdampak langsung pada produktivitas serta penurunan konsumsi bahan bakar kendaraan pribadi.',
        'Selain faktor kecepatan, fokus pembangunan tahun ini juga diarahkan pada kenyamanan pejalan kaki. Jalur pedestrian yang terhubung langsung ke stasiun dilengkapi kanopi peneduh, pencahayaan pintar hemat energi, serta akses ramah disabilitas tanpa hambatan.',
        'Para pengamat tata kota menilai keberhasilan koridor ini harus segera direplikasi ke wilayah aglomerasi lain seperti Bandung Raya, Gerbangkertosusila, dan Mebidang agar ketimpangan layanan transportasi publik antarwilayah dapat ditekan.'
      ],
      quote: 'Kota modern bukan diukur dari seberapa lebar jalan tolnya, melainkan seberapa nyaman warganya memilih berjalan kaki dan naik transportasi umum.'
    },
    {
      id: 'startup-ai-nusantara',
      title: 'Riset AI Lokal Tembus Standar Global: Model Bahasa Nusantara Resmi Dirilis untuk Publik',
      subtitle: 'Dikembangkan oleh 120 insinyur muda Indonesia, model kecerdasan buatan ini memahami 14 bahasa daerah dan konteks budaya lokal dengan akurasi tinggi.',
      category: 'teknologi',
      categoryLabel: 'Teknologi',
      author: {
        name: 'Raka Pratama',
        role: 'Jurnalis Teknologi & AI',
        initials: 'RP',
        color: '#2563eb'
      },
      publishedAt: '10 Des 2026, 18:10 WIB',
      readTime: 4,
      views: 36900,
      featured: false,
      subHero: true,
      image: 'assets/images/news-ai-tech.svg',
      imageCaption: 'Tim peneliti AI lokal meninjau metrik pelatihan model bahasa besar di laboratorium riset Jakarta Selatan. (Foto: Dok. Poros Borneo)',
      tags: ['Kecerdasan Buatan', 'Startup Indonesia', 'Open Source', 'Tech Hub'],
      summaryPoints: [
        'Model bernama "GarudaLLM-v3" mendukung Bahasa Indonesia baku, ragam percakapan gaul, serta 14 bahasa daerah.',
        'Efisiensi komputasi 40% lebih ringan sehingga dapat dijalankan di server cloud lokal dengan biaya terjangkau bagi UMKM.',
        'Tersedia lisensi terbuka untuk sektor pendidikan, layanan kesehatan puskesmas, dan riset kampus.'
      ],
      body: [
        'Geliat ekosistem teknologi nasional kembali mencuri perhatian kawasan Asia Tenggara. Konsorsium riset independen yang terdiri dari insinyur perangkat lunak, ahli linguistik, dan akademisi dari berbagai universitas resmi merilis model kecerdasan buatan generatif generasi terbaru yang dirancang khusus untuk konteks Nusantara.',
        'Berbeda dari model global yang kerap keliru memahami idiom, istilah hukum lokal, atau perpaduan bahasa daerah dan Bahasa Indonesia, model baru ini dilatih menggunakan korpus terkurasi dari jutaan arsip sastra, jurnal ilmiah, hingga percakapan sehari-hari yang telah dianonimkan.',
        'Keunggulan utama lainnya terletak pada arsitektur hemat daya. Pengembang mengoptimalkan teknik kuantisasi sehingga rumah sakit daerah, sekolah, dan startup tahap awal tidak lagi bergantung pada pusat data raksasa berbiaya mahal untuk menjalankan asisten AI internal.',
        'Sejumlah pelaku industri kreatif dan layanan pelanggan digital telah menguji API model ini selama tiga bulan terakhir, mencatat peningkatan kepuasan pengguna hingga 31 persen berkat respons yang lebih natural dan empatik.'
      ],
      quote: 'Kedaulatan digital dimulai ketika teknologi memahami bahasa, budaya, dan kebutuhan masyarakatnya sendiri.'
    },
    {
      id: 'qris-cross-border-2026',
      title: 'QRIS Lintas Negara Tembus Rekor Baru, UMKM Kopi & Kriya Jadi Motor Utama Ekspor Jasa',
      subtitle: 'Kemudahan pembayaran instan antarnegara ASEAN dan Asia Timur mendorong omzet pelaku usaha mikro naik signifikan tanpa terbebani biaya konversi tinggi.',
      category: 'ekonomi',
      categoryLabel: 'Ekonomi',
      author: {
        name: 'Sinta Wijaya',
        role: 'Analis Ekonomi & Fintech',
        initials: 'SW',
        color: '#059669'
      },
      publishedAt: '10 Des 2026, 16:30 WIB',
      readTime: 4,
      views: 29450,
      featured: false,
      subHero: true,
      image: 'assets/images/news-ekonomi.svg',
      imageCaption: 'Transaksi non-tunai menggunakan kode QR menjadi tulang punggung pembayaran di gerai kopi kekinian hingga pasar kreatif. (Foto: Dok. Poros Borneo)',
      tags: ['QRIS', 'Fintech', 'UMKM', 'Ekonomi Digital'],
      summaryPoints: [
        'Volume transaksi lintas negara melonjak 148% secara tahunan berkat perluasan kerja sama bank sentral mitra.',
        'Wisatawan mancanegara kini bisa bertransaksi langsung di warung hingga kedai kopi lokal dengan kurs transparan.',
        'Lebih dari 38 juta merchant di Indonesia telah terintegrasi penuh dengan ekosistem pembayaran QR terstandar.'
      ],
      body: [
        'Digitalisasi sistem pembayaran nasional mencatat tonggak baru menjelang tutup tahun. Data terbaru menunjukkan transaksi kode QR lintas batas mencatat pertumbuhan 148 persen dibandingkan periode yang sama tahun lalu, didorong oleh pulihnya arus wisata dan ekspansi mitra perbankan regional.',
        'Di kawasan kuliner dan pusat belanja kreatif Jakarta, Bandung, hingga Bali, pemandangan turis asing memindai kode QR merchant lokal menggunakan aplikasi bank dari negara asalnya kini menjadi hal lumrah. Proses penyelesaian dana ke rekening pemilik usaha berlangsung seketika dalam mata uang Rupiah.',
        'Pelaku usaha kedai kopi dan kriya mengaku perubahan ini memangkas kebingungan soal uang tunai maupun biaya mesin kartu kredit. Dengan biaya layanan yang kompetitif, margin keuntungan UMKM tetap terjaga.',
        'Ekonom memproyeksikan integrasi pembayaran digital regional akan terus memperdalam inklusi keuangan, terutama jika dibarengi edukasi keamanan siber dan pembukuan digital otomatis bagi pelaku usaha mikro.'
      ],
      quote: 'Satu pindaian di meja kasir kini langsung menghubungkan kedai kopi lokal dengan ekosistem perdagangan global.'
    },
    {
      id: 'bulutangkis-world-tour',
      title: 'Dramatis Tiga Gim! Ganda Putra Indonesia Bungkam Unggulan Utama dan Melaju ke Partai Puncak',
      subtitle: 'Permainan cepat di depan net dan smash menyilang akurat memastikan tiket final turnamen penutup musim di hadapan ribuan pendukung yang bergemuruh.',
      category: 'olahraga',
      categoryLabel: 'Olahraga',
      author: {
        name: 'Dimas Santoso',
        role: 'Reporter Olahraga',
        initials: 'DS',
        color: '#d97706'
      },
      publishedAt: '10 Des 2026, 15:20 WIB',
      readTime: 3,
      views: 41800,
      featured: false,
      image: 'assets/images/news-olahraga.svg',
      imageCaption: 'Momen smash keras dalam laga semifinal bulu tangkis yang berlangsung sengit hingga poin kritis. (Foto: Dok. Poros Borneo)',
      tags: ['Bulu Tangkis', 'Timnas Indonesia', 'Turnamen Dunia', 'Olahraga'],
      summaryPoints: [
        'Pasangan Merah Putih menang 19-21, 21-16, 22-20 dalam laga berdurasi 71 menit.',
        'Keberanian mengubah tempo servis pendek menjadi kunci mematahkan dominasi lawan di gim penentuan.',
        'Laga final dijadwalkan berlangsung besok malam dengan target menyapu gelar penutup musim.'
      ],
      body: [
        'Atmosfer arena bergemuruh hebat ketika pukulan menyilang terakhir jatuh tepat di garis belakang lawan. Pasangan ganda putra andalan Indonesia sukses membalikkan keadaan setelah tertinggal di gim pertama dan mengamankan kemenangan dramatis pada babak semifinal.',
        'Sejak awal pertandingan, kedua pasangan terlibat adu drive cepat tanpa kompromi. Lawan sempat unggul berkat pertahanan rapat, namun perubahan strategi dari pelatih di jeda gim kedua membuahkan hasil instan.',
        'Memasuki gim penentuan, ketegangan memuncak saat skor imbang 20-20. Ketenangan dalam mengontrol bola di area depan net memaksa lawan mengangkat kok tanggung yang langsung disambar dengan smash keras.',
        'Usai laga, keduanya menyampaikan apresiasi kepada para suporter yang terus memberikan dukungan penuh dan berjanji menjaga kebugaran fisik menjelang laga final esok hari.'
      ],
      quote: 'Kami hanya fokus satu poin demi satu poin saat deuce. Dukungan penonton memberi energi ekstra di detik-detik krusial.'
    },
    {
      id: 'ekowisata-raja-ampat',
      title: 'Ekowisata Bahari Bebas Emisi: Kapal Listrik Ramah Terumbu Karang Mulai Mengaspal di Raja Ampat',
      subtitle: 'Inovasi transportasi laut senyap tanpa kebocoran bahan bakar fosil ini dirancang khusus untuk menjaga kelestarian ekosistem laut timur Indonesia.',
      category: 'gaya-hidup',
      categoryLabel: 'Gaya Hidup & Travel',
      author: {
        name: 'Larasati Dewi',
        role: 'Editor Travel & Lingkungan',
        initials: 'LD',
        color: '#7c3aed'
      },
      publishedAt: '10 Des 2026, 14:05 WIB',
      readTime: 4,
      views: 21300,
      featured: false,
      image: 'assets/images/news-nusantara.svg',
      imageCaption: 'Perairan jernih gugusan karst Raja Ampat yang kini dilayani armada kapal wisata bertenaga surya-listrik. (Foto: Dok. Poros Borneo)',
      tags: ['Raja Ampat', 'Ekowisata', 'Energi Bersih', 'Travel'],
      summaryPoints: [
        'Armada kapal listrik senyap mengurangi kebisingan bawah air yang mengganggu migrasi biota laut.',
        'Panel surya di atap kapal memasok hingga 35% kebutuhan daya operasional harian.',
        'Operator lokal dilatih langsung sebagai teknisi kelistrikan maritim untuk kemandirian desa wisata.'
      ],
      body: [
        'Menikmati keindahan gugusan karst dan laguna biru Raja Ampat kini menghadirkan pengalaman yang jauh lebih hening. Tanpa deru mesin diesel dan bau asap bahan bakar, wisatawan dapat mendengar suara ombak serta kicauan burung cenderawasih dari kejauhan saat kapal meluncur tenang.',
        'Peluncuran unit perdana kapal wisata bertenaga listrik hasil kolaborasi galangan kapal nasional dan komunitas pengelola wisata bahari setempat menjadi angin segar bagi konservasi laut Indonesia.',
        'Selain menekan emisi karbon, ketiadaan pelumas mesin konvensional secara drastis mengurangi risiko pencemaran perairan dangkal yang menjadi rumah bagi ratusan spesies terumbu karang langka.',
        'Program ini juga membuka lapangan kerja hijau baru bagi pemuda lokal yang kini memegang sertifikasi perawatan baterai maritim dan stasiun pengisian daya tenaga surya di dermaga desa.'
      ],
      quote: 'Wisata berkelanjutan bukan sekadar tren, melainkan satu-satunya cara agar keajaiban alam tetap lestari untuk generasi mendatang.'
    },
    {
      id: 'mobil-listrik-baterai-lokal',
      title: 'Industri Otomotif Nasional Ngebut: Ekosistem Baterai LFP Lokal Siap Pangkas Harga EV 20 Persen',
      subtitle: 'Pabrik sel baterai terintegrasi mulai beroperasi penuh, membuka jalan bagi hadirnya mobil listrik ringkas di kisaran harga lebih terjangkau bagi keluarga muda.',
      category: 'otomotif',
      categoryLabel: 'Otomotif',
      author: {
        name: 'Bagas Aditya',
        role: 'Jurnalis Otomotif & Energi',
        initials: 'BA',
        color: '#0891b2'
      },
      publishedAt: '10 Des 2026, 12:40 WIB',
      readTime: 4,
      views: 31700,
      featured: false,
      image: 'assets/images/ad-ev-promo.svg',
      imageCaption: 'Desain SUV listrik generasi baru dengan baterai produksi dalam negeri yang diuji untuk iklim tropis. (Foto: Dok. Poros Borneo)',
      tags: ['Mobil Listrik', 'Otomotif', 'Baterai EV', 'Energi Hijau'],
      summaryPoints: [
        'Tingkat Komponen Dalam Negeri (TKDN) kendaraan listrik penumpang ditargetkan tembus 60% tahun depan.',
        'Jaringan stasiun pengisian cepat (SPKLU) kini bertambah menjadi lebih dari 3.200 titik di jalan tol dan pusat belanja.',
        'Waktu pengisian daya 20-80% hanya memakan waktu 24 menit dengan teknologi arsitektur 800V.'
      ],
      body: [
        'Adopsi kendaraan listrik di Indonesia bersiap memasuki fase pertumbuhan massal. Beroperasinya fasilitas produksi sel baterai dalam negeri menjadi kunci utama untuk menurunkan komponen biaya termahal pada setiap unit mobil listrik.',
        'Selama ini, harga jual kendaraan ramah lingkungan masih dibayangi ongkos impor paket baterai utuh. Dengan rantai pasok lokal yang mulai tersambung dari pemurnian mineral hingga perakitan modul, produsen kini lebih leluasa merilis model kompak untuk pasar domestik.',
        'Dari sisi infrastruktur, kekhawatiran soal jarak tempuh (range anxiety) kian berkurang. Operator jalan tol dan pengembang properti komersial berlomba memasang pengisi daya cepat dengan sistem pembayaran terintegrasi aplikasi ponsel.',
        'Konsumen pun kini lebih rasional dalam membandingkan total biaya kepemilikan lima tahunan, di mana biaya listrik harian dan perawatan berkala mobil listrik terbukti jauh lebih hemat dibanding kendaraan bermesin bakar.'
      ],
      quote: 'Begitu ekosistem baterai lokal matang, kendaraan listrik tidak lagi menjadi barang mewah, melainkan pilihan paling masuk akal.'
    },
    {
      id: 'opini-ekonomi-kreatif-genz',
      title: 'OPINI: Mengapa Ekonomi Kreatif & Kreator Konten Independen Menjadi Tulang Punggung Baru Ekonomi Kota',
      subtitle: 'Dari studio podcast rumahan hingga jenama fesyen lokal, generasi muda mengubah ruang digital menjadi mesin pencipta lapangan kerja bernilai tambah tinggi.',
      category: 'opini',
      categoryLabel: 'Opini',
      author: {
        name: 'Dr. Arman Hakim',
        role: 'Kolumnis Ekonomi Digital',
        initials: 'AH',
        color: '#475569'
      },
      publishedAt: '10 Des 2026, 10:15 WIB',
      readTime: 6,
      views: 18400,
      featured: false,
      isOpinion: true,
      image: 'assets/images/news-ekonomi.svg',
      imageCaption: 'Ilustrasi ekosistem ekonomi kreatif dan transaksi digital anak muda di pusat kota. (Foto: Dok. Poros Borneo)',
      tags: ['Opini', 'Ekonomi Kreatif', 'Gen Z', 'Kewirausahaan'],
      summaryPoints: [
        'Sektor ekonomi kreatif menyumbang pertumbuhan lapangan kerja fleksibel di kota-kota tier kedua.',
        'Akses pembiayaan berbasis kekayaan intelektual (IP) perlu dipercepat agar kreator bisa naik kelas.',
        'Kolaborasi antara jenama lokal dan media digital menciptakan efek berganda bagi UMKM manufaktur.'
      ],
      body: [
        'Jika kita menelusuri gang-gang kreatif di Bandung, Yogyakarta, Surabaya, hingga Makassar hari ini, terlihat sebuah pergeseran struktur ekonomi yang sunyi namun sangat bertenaga. Studio desain mungil, rumah produksi audio-visual, dan jenama gaya hidup lokal tumbuh menjadi pemberi kerja utama bagi talenta muda.',
        'Berbeda dengan industri konvensional yang membutuhkan modal fisik raksasa, ekonomi kreatif bertumpu pada orisinalitas ide, kurasi budaya, dan kedekatan dengan komunitas digital. Satu produk lokal yang dikemas dengan narasi jujur dapat menjangkau pembeli lintas pulau hanya dalam hitungan jam.',
        'Tantangan terbesar saat ini bukan lagi soal kreativitas, melainkan perlindungan hak cipta dan akses modal kerja. Perbankan perlu berani menilai portofolio kekayaan intelektual—seperti lisensi gim, katalog musik, atau merek dagang—sebagai aset produktif yang layak dibiayai.',
        'Apabila ekosistem regulasi berpihak pada pencipta karya, Indonesia tidak hanya menjadi pasar konsumen digital terbesar di Asia Tenggara, tetapi juga eksportir budaya populer yang disegani.'
      ],
      quote: 'Kekayaan intelektual adalah tambang emas baru abad ini—modalnya tak pernah habis selama imajinasi terus dirawat.'
    },
    {
      id: 'cyber-security-perbankan',
      title: 'Waspada Modus Penipuan AI Voice Cloning: Kenali 4 Ciri Keamanan Baru Aplikasi Perbankan',
      subtitle: 'Pakar keamanan siber mengingatkan masyarakat untuk mengaktifkan autentikasi biometrik berlapis seiring maraknya rekayasa suara berbasis kecerdasan buatan.',
      category: 'teknologi',
      categoryLabel: 'Teknologi',
      author: {
        name: 'Raka Pratama',
        role: 'Jurnalis Teknologi & AI',
        initials: 'RP',
        color: '#2563eb'
      },
      publishedAt: '10 Des 2026, 09:00 WIB',
      readTime: 4,
      views: 34100,
      featured: false,
      image: 'assets/images/news-ai-tech.svg',
      imageCaption: 'Tim keamanan siber memantau anomali lalu lintas autentikasi aplikasi keuangan digital. (Foto: Dok. Poros Borneo)',
      tags: ['Keamanan Siber', 'Anti Penipuan', 'Fintech', 'Literasi Digital'],
      summaryPoints: [
        'Pelaku kejahatan kini meniru suara kerabat dari cuplikan video pendek media sosial dalam hitungan detik.',
        'Selalu verifikasi permintaan transfer mendadak melalui panggilan video langsung atau kata sandi keluarga.',
        'Aktifkan fitur passkey dan batas transaksi harian di aplikasi perbankan digital Anda.'
      ],
      body: [
        'Kemajuan kecerdasan buatan membawa dua sisi mata uang. Di satu sisi mempermudah produktivitas, namun di sisi lain memunculkan ancaman rekayasa sosial baru berupa pemalsuan suara (voice cloning) yang sangat meyakinkan.',
        'Sejumlah kasus yang dilaporkan pusat pengaduan siber menunjukkan pelaku mengambil sampel suara berdurasi 10 detik dari unggahan media sosial korban, lalu menggunakannya untuk menelepon anggota keluarga seolah-olah sedang mengalami kondisi darurat finansial.',
        'Menghadapi tren ini, perbankan digital mulai mewajibkan verifikasi biometrik pasif dan sistem passkey berbasis perangkat keras untuk transaksi bernilai besar, menggantikan kode OTP SMS yang rentan disadap.',
        'Masyarakat juga diimbau menerapkan kebiasaan jeda 5 menit sebelum mengirim dana dalam situasi panik, serta tidak pernah mengklik tautan aplikasi pihak ketiga di luar toko aplikasi resmi.'
      ],
      quote: 'Teknologi keamanan secanggih apa pun tetap membutuhkan kewaspadaan manusia sebagai benteng pertahanan terakhir.'
    }
  ],

  shorts: [
    {
      id: 's1',
      tag: 'VISUAL STORY',
      title: '1 Menit Mengintip Stasiun MRT Masa Depan',
      duration: '01:15',
      image: 'assets/images/hero-smartcity.svg',
      articleId: 'mrt-fase-3-smart-city'
    },
    {
      id: 's2',
      tag: 'TECH UPDATE',
      title: 'Cara Kerja Model AI Berbahasa Daerah',
      duration: '01:42',
      image: 'assets/images/news-ai-tech.svg',
      articleId: 'startup-ai-nusantara'
    },
    {
      id: 's3',
      tag: 'SPORT HIGHLIGHT',
      title: 'Detik-Detik Poin Penentuan Semifinal Sengit',
      duration: '00:58',
      image: 'assets/images/news-olahraga.svg',
      articleId: 'bulutangkis-world-tour'
    },
    {
      id: 's4',
      tag: 'ECO TRAVEL',
      title: 'Sunyi & Indah: Kapal Listrik di Raja Ampat',
      duration: '01:30',
      image: 'assets/images/news-nusantara.svg',
      articleId: 'ekowisata-raja-ampat'
    }
  ],

  poll: {
    question: 'Menurut Anda, sektor mana yang paling berdampak langsung bagi kualitas hidup kota di tahun 2027?',
    options: [
      { id: 'opt1', label: 'Transportasi Umum Terintegrasi (MRT/LRT/Bus Listrik)', votes: 428 },
      { id: 'opt2', label: 'Layanan Publik & Pembayaran Digital Serba Cepat', votes: 265 },
      { id: 'opt3', label: 'Ruang Terbuka Hijau & Energi Bersih Perkotaan', votes: 312 },
      { id: 'opt4', label: 'Pemerataan Akses Internet Cepat & AI Pendidikan', votes: 195 }
    ]
  },

  ads: {
    topLeaderboard: {
      id: 'ad-neonusa-top',
      advertiser: 'Bank Digital NeoNusa',
      badge: 'IKLAN UTAMA • LEADERBOARD 970×110',
      title: 'Buka Rekening NeoNusa dalam 3 Menit — Bunga 6,5% p.a & Cashback QRIS 10%!',
      desc: 'Bebas biaya transfer BI-FAST tanpa batas & kartu debit virtual instan.',
      cta: 'Klaim Bonus Rp150Rb',
      image: 'assets/images/news-ekonomi.svg',
      theme: 'linear-gradient(120deg, #0b1f33 0%, #0d7a77 60%, #0d9488 100%)',
      promoCode: 'BORNEO150'
    },
    sidebarMpu: [
      {
        id: 'ad-aether-x1',
        advertiser: 'Aether Mobile Indonesia',
        badge: 'IKLAN • MPU 300×350',
        kicker: 'PRE-ORDER DIBUKA',
        title: 'Aether X1 Pro 5G',
        desc: 'Kamera Periskop 200MP + Chipset AI Generasi Baru. Cicilan 0% mulai Rp699rb/bln.',
        cta: 'Lihat Spesifikasi',
        image: 'assets/images/news-ai-tech.svg',
        accent: '#0d9488',
        bg: 'linear-gradient(155deg, #0b1f33 0%, #0f766e 60%, #0d9488 100%)',
        promoCode: 'AETHERPRO'
      },
      {
        id: 'ad-kopikita-flash',
        advertiser: 'KopiKala Roastery',
        badge: 'IKLAN • PROMO LOKAL',
        kicker: 'FLASH SALE HARI INI',
        title: 'Beli 1 Gratis 1 Cold Brew Arabika Gayo',
        desc: 'Berlaku di seluruh gerai Pontianak, Banjarmasin, Samarinda, dan Balikpapan khusus pembaca Poros Borneo.',
        cta: 'Ambil Voucher',
        image: 'assets/images/hero-smartcity.svg',
        accent: '#f97316',
        bg: 'linear-gradient(155deg, #0b1f33 0%, #7c2d12 58%, #ea580c 100%)',
        promoCode: 'NGOPIKINI'
      }
    ],
    midBanner: {
      id: 'ad-veloce-ev',
      advertiser: 'Veloce Motors Indonesia',
      badge: 'IKLAN DISPLAY • BILLBOARD WIDE',
      kicker: 'MOBIL LISTRIK KELUARGA 2027',
      title: 'Veloce Volta S1 — Jarak Tempuh 580 Km Sekali Cas',
      desc: 'Nikmati subsidi tukar tambah Rp25 Juta, gratis wall charger rumah, dan garansi baterai seumur hidup.',
      cta: 'Jadwalkan Test Drive',
      image: 'assets/images/ad-ev-promo.svg',
      promoCode: 'VOLTA2027'
    },
    nativeFeed: {
      id: 'ad-native-cloud',
      advertiser: 'NusaCloud Enterprise',
      badge: 'BERSPONSOR • ADVERTORIAL',
      title: 'Bagaimana 1.200 Startup Indonesia Memangkas Biaya Server AI Hingga 45% dengan Cloud Lokal',
      desc: 'Latensi super rendah untuk jaringan bisnis Kalimantan, IKN & Nusantara dengan sertifikasi keamanan ISO 27001 dan dukungan teknis 24/7.',
      cta: 'Coba Kredit Gratis Rp5 Juta',
      image: 'assets/images/news-ai-tech.svg',
      readTime: 'Konten Partner',
      promoCode: 'CLOUD5JT'
    },
    inArticle: {
      id: 'ad-inarticle-invest',
      advertiser: 'Reksadana Pintar BijakDana',
      badge: 'IKLAN DALAM ARTIKEL',
      title: 'Mulai Investasi Obligasi & Pasar Uang Mulai Rp10.000',
      desc: 'Diawasi resmi OJK. Pencairan instan 24/7 tanpa biaya penalti.',
      cta: 'Simulasi Imbal Hasil',
      promoCode: 'BIJAK10K'
    },
    stickyBottom: {
      id: 'ad-anchor-promo',
      advertiser: 'Poros Borneo × Harbolnas Digital',
      badge: 'IKLAN STICKY',
      text: 'Promo Pembaca Poros Borneo: E-Paper Eksklusif Diskon 50% — Hanya Rp19.000/bulan!',
      cta: 'Aktifkan Promo',
      image: 'assets/images/logo-icon.png',
      promoCode: 'PRO50'
    }
  },

  initialComments: {
    'mrt-fase-3-smart-city': [
      {
        id: 'c1',
        author: 'Hendro Prabowo',
        time: '25 menit lalu',
        text: 'Saya pengguna rute harian menuju Sudirman, memang terasa sekali jadwal feeder sekarang jauh lebih sinkron dengan kedatangan MRT. Semoga tarif integrasinya tetap terjangkau.',
        likes: 24
      },
      {
        id: 'c2',
        author: 'Maya Anggraini',
        time: '1 jam lalu',
        text: 'Yang paling membantu itu kanopi pejalan kaki dan penunjuk arah digitalnya. Tidak kepanasan dan tidak kehujanan waktu pindah moda.',
        likes: 15
      }
    ],
    'startup-ai-nusantara': [
      {
        id: 'c3',
        author: 'Fajar Nugroho',
        time: '40 menit lalu',
        text: 'Mantap! Akhirnya ada model bahasa open-source yang paham nuansa bahasa daerah dan istilah lokal Indonesia.',
        likes: 31
      }
    ]
  }
};
