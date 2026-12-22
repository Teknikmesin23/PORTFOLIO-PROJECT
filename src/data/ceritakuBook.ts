export type BookParagraphBlock =
  | { kind: 'text'; text: string; italic?: boolean; bold?: boolean }
  | { kind: 'question'; text: string }
  | { kind: 'signature-space'; dateLabel: string; authorName: string; closingLine: string; statusNote: string };

export interface BookChapter {
  slug: string;
  order: number;
  label: string;
  title: string;
  subtitle?: string;
  sectionType: 'front' | 'chapter' | 'epilogue' | 'prayer' | 'closing' | 'copyright';
  dropCap?: boolean;
  paragraphs: BookParagraphBlock[];
  reflectionQuote?: string;
}

export interface BookMetadata {
  slug: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  author: string;
  category: 'books';
  genre: string;
  language: string;
  storyPeriod: string;
  edition: string;
  publicationYear: string;
  plannedSigningDate: string;
  plannedSigningDateId: string;
  location: string;
  publisher: string;
  tags: string[];
  description: string;
  featuredQuote: string;
  attribution: string;
}

export interface PersonalNoteEntry {
  id: string;
  number: string;
  code: string;
  year: string;
  englishTitle: string;
  indonesianTitle: string;
  leadItalic?: string;
  quote: string;
  reflection: string;
  sourceLabel: string;
  chapterSlug: string;
  tags: string[];
  attribution: string;
}

export const CERITAKU_BOOK_ROUTE = '/books/ceritaku-belum-selesai';
export const CERITAKU_SIGNATURE_URL =
  'https://res.cloudinary.com/df0razmlr/image/upload/v1797846338/TTD_DIGITAL_DAFFA_ZAIN_meptuk.png';

export const CERITAKU_BOOK_META: BookMetadata = {
  slug: 'ceritaku-belum-selesai',
  title: 'Ceritaku Belum Selesai',
  englishTitle: 'My Story Is Not Over Yet',
  subtitle: 'Tentang kehilangan, cinta, keberanian, dan upaya membangun kembali kehidupan.',
  author: 'Ananda Nur Daffa Zain',
  category: 'books',
  genre: 'Autobiographical Literature, Personal Reflection, Self-Development, Spirituality',
  language: 'Bahasa Indonesia',
  storyPeriod: '2011–2026',
  edition: 'First Edition',
  publicationYear: '2026',
  plannedSigningDate: '31 December 2026',
  plannedSigningDateId: '31 Desember 2026',
  location: 'Balikpapan, Indonesia',
  publisher: 'Independent Personal Publication',
  tags: [
    'Autobiography',
    'Life Journey',
    'Personal Growth',
    'Resilience',
    'Faith',
    'Reflection',
    'Self-Discovery',
  ],
  description:
    'Ceritaku Belum Selesai merupakan sebuah perjalanan autobiografis tentang seorang pemuda yang berusaha memahami kehidupan melalui kehilangan, ambisi, kegagalan, cinta, dan keberanian untuk memulai kembali. Berawal dari sebuah kabar duka pada Januari 2022, kisah ini menelusuri perjalanan pendidikan, perjuangan finansial, perubahan arah hidup, hingga perenungan tentang arti keberhasilan yang sesungguhnya. Sebuah pengingat bahwa manusia tidak harus memiliki kehidupan yang sempurna untuk tetap memiliki alasan memperjuangkan hari esok.',
  featuredQuote:
    'Aku telah kehilangan beberapa bab yang paling indah dalam hidupku. Namun, selama Allah masih mengizinkanku melangkah, ceritaku belum selesai.',
  attribution: 'Ananda Nur Daffa Zain — Ceritaku Belum Selesai (2026)',
};

export const CERITAKU_CHAPTERS: BookChapter[] = [
  {
    "slug": "persembahan",
    "order": 0,
    "label": "Persembahan",
    "title": "Persembahan",
    "sectionType": "front",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Untuk Ibu tercinta, Ika Sulistiani. Seandainya waktu mengizinkan kita duduk bersama sekali lagi, aku ingin menceritakan segala hal yang terjadi sejak kepergianmu. Tentang jalan yang telah kutempuh, impian yang masih kuperjuangkan, dan bagaimana aku perlahan belajar menjalani kehidupan tanpa kehadiranmu. Meski waktu terus berjalan, kasih sayangmu tetap menyertai setiap langkahku."
      },
      {
        "kind": "text",
        "text": "Untuk Ayah dan kakak perempuanku, terima kasih telah menjadi bagian dari rumah tempat aku tumbuh dan belajar tentang arti sebuah keluarga. Juga untuk sahabat-sahabatku, yang melalui kebersamaan dan ketulusannya telah memberikan warna tersendiri dalam perjalanan hidup ini."
      },
      {
        "kind": "text",
        "text": "Untuk seseorang yang kucintai, terima kasih telah hadir dan menjadi bagian dari cerita yang begitu berarti bagiku. Ada kenangan yang tidak selalu dapat diceritakan dengan kata-kata, tetapi tetap memiliki tempat yang istimewa di dalam hati."
      },
      {
        "kind": "text",
        "text": "Dan untuk diriku sendiri, yang masih belajar menerima masa lalu, memahami kehidupan, serta menemukan keberanian untuk memulai kembali. Semoga aku tidak pernah berhenti bertumbuh, bersyukur, dan mempercayai bahwa masih ada hari-hari baik yang layak diperjuangkan. Sebab perjalanan ini masih panjang, dan ceritaku belum selesai."
      }
    ]
  },
  {
    "slug": "kata-pengantar",
    "order": 1,
    "label": "Kata Pengantar",
    "title": "Kata Pengantar",
    "sectionType": "front",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Segala puji dan syukur kupanjatkan kepada Allah Swt. atas segala rahmat, kekuatan, dan kesempatan yang diberikan kepadaku hingga buku Ceritaku Belum Selesai ini dapat kuselesaikan. Buku ini lahir dari keinginanku untuk menengok kembali perjalanan hidup yang telah kulalui, mengingat hal-hal yang pernah begitu berarti, serta memahami berbagai pengalaman yang perlahan membentuk diriku hingga hari ini."
      },
      {
        "kind": "text",
        "text": "Melalui halaman-halaman ini, aku mencoba menceritakan kehidupan sebagaimana yang kuingat dan kurasakan. Ada masa ketika kebahagiaan terasa begitu sederhana, ada kehilangan yang mengubah banyak hal, dan ada pula impian yang harus kuperjuangkan di tengah berbagai keterbatasan. Aku tidak menulis kisah ini karena telah menemukan seluruh jawaban tentang kehidupan, melainkan karena aku masih terus belajar memahami makna dari setiap peristiwa yang terjadi."
      },
      {
        "kind": "text",
        "text": "Aku menyadari bahwa perjalanan setiap manusia memiliki cerita dan waktunya masing-masing. Oleh karena itu, buku ini tidak dimaksudkan untuk menggurui atau menawarkan jawaban atas segala persoalan. Aku hanya berharap, melalui kisah yang sederhana dan personal ini, pembaca dapat menemukan sedikit ruang untuk merenungkan perjalanan hidupnya sendiri, menghargai apa yang masih dimiliki, serta memperoleh keberanian untuk melanjutkan langkah."
      },
      {
        "kind": "text",
        "text": "Terima kasih kepada semua pihak yang telah hadir, memberikan dukungan, dan menjadi bagian dari perjalanan ini. Dengan segala keterbatasan dan ketidaksempurnaan yang ada, semoga buku ini dapat memberikan makna bagi siapa pun yang membacanya. Selamat membaca, dan semoga setiap cerita yang kita jalani membawa kita menjadi pribadi yang lebih baik."
      },
      {
        "kind": "signature-space",
        "dateLabel": "Balikpapan, 25 Desember 2026",
        "authorName": "Ananda Nur Daffa Zain",
        "closingLine": "",
        "statusNote": ""
      }
    ]
  },
  {
    "slug": "daftar-isi",
    "order": 2,
    "label": "Daftar Isi",
    "title": "Daftar Isi",
    "sectionType": "front",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Persembahan"
      },
      {
        "kind": "text",
        "text": "Kata Pengantar"
      },
      {
        "kind": "text",
        "text": "Prolog: Ketika Pulang Bukan Lagi tentang Sebuah Tempat"
      },
      {
        "kind": "text",
        "text": "Bab I: Gadis di Ruang Kelas Itu"
      },
      {
        "kind": "text",
        "text": "Bab II: Ketika Waktu Mempertemukan Kami Kembali"
      },
      {
        "kind": "text",
        "text": "Bab III: Pagi Ketika Duniaku Berubah"
      },
      {
        "kind": "text",
        "text": "Bab IV: Pintu yang Akhirnya Terbuka"
      },
      {
        "kind": "text",
        "text": "Bab V: Sejauh Apa Aku Harus Pergi?"
      },
      {
        "kind": "text",
        "text": "Bab VI: Ketika Impian Datang Terlambat"
      },
      {
        "kind": "text",
        "text": "Bab VII: Harga dari Sebuah Ambisi"
      },
      {
        "kind": "text",
        "text": "Bab VIII: Tiga Puluh Hari yang Mengajarkanku Kehidupan"
      },
      {
        "kind": "text",
        "text": "Bab IX: September dan Segala Sesuatu yang Pergi"
      },
      {
        "kind": "text",
        "text": "Bab X: Di Kota yang Jauh dari Rumah"
      },
      {
        "kind": "text",
        "text": "Bab XI: Di Antara Terang dan Gelap"
      },
      {
        "kind": "text",
        "text": "Bab XII: Sebuah Rumah yang Kelak Ingin Kubangun"
      },
      {
        "kind": "text",
        "text": "Epilog: Ceritaku Belum Selesai"
      },
      {
        "kind": "text",
        "text": "Doa Penutup: Kepada-Mu, Tempat Segala Perjalanan Bermuara"
      },
      {
        "kind": "text",
        "text": "Catatan Penutup: Sebelum Halaman Ini Kututup"
      },
      {
        "kind": "text",
        "text": "Sampul Belakang: Ceritaku Belum Selesai"
      }
    ]
  },
  {
    "slug": "prolog",
    "order": 3,
    "label": "Prolog",
    "title": "Ketika Pulang Bukan Lagi tentang Sebuah Tempat",
    "sectionType": "front",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Dahulu, pulang adalah sesuatu yang tidak pernah benar-benar kupikirkan. Bagiku, rumah selalu menjadi tempat yang akan tetap ada, sejauh apa pun aku pergi dan selama apa pun aku berada di luar. Ada seseorang yang menunggu, ada tempat untuk menceritakan hal-hal kecil yang terjadi sepanjang hari, dan ada perasaan tenang yang saat itu kukira akan selalu menjadi bagian dari kehidupanku."
      },
      {
        "kind": "text",
        "text": "Hingga pada suatu pagi di bulan Januari 2022, sebuah kabar mengubah caraku memandang segala sesuatu. Ibu telah pergi. Sejak hari itu, aku mulai memahami bahwa seseorang dapat kehilangan lebih dari sekadar kehadiran orang yang dicintainya. Ada kebiasaan, harapan, dan begitu banyak rencana sederhana yang ikut berubah ketika seseorang yang begitu berarti tidak lagi berada di tempatnya."
      },
      {
        "kind": "text",
        "text": "Waktu terus berjalan sebagaimana mestinya. Aku melanjutkan pendidikan, mengejar impian, bertemu dengan orang-orang baru, dan mencoba menemukan tempatku di tengah kehidupan yang semakin luas. Ada keberhasilan yang pernah begitu kuinginkan, ada pula kegagalan yang membuatku mempertanyakan arah perjalananku sendiri. Di antara semuanya, perlahan aku menyadari bahwa menjadi dewasa ternyata bukan sekadar tentang sejauh mana seseorang mampu melangkah, tetapi juga tentang bagaimana ia menerima hal-hal yang tidak lagi dapat diubah."
      },
      {
        "kind": "text",
        "text": "Buku ini bermula dari perjalanan itu. Dari seorang anak yang tumbuh dengan cinta dan harapan, kemudian belajar menghadapi kehilangan, memahami arti pertemuan, dan menemukan kembali keberanian untuk melangkah. Jika hari ini aku masih memiliki banyak hal yang belum berhasil kuwujudkan, setidaknya aku masih memiliki kesempatan untuk mencoba. Dan selama kesempatan itu masih ada, aku percaya bahwa ceritaku belum selesai."
      }
    ]
  },
  {
    "slug": "bab-1",
    "order": 4,
    "label": "Bab I",
    "title": "Gadis di Ruang Kelas Itu",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Aku pertama kali melihatnya ketika masih duduk di bangku kelas satu sekolah dasar. Di antara wajah-wajah baru yang kukenal, ada seorang gadis yang entah mengapa begitu menarik perhatianku. Di mataku, dialah gadis tercantik di ruang kelas itu. Aku belum memahami apa itu jatuh cinta, bahkan belum cukup mengerti bagaimana seseorang bisa memiliki perasaan terhadap orang lain. Namun, setiap kali melihatnya, ada rasa senang yang tidak dapat kujelaskan, disertai sebuah keinginan sederhana untuk menjaganya."
      },
      {
        "kind": "text",
        "text": "Seiring berjalannya waktu, aku semakin akrab dengan teman-teman di sekolah. Aku bisa bermain, bercanda, dan berbicara dengan mereka tanpa merasa canggung. Akan tetapi, semua itu terasa berbeda ketika menyangkut dirinya. Gadis yang begitu ingin kukenal justru menjadi orang yang paling sulit kusapa. Bahkan untuk sekadar menatap wajahnya, aku sering kali kehilangan keberanian. Ada sesuatu tentang dirinya yang membuatku begitu pemalu, padahal bersama orang lain aku dapat menjadi diriku sendiri dengan begitu leluasa."
      },
      {
        "kind": "text",
        "text": "Tahun-tahun berikutnya berjalan dengan berbagai cerita kecil yang mewarnai masa kanak-kanakku. Aku mulai belajar bertanggung jawab, bersikap tegas, dan memahami bahwa tidak semua persoalan harus diselesaikan dengan pertengkaran. Di tengah proses itu, perasaanku kepadanya tidak banyak berubah. Meski tidak berani dekat dengannya, aku selalu ingin memastikan bahwa ia baik-baik saja. Ketika ada teman yang bersikap jahil, aku tidak ingin membiarkannya merasa terganggu. Itulah satu-satunya cara yang saat itu kupahami untuk menunjukkan kepedulianku."
      },
      {
        "kind": "text",
        "text": "Ketika naik ke kelas lima, aku mulai berubah menjadi anak yang lebih tenang. Aku semakin memahami bahwa tidak semua persoalan harus diselesaikan dengan pertengkaran. Bersikap tegas tidak berarti harus selalu melawan, sebagaimana menjaga seseorang tidak harus berarti selalu berada di dekatnya. Di tahun yang sama, rasa suka yang selama ini begitu sulit kuungkapkan akhirnya menemukan sebuah jalan melalui sesuatu yang sederhana: surat."
      },
      {
        "kind": "text",
        "text": "Kami mulai saling berkirim surat melalui teman-teman yang dekat dengan kami. Surat darinya biasanya disampaikan oleh salah seorang teman perempuannya kepadaku, sementara aku menitipkan balasanku melalui teman. Lucu rasanya jika kuingat sekarang. Kami berada di sekolah yang sama, sering melihat satu sama lain, tetapi harus menggunakan selembar kertas agar dapat saling berkomunikasi."
      },
      {
        "kind": "text",
        "text": "Aku tidak lagi mengingat dengan pasti setiap kata yang pernah tertulis dalam surat-surat itu. Namun, aku masih mengingat betapa menyenangkannya menerima sebuah surat darinya, dan betapa gugupnya ketika harus memikirkan balasannya. Melalui surat, kami bisa menyampaikan hal-hal yang tidak sanggup kami bicarakan secara langsung. Di usia yang begitu muda, kami hanya memahami bahwa kami saling menyukai. Tidak ada hubungan seperti orang yang sedang berpacaran, tidak ada pula janji besar tentang masa depan. Kami hanya menikmati perasaan itu dengan cara yang sederhana."
      },
      {
        "kind": "text",
        "text": "Ketika naik ke kelas enam, kebiasaan saling berkirim surat masih berlanjut. Pada masa itu, Ibu juga menjadi guru yang mengajar kami. Ia mengenal gadis itu dan, seingatku, mengetahui adanya perasaan di antara kami. Kedekatan dengan keluarga masing-masing membuat kenangan masa sekolah dasar tersebut terasa semakin hangat. Namun, meski keadaan di sekitar kami begitu akrab, rasa malu dalam diriku tidak pernah benar-benar hilang. Sampai akhir masa sekolah dasar, aku tetap belum memiliki keberanian untuk mengajaknya berbicara secara langsung."
      },
      {
        "kind": "text",
        "text": "Barangkali itulah yang membuat kisah ini berbeda. Aku menyukainya tanpa harus selalu berada di dekatnya, ingin menjaganya tanpa merasa berhak atas dirinya, dan belajar bahwa perasaan tidak harus dipaksakan agar dapat memiliki arti. Di balik banyaknya kata yang pernah kutuliskan untuknya, tetap ada satu keberanian yang belum kumiliki, yakni menyampaikan perasaanku ketika ia berada tepat di hadapanku."
      },
      {
        "kind": "text",
        "text": "Ketika masa sekolah dasar berakhir, kehidupan membawa kami menuju jalan masing-masing. Surat-surat itu pun menjadi bagian dari masa kecil yang menyisakan begitu banyak kenangan. Aku tidak pernah menyangka bahwa gadis di ruang kelas yang dahulu begitu sulit kusapa akan kembali hadir dalam perjalananku. Saat itu, aku mengira kisah kami telah selesai bersama berakhirnya masa sekolah dasar, tanpa mengetahui bahwa waktu masih menyimpan sesuatu yang lain untuk kami."
      }
    ]
  },
  {
    "slug": "bab-2",
    "order": 5,
    "label": "Bab II",
    "title": "Ketika Waktu Mempertemukan Kami Kembali",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Setelah meninggalkan bangku sekolah dasar, aku tidak lagi terbiasa melihatnya setiap hari. Kami melanjutkan pendidikan di tempat yang berbeda, dan jarak perlahan mengubah kebiasaan yang dahulu terasa begitu dekat. Surat-surat yang pernah menjadi penghubung di antara kami tidak lagi mewarnai keseharianku. Kehidupan mulai memperkenalkanku kepada lingkungan dan orang-orang baru, tetapi di suatu tempat dalam ingatan, masih ada seorang gadis yang kukenal sejak masa kanak-kanak."
      },
      {
        "kind": "text",
        "text": "Tiga tahun berlalu sebelum akhirnya kami kembali menempuh pendidikan di sekolah yang sama. Namun, masa awal sekolah menengah atas tidak berjalan sebagaimana yang kubayangkan. Pandemi membuat sebagian besar kegiatan belajar berlangsung dari rumah, sementara kesempatan bertemu di sekolah terbatas oleh pembagian jadwal. Kami berada di lingkungan yang sama lagi, tetapi keadaan belum memberi banyak kesempatan untuk benar-benar saling mengenal kembali. Aku pun menjalani hari-hari sebagaimana biasanya, tanpa mengetahui bahwa perasaan yang dahulu kusimpan ternyata belum sepenuhnya pergi."
      },
      {
        "kind": "text",
        "text": "Memasuki kelas sebelas, pada tahun 2021, sebuah kejadian sederhana membuatku kembali memikirkan dirinya. Dari seorang teman dekat, aku mengetahui bahwa ia sedang dekat dengan seseorang yang juga kukenal. Kabar itu membuatku merasakan sesuatu yang sudah lama tidak kurasakan. Aku cemburu. Padahal, setelah sekian lama berjauhan, aku tidak memiliki alasan untuk merasa berhak atas dirinya. Tetapi perasaan itu hadir begitu saja, seakan mengingatkanku bahwa gadis yang pernah kusukai semasa kecil masih memiliki tempat tersendiri dalam hatiku."
      },
      {
        "kind": "text",
        "text": "Selama bertahun-tahun, aku terbiasa menjadi seseorang yang menyimpan perasaannya dalam diam. Kali ini, aku tidak ingin kembali melakukan hal yang sama. Setelah mempertimbangkan keberanian yang selama ini begitu sulit kutemukan, akhirnya aku menghubunginya dan mengajaknya pergi menonton film di bioskop. Ajakan itu mungkin terdengar biasa bagi orang lain, tetapi bagiku, yang dahulu bahkan tidak berani menyapanya di ruang kelas, itu merupakan sebuah langkah yang cukup besar. Untuk pertama kalinya, aku tidak lagi memerlukan surat dan bantuan teman untuk menyampaikan sesuatu kepadanya."
      },
      {
        "kind": "text",
        "text": "Pertemuan itu menjadi awal bagi kami untuk kembali mengenal satu sama lain. Aku tidak lagi berhadapan dengan gadis kecil yang dahulu kulihat di ruang kelas, melainkan seseorang yang telah tumbuh dengan kehidupan, pemikiran, dan caranya sendiri dalam memandang dunia. Ia masih menjadi sosok yang kukagumi, tetapi kini aku juga melihat kemandirian dan kekuatan dalam dirinya. Ada banyak hal yang telah berubah, dan justru perubahan itulah yang membuat pertemuan kami kembali terasa begitu berarti."
      },
      {
        "kind": "text",
        "text": "Sejak saat itu, kami perlahan menjadi semakin dekat. Tidak pernah ada sebuah pernyataan resmi yang menandai dimulainya hubungan kami. Kami berdua telah saling mengenal cukup lama sehingga kedekatan itu tumbuh melalui kebiasaan, perhatian, dan cerita-cerita yang kami bagikan. Setelah sekian lama hanya mengenalnya melalui ingatan dan surat-surat masa kecil, akhirnya aku memiliki kesempatan untuk berbicara dengannya, mendengarkan ceritanya, serta memahami dirinya dengan cara yang sebelumnya tidak pernah kubayangkan."
      },
      {
        "kind": "text",
        "text": "Meskipun kini kami lebih dekat, aku masih membawa sebagian dari sikap yang kumiliki sejak dulu. Aku tetap ingin menjaganya dan menghormati batas-batas yang kupercaya, tanpa merasa perlu membuktikan sebuah perasaan melalui kedekatan fisik yang berlebihan. Ada kalanya aku terlihat terlalu berhati-hati, tetapi bagiku, menyayangi seseorang berarti juga mampu menahan diri dan menghargainya. Aku hanya belum menyadari bahwa menjaga sebuah hubungan kelak juga menuntut keberanian untuk berbicara, mendengarkan, serta memahami perasaan orang lain dengan lebih baik."
      },
      {
        "kind": "text",
        "text": "Menjelang akhir tahun 2021, aku menjalani hari-hari dengan harapan yang cukup sederhana. Aku senang karena seseorang yang dahulu hanya menjadi kenangan kembali hadir di dalam kehidupanku. Aku masih memiliki keluarga, masa depan yang ingin kuperjuangkan, dan begitu banyak hal yang ingin kulakukan. Saat itu, aku tidak pernah membayangkan bahwa beberapa waktu kemudian, kehidupan akan membawaku menghadapi sebuah kehilangan yang mengubah hampir seluruh caraku memandang dunia."
      }
    ]
  },
  {
    "slug": "bab-3",
    "order": 6,
    "label": "Bab III",
    "title": "Pagi Ketika Duniaku Berubah",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Awal tahun 2022 semestinya menjadi permulaan yang menyenangkan. Aku masih duduk di kelas sebelas SMA, dan kehidupan perlahan kembali menemukan iramanya setelah masa pandemi. Banyak hal yang ingin kulakukan, banyak rencana yang ingin kuwujudkan, dan seseorang yang kembali hadir dalam hidupku membuat hari-hari terasa lebih berarti. Aku menyambut tahun itu dengan harapan yang sederhana, tanpa mengetahui bahwa baru tiga hari berjalan, aku akan menghadapi kenyataan yang tidak pernah siap kuterima."
      },
      {
        "kind": "text",
        "text": "Senin, 3 Januari 2022, sekitar pukul sembilan pagi, kabar dari rumah sakit datang. Tidak lama kemudian, kabar duka itu terdengar melalui pengeras suara masjid. Ibu telah berpulang. Kata-kata itu begitu singkat, tetapi maknanya jauh lebih besar daripada apa pun yang mampu kupahami saat itu. Rasanya sulit menerima bahwa seseorang yang selama ini menjadi bagian begitu penting dalam kehidupanku tidak akan lagi hadir di hari-hari berikutnya."
      },
      {
        "kind": "text",
        "text": "Sejak kabar itu datang, rumah kami mulai dipenuhi kesibukan. Di tengah kesedihan, keluarga harus mempersiapkan segala sesuatu untuk pemakaman Ibu. Teman-temanku dari SMA turut memberikan sumbangan, sementara teman-teman dan para guru datang ke rumah untuk menyampaikan belasungkawa. Di tengah suasana duka, perhatian mereka menjadi sesuatu yang sangat berarti bagiku dan keluarga. Kehadiran mereka membuatku menyadari bahwa di saat-saat tersulit dalam kehidupan, masih ada orang-orang yang bersedia meluangkan waktu untuk menemani dan memberikan kekuatan."
      },
      {
        "kind": "text",
        "text": "Ibu telah lama hidup dengan penyakit jantung yang dideritanya sejak kecil. Di balik kondisi kesehatannya, ia tetap menjalani kehidupan dan tanggung jawabnya sebagai seorang ibu dan guru. Aku masih mengingat masa ketika ia mengajar kami di kelas enam, saat aku dan gadis itu masih begitu malu untuk saling berbicara. Kenangan itu kini terasa berbeda. Dahulu, kehadiran Ibu merupakan sesuatu yang begitu biasa dalam hidupku; kini, justru hal-hal biasa itulah yang paling ingin kurasakan kembali."
      },
      {
        "kind": "text",
        "text": "Seiring berjalannya waktu, aku mulai memahami bahwa kehilangan tidak berakhir ketika hari berkabung berlalu. Ia hadir dalam keseharian, dalam keinginan untuk menceritakan sesuatu, dalam sebuah pencapaian yang ingin kubagikan, dan dalam saat-saat ketika aku hanya ingin kembali menjadi seorang anak. Aku masih harus bersekolah, masih harus menjalani kehidupan, sementara ada bagian dalam diriku yang perlahan belajar menerima bahwa rumah tidak lagi terasa sama."
      },
      {
        "kind": "text",
        "text": "Di usia ketika aku masih berusaha memahami diriku sendiri, kehidupan mengajarkanku tentang sesuatu yang jauh lebih besar daripada yang kubayangkan. Aku mulai belajar mengambil keputusan dan menghadapi persoalan-persoalan yang sebelumnya tidak pernah terlalu kupikirkan. Bukan berarti aku tidak lagi memiliki keluarga atau orang-orang yang menyayangiku. Namun, sejak kepergian Ibu, aku mulai mengerti bahwa suatu hari nanti aku harus mampu berdiri dengan kakiku sendiri, bahkan ketika tempat yang paling kurindukan tidak lagi bisa kudatangi seperti dulu."
      },
      {
        "kind": "text",
        "text": "Aku juga mulai memandang masa depanku dengan cara yang berbeda. Di balik setiap cita-cita, ada keinginan untuk menjadi seseorang yang dapat membuat Ibu bangga, meskipun ia tidak lagi bisa menyaksikan perjalanan itu secara langsung. Aku ingin melanjutkan pendidikan, memperjuangkan impian, dan menjalani kehidupan sebaik yang mampu kulakukan. Tentu saja, keinginan itu tidak membuat segalanya menjadi mudah. Masih ada kesedihan yang harus kuterima dan banyak hal yang belum kupahami."
      },
      {
        "kind": "text",
        "text": "Seandainya waktu dapat memberiku kesempatan untuk bertemu dengannya sekali lagi, mungkin bukan sebuah pencapaian besar yang pertama-tama ingin kuceritakan. Aku hanya ingin duduk di dekatnya dan berbicara tentang hari-hariku, sebagaimana seorang anak yang masih memiliki tempat untuk pulang. Kini, ketika ada sesuatu yang ingin kusampaikan, aku belajar menitipkannya kepada Allah melalui doa. Semoga setiap langkah baik yang kuusahakan menjadi bagian dari caraku menghormati cinta yang telah Ibu berikan."
      },
      {
        "kind": "text",
        "text": "Pagi itu tidak menghentikan perjalanan hidupku, tetapi mengubah cara aku menjalaninya. Aku membawa rindu yang tidak selalu dapat kuungkapkan, bersama harapan yang masih ingin kuperjuangkan. Ketika akhirnya memasuki tahun terakhir di bangku sekolah, aku mulai memikirkan jalan yang akan kutempuh setelah lulus. Aku belum tahu berapa banyak penolakan yang menungguku, atau seberapa jauh kehidupan akan membawaku dari rumah. Yang kutahu, aku harus tetap melangkah."
      }
    ]
  },
  {
    "slug": "bab-4",
    "order": 7,
    "label": "Bab IV",
    "title": "Pintu yang Akhirnya Terbuka",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Di tahun terakhirku di bangku sekolah, masa depan mulai terasa semakin dekat. Dahulu, aku hanya perlu memikirkan pelajaran dan apa yang akan kulakukan keesokan harinya. Kini, aku harus mulai memilih jalan yang akan menentukan beberapa tahun berikutnya dalam hidupku. Aku memiliki impian untuk melanjutkan pendidikan ke perguruan tinggi, sebuah keinginan yang ingin kuperjuangkan dengan sungguh-sungguh. Sejak kepergian Ibu, impian itu juga menjadi salah satu alasan bagiku untuk terus berjalan."
      },
      {
        "kind": "text",
        "text": "Kesempatan mengikuti seleksi perguruan tinggi melalui jalur prestasi membuatku semakin bersemangat. Aku mendaftar ke berbagai universitas dengan keyakinan bahwa setidaknya ada satu tempat yang akan menerimaku. Namun, setiap kali menantikan hasil seleksi, aku kembali dihadapkan pada penolakan. Aku mencoba lagi, menunggu lagi, dan kembali menerima kenyataan yang sama. Semakin banyak kesempatan yang berlalu, semakin sulit bagiku untuk mempertahankan keyakinan bahwa segala sesuatu akan berjalan sesuai rencana."
      },
      {
        "kind": "text",
        "text": "Aku memang cukup keras kepala ketika menginginkan sesuatu. Ada perguruan tinggi yang begitu ingin kumasuki, sampai rasanya sulit membayangkan diriku berada di tempat lain. Setiap penolakan terasa seperti sedikit demi sedikit kehilangan masa depan yang telah kususun dalam pikiran. Akan tetapi, di balik rasa kecewa itu, aku masih menyimpan keinginan untuk belajar dan tumbuh. Jika jalan yang kuinginkan belum terbuka, aku harus berani mencari jalan lain."
      },
      {
        "kind": "text",
        "text": "Pada tengah malam, 27 Mei 2023, aku kembali menyelesaikan sebuah pendaftaran. Kali ini, pilihanku jatuh pada sebuah perguruan tinggi di Yogyakarta. Setelah sekian banyak percobaan, aku tidak lagi berani berharap terlalu jauh. Aku hanya ingin memberikan diriku satu kesempatan lagi, sebelum benar-benar memikirkan apa yang harus kulakukan selanjutnya. Aku tidak menyangka bahwa sebuah keputusan yang kuambil malam itu akan mengubah arah perjalananku."
      },
      {
        "kind": "text",
        "text": "Siang harinya, aku sedang menghabiskan waktu bersama gadis itu dan sepasang teman kami. Di tengah kebersamaan tersebut, sekitar pukul setengah satu, aku memeriksa pengumuman hasil seleksi. Kali ini aku tidak menemukan penolakan. Namaku akhirnya tercatat sebagai mahasiswa yang diterima di program studi Teknik Mesin, Universitas Muhammadiyah Yogyakarta. Setelah berulang kali membuka pengumuman dengan perasaan cemas dan menutupnya dengan kecewa, akhirnya aku membaca sebuah kabar yang membuatku bisa bernapas lebih lega."
      },
      {
        "kind": "text",
        "text": "Aku senang bahwa kabar itu datang ketika aku sedang bersamanya. Gadis yang dahulu hanya bisa kuajak bertukar surat melalui teman, kini berada di dekatku ketika salah satu pintu menuju masa depanku terbuka. Waktu telah membawa kami begitu jauh dari ruang kelas tempat pertama kali aku mengenalnya. Hari itu bukan hanya tentang diterimanya aku di sebuah perguruan tinggi, melainkan juga tentang sebuah kenangan bahagia bersama seseorang yang telah lama menjadi bagian dari hidupku."
      },
      {
        "kind": "text",
        "text": "Dengan persetujuan Ayah, aku menerima kesempatan itu tanpa banyak keraguan. Di antara rasa syukur atas kabar baik tersebut, aku kembali teringat kepada Ibu. Andai ia masih ada, tentu ada banyak hal yang ingin kuceritakan, mulai dari penolakan-penolakan yang pernah kuhadapi hingga akhirnya aku menemukan tempat untuk melanjutkan pendidikan. Aku tidak lagi bisa menyampaikan semuanya secara langsung. Namun, aku percaya bahwa doa dan kesungguhan dalam menjalani kesempatan itu merupakan salah satu cara untuk tetap membawa cinta Ibu dalam perjalananku."
      },
      {
        "kind": "text",
        "text": "September 2023 mempertemukanku dengan kehidupan yang sama sekali baru. Aku memasuki dunia perkuliahan dengan semangat yang besar, membawa berbagai rencana dan tekad untuk menyelesaikan pendidikan dalam tiga setengah tahun. Saat itu, aku mengira bahwa bagian tersulit dari perjuanganku telah berlalu karena akhirnya aku memperoleh kesempatan yang selama ini kucari. Aku belum tahu bahwa kelak impian-impian itu akan membawaku lebih jauh dari yang kubayangkan, sekaligus mengajarkanku bahwa tidak semua perjalanan akan berakhir sesuai dengan rencana awal."
      }
    ]
  },
  {
    "slug": "bab-5",
    "order": 8,
    "label": "Bab V",
    "title": "Sejauh Apa Aku Harus Pergi?",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "September 2023 menjadi awal kehidupanku sebagai mahasiswa. Aku memasuki lingkungan kampus dengan semangat yang besar, terlebih setelah semua perjuangan untuk sampai ke sana. Sejak awal, aku sudah menetapkan target untuk menyelesaikan studi dalam waktu tiga setengah tahun. Aku ingin belajar dengan sungguh-sungguh, memperoleh hasil yang baik, dan membuktikan kepada diriku sendiri bahwa kesempatan yang akhirnya kudapatkan tidak akan kusia-siakan."
      },
      {
        "kind": "text",
        "text": "Masa perkenalan kampus mempertemukanku dengan banyak wajah baru, mulai dari kegiatan di tingkat universitas hingga fakultas dan program studi. Suasana itu berbeda dari kehidupan sekolah yang selama ini kukenal. Di kampus, tidak ada lagi seseorang yang setiap hari mengingatkanku tentang pekerjaan yang harus kuselesaikan. Aku mulai menyusun waktuku sendiri, menentukan hal-hal yang perlu kuutamakan, dan belajar bertanggung jawab atas keputusan-keputusan kecil yang kuambil. Semuanya terasa baru, tetapi justru itulah yang membuatku begitu bersemangat menjalaninya."
      },
      {
        "kind": "text",
        "text": "Sebagai mahasiswa Teknik Mesin, aku mulai terbiasa dengan kesibukan perkuliahan, tugas, dan berbagai hal baru yang harus kupelajari. Hari-hariku lebih banyak kuhabiskan untuk mengejar target akademik. Aku cukup menikmati proses itu, meskipun tidak semua hal mudah kupahami sejak pertama kali mempelajarinya. Aku menyukai perasaan ketika sesuatu yang semula rumit akhirnya dapat kupahami melalui usaha sendiri. Saat itu, aku merasa sedang berjalan menuju masa depan yang telah lama kubayangkan."
      },
      {
        "kind": "text",
        "text": "Memasuki semester ketiga dan keempat, beberapa hal mulai berubah. Pencapaian akademikku tidak lagi sepenuhnya sesuai dengan target, sementara rencana yang sebelumnya kususun mulai bergeser. Di tengah perjalanan itu, aku menemukan kesempatan mengikuti program gelar ganda di Taiwan. Kesempatan tersebut membuatku tertarik untuk mencoba sesuatu yang berbeda. Aku ingin memperluas pengalaman, mengenal cara belajar di lingkungan lain, dan melihat sejauh mana aku mampu berkembang di luar tempat yang sudah kukenal."
      },
      {
        "kind": "text",
        "text": "Pada semester kelima, aku akhirnya melanjutkan pendidikan di Taiwan. Keberangkatan itu membawa harapan yang cukup besar. Aku membayangkan pengalaman baru yang mungkin tidak akan kudapatkan apabila hanya bertahan di lingkungan yang sama. Namun, setelah menjalaninya sendiri, aku mulai memahami bahwa belajar jauh dari rumah bukan hanya tentang menghadapi mata kuliah yang berbeda. Ada lingkungan baru, kebiasaan baru, dan kehidupan sehari-hari yang harus kujalani tanpa banyak hal yang selama ini membuatku merasa nyaman."
      },
      {
        "kind": "text",
        "text": "Ada banyak hal yang kusukai dari kehidupan di Taiwan. Kota-kotanya terasa maju, bersih, aman, dan tertata dengan baik. Aku menikmati suasana yang nyaman dan ketertiban dalam kehidupan sehari-hari, meskipun biaya hidup di sana relatif lebih tinggi daripada yang biasa kujalani. Bahkan setelah kembali ke Indonesia, ada kalanya aku merindukan suasana itu. Pengalaman tinggal di Taiwan meninggalkan kenangan yang menyenangkan, dan bukan karena aku tidak menyukai tempat itu kemudian aku memilih pulang."
      },
      {
        "kind": "text",
        "text": "Kesulitan yang kurasakan lebih banyak berasal dari kehidupan akademik. Aku menghadapi mata kuliah yang tidak selalu sesuai dengan kemampuanku, sementara perbedaan bahasa dan cara berkomunikasi membuatku tidak mudah memahami penjelasan selama perkuliahan. Aku juga tidak selalu menemukan teman yang sejalan untuk bertukar pikiran dan berbagi pengalaman. Aku berusaha menyesuaikan diri, tetapi semakin lama aku mulai mempertanyakan apakah jalur pendidikan yang sedang kutempuh masih tepat untukku."
      },
      {
        "kind": "text",
        "text": "Ada perasaan yang cukup sulit dijelaskan ketika aku memikirkan keputusan untuk pulang. Di satu sisi, aku menyukai kehidupan di sana dan masih ingin menikmati pengalaman yang belum tentu akan datang dua kali. Di sisi lain, aku harus memikirkan tujuan utama keberangkatanku, yaitu menyelesaikan pendidikan dengan baik. Aku mulai menyadari bahwa merasa nyaman tinggal di suatu tempat dan merasa cocok menjalani pendidikan di tempat itu merupakan dua hal yang berbeda. Tidak semua hal harus buruk sebelum seseorang memutuskan untuk memilih jalan lain."
      },
      {
        "kind": "text",
        "text": "Pada akhirnya, aku memilih kembali melanjutkan pendidikan di Indonesia. Sampai sekarang, aku tidak selalu tahu bagaimana harus memandang keputusan itu. Ada kalanya aku bertanya-tanya tentang apa yang mungkin terjadi seandainya aku memilih bertahan lebih lama. Kesempatan untuk menempuh pendidikan di luar negeri bukanlah sesuatu yang datang setiap hari, dan aku pernah memiliki kesempatan itu. Namun, saat mengambil keputusan untuk pulang, aku juga harus mempertimbangkan keadaan dan kemampuan yang kumiliki saat itu. Aku tidak ingin menghakimi diriku yang dahulu hanya berdasarkan apa yang kupahami hari ini."
      },
      {
        "kind": "text",
        "text": "Ketika kembali menjalani perkuliahan pada semester enam, aku berhadapan dengan persoalan yang berbeda. Aku harus menyesuaikan kembali rencana studi, menyelesaikan berbagai tanggung jawab akademik, dan mengejar waktu yang tersisa. Keinginan untuk lulus dalam tiga setengah tahun masih ada, tetapi aku tahu bahwa mewujudkannya tidak akan semudah yang dahulu kurencanakan. Tidak jarang aku merasa kewalahan. Meski begitu, aku tetap berusaha menyelesaikan satu demi satu kewajiban yang ada di hadapanku."
      },
      {
        "kind": "text",
        "text": "Entah suatu hari nanti aku akan mengenang Taiwan dengan sedikit penyesalan atau justru dengan rasa syukur yang lebih besar, aku belum benar-benar tahu. Yang jelas, aku masih merindukan banyak hal dari tempat itu. Aku pernah pergi cukup jauh untuk mengejar sebuah impian, lalu memilih kembali ketika perjalanan tersebut tidak sepenuhnya berjalan seperti yang kubayangkan. Mungkin aku memang belum mampu memahami seluruh maknanya sekarang. Sambil melanjutkan pendidikan, aku juga sedang belajar menghadapi sisi lain kehidupan, yaitu bagaimana rasanya berusaha memenuhi kebutuhan sendiri. Sebuah keinginan yang awalnya sederhana, tetapi kelak membawaku pada pengalaman yang jauh lebih rumit."
      }
    ]
  },
  {
    "slug": "bab-6",
    "order": 9,
    "label": "Bab VI",
    "title": "Ketika Impian Datang Terlambat",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Dahulu, ketika aku masih tinggal bersama Ibu, masa depan terasa begitu jauh. Aku membayangkan suatu hari nanti akan menyelesaikan pendidikan, memiliki pekerjaan yang baik, dan mampu memberikan sesuatu kepada keluargaku dari hasil usahaku sendiri. Salah satu keinginan yang kusimpan adalah mengajak Ibu ke Tanah Suci. Pada waktu itu, aku mengira masih memiliki banyak kesempatan untuk mewujudkannya. Aku hanya perlu tumbuh dewasa, bekerja keras, dan menunggu sampai waktunya tiba."
      },
      {
        "kind": "text",
        "text": "Beberapa tahun kemudian, ketika sudah menjalani kehidupan sebagai mahasiswa, keinginan untuk memiliki penghasilan sendiri mulai terasa semakin besar. Aku ingin belajar memenuhi kebutuhanku tanpa selalu bergantung kepada keluarga. Di sela-sela perkuliahan, aku mulai mencari tahu tentang berbagai hal yang dapat kupelajari di luar bidang akademik. Pada Juni 2025, seorang teman memperkenalkanku pada perdagangan valuta asing, sesuatu yang pada awalnya sama sekali belum kupahami."
      },
      {
        "kind": "text",
        "text": "Aku mempelajarinya secara diam-diam. Tidak banyak orang mengetahui apa yang sedang kulakukan, karena aku sendiri belum tahu akan dibawa ke mana oleh pengalaman baru itu. Aku mengikuti pembelajaran, mencoba, melakukan kesalahan, dan kembali belajar. Hari-hari itu memberiku kesibukan lain di luar perkuliahan. Ada rasa penasaran yang besar dalam diriku, sekaligus keinginan untuk mengetahui apakah aku benar-benar mampu memperoleh sesuatu dari usahaku sendiri."
      },
      {
        "kind": "text",
        "text": "Perlahan, hasil itu mulai terlihat. Ada beberapa kesempatan ketika aku memperoleh penghasilan yang cukup berarti, bahkan lebih besar daripada yang sebelumnya kubayangkan. Sebagai mahasiswa, tentu aku merasa senang. Beberapa hal yang dahulu hanya bisa kurencanakan kini mulai dapat kuwujudkan. Apalagi ketika aku mampu memenuhi sebagian kebutuhan pendidikanku sendiri selama berada di Taiwan, rasanya ada sedikit perubahan dalam caraku memandang masa depan."
      },
      {
        "kind": "text",
        "text": "Namun, di balik keberhasilan itu, ada kenangan yang tidak pernah benar-benar meninggalkanku. Aku kembali teringat pada impian masa kecilku tentang Ibu. Ketika dahulu membayangkan bisa mengajaknya ke Tanah Suci, aku tidak pernah memikirkan kemungkinan bahwa aku justru akan memiliki kesempatan untuk memperoleh penghasilan setelah beliau tiada. Aku pernah begitu sibuk memikirkan apa yang ingin kuberikan kepadanya, tanpa menyadari bahwa waktu untuk memberikan semua itu ternyata tidak sepanjang yang kubayangkan."
      },
      {
        "kind": "text",
        "text": "Aku tidak menyesali setiap kebahagiaan yang kurasakan pada masa itu. Aku tetap bersyukur karena Allah memberiku kesempatan untuk belajar, memperoleh pengalaman, dan memenuhi beberapa kebutuhan melalui hasil usahaku sendiri. Akan tetapi, terkadang kebahagiaan itu datang bersama rasa rindu. Rasanya ingin menceritakan kepada Ibu bahwa anaknya sudah mulai belajar berdiri sendiri. Bukan karena aku merasa telah menjadi seseorang yang berhasil, melainkan karena aku ingin ia tahu bahwa aku masih berusaha memperjuangkan kehidupan yang dahulu pernah kuimpikan."
      },
      {
        "kind": "text",
        "text": "Tidak semua hari berjalan baik. Ada masa ketika hasil yang telah kuperoleh harus hilang, lalu aku mencoba bangkit dan memulainya kembali. Pada waktu itu, aku masih begitu yakin bahwa selama aku memiliki kemauan untuk mencoba, semuanya dapat kukembalikan. Setiap kali berhasil memperoleh sesuatu lagi, keyakinan itu semakin kuat. Aku belum menyadari betapa mudahnya keinginan yang awalnya sederhana berubah menjadi sebuah ambisi yang sulit dibatasi."
      },
      {
        "kind": "text",
        "text": "Seandainya aku dapat kembali berbicara dengan Ibu, mungkin aku tidak akan menceritakan berapa banyak yang pernah kudapatkan. Aku hanya ingin berbagi cerita tentang perjalanan kuliahku, tentang tempat-tempat baru yang pernah kukunjungi, dan tentang segala sesuatu yang sedang kuusahakan. Ada begitu banyak hal sederhana yang ingin kusampaikan kepadanya. Kini, ketika impian untuk membahagiakannya tidak lagi dapat kuwujudkan dengan cara yang dahulu kubayangkan, aku hanya bisa membawa namanya dalam doa-doaku."
      },
      {
        "kind": "text",
        "text": "Aku pernah mengira bahwa memiliki penghasilan sendiri akan membuat kehidupanku terasa lebih mudah. Dalam beberapa hal, memang demikian. Namun, aku juga mulai mengenal sebuah persoalan yang belum pernah benar-benar kupahami: bagaimana menjaga sesuatu setelah berhasil memperolehnya. Keinginan untuk membangun masa depan masih ada, tetapi aku belum belajar kapan harus merasa cukup. Di situlah perjalanan yang awalnya ingin kujadikan jalan menuju kemandirian perlahan berubah menjadi sesuatu yang lebih sulit kukendalikan."
      }
    ]
  },
  {
    "slug": "bab-7",
    "order": 10,
    "label": "Bab VII",
    "title": "Harga dari Sebuah Ambisi",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Aku masih mengingat malam ketika hasil yang telah kukumpulkan selama beberapa bulan hilang dalam waktu yang begitu singkat. Sebelumnya, aku begitu yakin bahwa aku mampu mengendalikan apa yang sedang kulakukan. Aku telah beberapa kali memperoleh hasil yang baik, dan pengalaman itu membuatku merasa bahwa aku mulai memahami dunia yang baru kupelajari. Namun, pada malam di bulan September 2025 itu, keyakinan yang selama ini kubangun perlahan runtuh bersama apa yang telah kudapatkan."
      },
      {
        "kind": "text",
        "text": "Aku tidak segera berhenti. Setelah kehilangan itu, hal pertama yang kupikirkan justru bagaimana memperoleh semuanya kembali. Aku merasa pernah berhasil sebelumnya, sehingga meyakinkan diriku bahwa aku tentu masih mampu mengulanginya. Aku kembali belajar dan mencoba dengan harapan dapat memperbaiki kesalahan yang telah kulakukan. Pada beberapa kesempatan berikutnya, aku memang kembali memperoleh hasil yang cukup baik. Keberhasilan itu membuatku merasa bahwa kejadian sebelumnya hanyalah sebuah kesalahan yang telah berhasil kulewati."
      },
      {
        "kind": "text",
        "text": "Menjelang akhir tahun 2025, aku sempat menikmati hasil dari usahaku sendiri. Sebagian kugunakan untuk memenuhi kebutuhan perkuliahan, sementara sebagian lain kugunakan untuk membeli sesuatu yang sudah lama kuinginkan. Ada rasa puas ketika aku mampu memenuhi keinginanku tanpa meminta bantuan keluarga. Namun, aku tidak cukup memahami bahwa keberhasilan tersebut belum tentu akan berlangsung selamanya. Aku mulai terbiasa dengan perasaan mampu mendapatkan sesuatu dalam waktu singkat, dan tanpa sadar semakin sulit menerima ketika kenyataan tidak lagi berjalan seperti itu."
      },
      {
        "kind": "text",
        "text": "Memasuki April 2026, keadaan mulai berubah. Kerugian kembali datang, dan kali ini aku semakin sulit menerima bahwa apa yang pernah kumiliki perlahan berkurang. Alih-alih mengambil jarak dan menilai kembali keadaanku, aku terus berusaha mengembalikan apa yang telah hilang. Setiap kali gagal, aku ingin mencoba sekali lagi. Aku selalu merasa masih ada kesempatan berikutnya yang dapat memperbaiki semuanya, meskipun keputusan-keputusan itu justru membuat keadaanku semakin sulit."
      },
      {
        "kind": "text",
        "text": "Pada suatu titik, aku mulai merelakan beberapa barang yang sebelumnya kubeli dengan hasil usahaku sendiri. Ada barang yang kulepas dengan harapan uangnya bisa kugunakan untuk memulai kembali. Namun, ketika hasil yang kuharapkan tidak datang, aku hanya bisa menerima kenyataan bahwa barang itu sudah tidak lagi kumiliki, begitu pula uang yang telah kugunakan. Aku menyesali keputusan tersebut, bukan semata-mata karena kehilangan barang, melainkan karena akhirnya menyadari betapa sedikitnya pertimbangan yang kuberikan sebelum mengambil tindakan."
      },
      {
        "kind": "text",
        "text": "Ketika kembali melanjutkan perkuliahan pada semester enam, tanggung jawab akademikku masih menunggu. Aku perlu mengurus tempat tinggal, memenuhi kebutuhan sehari-hari, dan mengejar target studi yang telah lama kutetapkan. Di tengah semua itu, keadaan keuanganku tidak lagi seperti sebelumnya. Ada hal-hal yang dahulu terasa mudah kupenuhi, tetapi kini harus kupikirkan dengan lebih hati-hati. Aku mulai merasakan betapa beratnya kehidupan ketika satu keputusan yang keliru dapat memengaruhi begitu banyak bagian lain."
      },
      {
        "kind": "text",
        "text": "Hal yang paling sulit kuhadapi bukan sekadar kehilangan uang. Aku juga harus berhadapan dengan rasa kecewa terhadap diriku sendiri. Aku pernah merasa bangga karena dapat memenuhi beberapa kebutuhan dari hasil usahaku, tetapi kini aku melihat bahwa aku belum cukup dewasa dalam menjaga apa yang telah kumiliki. Keinginanku untuk hidup mandiri sebenarnya tidak salah. Yang membuatku terjatuh adalah caraku memaksakan diri untuk mencapainya dengan terlalu cepat, bahkan ketika keadaan telah menunjukkan bahwa aku perlu berhenti dan mempertimbangkan langkah berikutnya."
      },
      {
        "kind": "text",
        "text": "Menjelang pertengahan tahun 2026, aku semakin memahami bahwa tidak semua hal yang hilang harus segera dikembalikan. Meski demikian, memahami sesuatu dan benar-benar mampu melakukannya adalah dua hal yang berbeda. Aku masih beberapa kali mengulangi kesalahan yang sama, masih terbiasa berharap keadaan akan segera membaik, dan masih merasa sulit menerima bahwa aku perlu memulai lagi dari tempat yang jauh berbeda. Aku belum menjadi seseorang yang sepenuhnya mampu mengendalikan ambisinya."
      },
      {
        "kind": "text",
        "text": "Di tengah keadaan yang belum benar-benar pulih itu, sebuah tanggung jawab baru telah menungguku. Aku harus menjalani kegiatan pengabdian kepada masyarakat sebagai bagian dari perkuliahan. Pada awalnya, aku hanya memikirkan bagaimana menyelesaikannya dengan baik, sebagaimana tugas-tugas akademik yang lain. Aku belum tahu bahwa kegiatan tersebut akan mempertemukanku dengan orang-orang baru, tanggung jawab yang lebih besar, dan pelajaran tentang kehidupan yang sulit kulupakan."
      }
    ]
  },
  {
    "slug": "bab-8",
    "order": 11,
    "label": "Bab VIII",
    "title": "Tiga Puluh Hari yang Mengajarkanku Kehidupan",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Menjelang pertengahan tahun 2026, aku mulai mempersiapkan diri untuk menjalani Kuliah Kerja Nyata. Setelah sekian lama terbiasa dengan kehidupan perkuliahan yang berpusat pada tugas dan pencapaian akademik, kegiatan ini akan mempertemukanku dengan pengalaman yang berbeda. Aku harus tinggal bersama orang-orang yang sebelumnya belum begitu kukenal, bekerja dalam satu kelompok, dan menjalani keseharian di tengah masyarakat. Aku belum tahu banyak tentang apa yang akan kuhadapi selama berada di sana."
      },
      {
        "kind": "text",
        "text": "Ketika kelompok kami mulai melakukan pertemuan dan membagi tanggung jawab, aku terpilih menjadi ketua. Selama ini aku bukan seseorang yang memiliki banyak pengalaman dalam organisasi, apalagi memimpin sebuah kelompok dengan berbagai karakter dan cara berpikir. Aku lebih terbiasa mengatur urusan serta targetku sendiri. Namun, kali ini aku harus belajar mempertimbangkan kepentingan orang lain dalam setiap keputusan yang kuambil. Sebelum kegiatan dimulai, kami sempat mengunjungi desa untuk mengenal lingkungan dan mempersiapkan rencana yang akan kami jalankan."
      },
      {
        "kind": "text",
        "text": "Pada pagi hari tanggal 29 Juli 2026, kami mengikuti kegiatan penerjunan bersama kelompok-kelompok mahasiswa lain di balai padukuhan. Sejak hari itu, posko menjadi tempat tinggal kami selama kurang lebih satu bulan. Minggu pertama sebenarnya belum dipenuhi oleh kegiatan yang berarti. Kami lebih banyak menyesuaikan diri, mengenal satu sama lain, dan membiasakan diri dengan lingkungan sekitar. Rasanya seperti memindahkan kehidupan sehari-hari ke sebuah tempat baru, sebelum benar-benar memahami apa yang harus kami lakukan di sana."
      },
      {
        "kind": "text",
        "text": "Posko kami berada di tepi sebuah jalan yang sering dilalui warga menuju ladang. Hampir setiap hari ada orang-orang yang melintas, mulai dari anak-anak hingga orang-orang yang lebih tua. Pak Dukuh berpesan agar kami membiasakan diri menyapa mereka. Dari hal sederhana itu, kami mulai mengenal suasana desa dan orang-orang yang tinggal di sekitarnya. Aku menyadari bahwa sebelum datang membawa berbagai rencana, kami perlu terlebih dahulu belajar menjadi bagian dari lingkungan yang telah menerima kehadiran kami."
      },
      {
        "kind": "text",
        "text": "Memasuki minggu kedua, kami mulai menjalankan program kerja yang telah dipersiapkan bersama dan disetujui oleh Pak Dukuh. Salah satu kegiatan yang terus kami lakukan hingga menjelang akhir masa pengabdian adalah mendampingi anak-anak belajar mengaji di beberapa masjid dan musala. Setiap sore, kami menghabiskan waktu bersama mereka untuk membaca Al-Qur'an, mengenalkan dasar-dasar fikih, dan membicarakan hal-hal sederhana yang dekat dengan kehidupan sehari-hari. Kami berusaha membuat kegiatan itu menyenangkan melalui pertanyaan, kuis, dan interaksi yang sesuai dengan dunia mereka."
      },
      {
        "kind": "text",
        "text": "Di antara berbagai kesibukan selama KKN, waktu bersama anak-anak menjadi salah satu kenangan tersendiri. Mereka membawa suasana yang berbeda dari kehidupan perkuliahan yang selama ini kukenal. Menghadapi mereka membuatku belajar bahwa menyampaikan sesuatu tidak selalu membutuhkan penjelasan yang panjang. Terkadang, cara yang sederhana dan menyenangkan justru membuat seseorang lebih mudah memahami apa yang ingin kita ajarkan. Tanpa terasa, kegiatan yang semula hanya merupakan bagian dari program kerja menjadi bagian dari keseharian kami di desa."
      },
      {
        "kind": "text",
        "text": "Pertengahan Agustus membawa suasana yang semakin ramai. Kami berada di tengah persiapan perayaan Hari Kemerdekaan, ketika masyarakat mulai mengadakan berbagai perlombaan dan kegiatan bersama. Kami ikut membantu menjadi panitia, mendukung jalannya perlombaan, serta terlibat dalam kegiatan budaya, termasuk pertunjukan ketoprak. Di sela-selanya, kami juga mengikuti pengajian rutin bersama warga. Hari-hari yang sebelumnya terasa cukup tenang perlahan dipenuhi kesibukan, pertemuan, dan pengalaman yang membuat kami semakin mengenal kehidupan masyarakat di tempat itu."
      },
      {
        "kind": "text",
        "text": "Kami juga memiliki kesempatan untuk mendampingi kelompok ibu-ibu yang mengembangkan produk berbahan dasar lidah buaya. Bersama mereka, kami membicarakan berbagai kemungkinan untuk meningkatkan kualitas produk dan memperluas jangkauan pemasarannya. Kami turut membantu menyiapkan sebuah website sederhana sebagai sarana memperkenalkan produk tersebut. Pengalaman itu membuatku melihat bahwa pengetahuan yang diperoleh selama kuliah dapat memiliki arti yang berbeda ketika digunakan untuk membantu kebutuhan nyata di tengah masyarakat."
      },
      {
        "kind": "text",
        "text": "Tentu saja, tidak semua hari yang kami lewati terasa menyenangkan. Sebagai ketua, aku harus menghadapi berbagai perbedaan pendapat, kesibukan yang berjalan bersamaan, dan tanggung jawab yang tidak selalu mudah kuselesaikan. Pada beberapa kesempatan, evaluasi terhadap caraku menjalankan peran itu terasa cukup berat. Ada masukan yang sulit kuterima pada awalnya, tetapi aku mencoba mengingat bahwa aku masih memiliki banyak kekurangan. Aku berusaha memahami apa yang dapat kuperbaiki, sekalipun tidak semua hal berjalan sebagaimana yang kuharapkan."
      },
      {
        "kind": "text",
        "text": "Di balik berbagai kegiatan tersebut, ada persoalan pribadi yang sedang kuhadapi. Keadaan keuanganku saat itu benar-benar tidak baik. Kiriman bulanan yang sebelumnya kuandalkan sudah tidak lagi datang, sementara kebutuhan sehari-hari tetap harus kupenuhi. Ada masa ketika aku harus memikirkan bagaimana mendapatkan makanan dan bertahan sampai kegiatan berakhir. Dana bantuan dari kampus menjadi salah satu hal yang sangat berarti bagiku saat itu. Di tengah kesibukan mengurus berbagai tanggung jawab kelompok, aku juga sedang berusaha mengurus kehidupanku sendiri."
      },
      {
        "kind": "text",
        "text": "Menjelang minggu terakhir, kami masih mengikuti berbagai kegiatan bersama warga, termasuk sebuah pengajian yang diselenggarakan di tingkat kelurahan. Hari-hari mulai terasa berbeda ketika masa pengabdian semakin dekat dengan akhir. Lingkungan yang awalnya asing sudah menjadi bagian dari keseharian kami. Jalan di depan posko, kegiatan sore bersama anak-anak, dan kesibukan bersama masyarakat merupakan hal-hal sederhana yang kemudian menjadi kenangan dari perjalanan ini."
      },
      {
        "kind": "text",
        "text": "Ketika kegiatan itu berakhir pada 27 Agustus 2026, aku pulang membawa lebih banyak pengalaman daripada yang semula kubayangkan. Ada kebersamaan yang menyenangkan, perbedaan yang tidak selalu mudah diselesaikan, serta pelajaran yang membuatku lebih memahami diriku sendiri. Aku tidak merasa telah menjadi seorang pemimpin yang baik hanya karena berhasil menyelesaikan masa pengabdian tersebut. Justru aku menyadari masih banyak hal yang harus kupelajari, terutama tentang mendengarkan, menerima masukan, dan memahami bahwa setiap orang memiliki cara yang berbeda dalam menghadapi kehidupan."
      },
      {
        "kind": "text",
        "text": "Tiga puluh hari itu mengajarkanku bahwa kehidupan tidak selalu dapat dijalani dengan cara yang sama seperti mengerjakan sebuah tugas di bangku kuliah. Di tengah masyarakat, ada manusia dengan berbagai cerita, kebutuhan, dan kebiasaan yang perlu dipahami. Aku pernah belajar memikul tanggung jawab bersama ketika pada saat yang sama masih kesulitan menata kehidupanku sendiri. Setelah KKN berakhir, aku berharap dapat menyusun kembali langkah-langkahku dengan lebih baik. Namun, aku belum menyangka bahwa September yang segera datang akan membawa perubahan lain dalam kehidupanku, termasuk kehilangan seseorang yang telah lama menjadi bagian dari ceritaku."
      }
    ]
  },
  {
    "slug": "bab-9",
    "order": 12,
    "label": "Bab IX",
    "title": "September dan Segala Sesuatu yang Pergi",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Setelah KKN berakhir, aku berharap September akan memberiku kesempatan untuk menata kembali kehidupan. Ada banyak hal yang masih harus kuselesaikan, mulai dari perkuliahan hingga persoalan pribadi yang selama beberapa bulan terakhir cukup menyita pikiranku. Di antara semua itu, aku masih memiliki seseorang yang sudah begitu lama kukenal. Kehadirannya terasa akrab, seolah menjadi bagian dari kehidupan yang akan terus berjalan bersama waktu."
      },
      {
        "kind": "text",
        "text": "Rabu, 2 September 2026. Malam sudah mendekati pergantian hari ketika, sekitar pukul setengah dua belas, sebuah pesan darinya membawa kabar yang tidak pernah ingin kuterima. Kedekatan yang selama bertahun-tahun kami jalani akhirnya harus berakhir. Gadis yang kukenal sejak bangku sekolah dasar itu tidak lagi ingin melanjutkan perjalanan kami seperti sebelumnya. Malam itu, aku harus mulai menerima sebuah kenyataan yang selama ini tidak pernah benar-benar kubayangkan."
      },
      {
        "kind": "text",
        "text": "Aku teringat ruang kelas tempat pertama kali aku melihatnya. Dahulu, untuk menyampaikan sesuatu kepadanya saja aku harus menitipkan surat melalui teman-teman. Kami sempat berjauhan ketika melanjutkan sekolah di tempat yang berbeda, kemudian dipertemukan kembali pada masa SMA. Dari seorang anak yang begitu pemalu, aku akhirnya memiliki keberanian untuk menghubunginya dan mengenalnya lebih dekat. Bertahun-tahun kemudian, semua kenangan itu kembali hadir saat aku harus menerima bahwa perjalanan kami mungkin memang sampai di sini."
      },
      {
        "kind": "text",
        "text": "Tidak pernah ada sebuah pernyataan resmi yang menandai awal kedekatan kami. Kami hanya saling mengenal, berbagi cerita, dan menjalani hari-hari sebagaimana adanya. Namun, bukan berarti aku tidak pernah memikirkan masa depan bersamanya. Justru ada sebuah keinginan yang sejak lama kusimpan, yang belum sempat kusampaikan dengan sungguh-sungguh. Aku ingin menjalani hubungan yang lebih serius ketika kami sudah cukup siap untuk menghadapinya."
      },
      {
        "kind": "text",
        "text": "Selama menjalani pendidikan, aku sering membayangkan sebuah hari ketika kami telah menyelesaikan perjuangan masing-masing. Aku ingin datang ke kampusnya, mungkin menghadiri seminar hasil atau menyaksikan hari wisudanya. Aku ingin melihatnya tersenyum ketika sampai pada salah satu pencapaian yang telah lama ia perjuangkan. Setelah kami sama-sama lulus, aku berharap memiliki keberanian dan kesiapan untuk menyampaikan niatku kepadanya. Aku tidak ingin sekadar menjalani hubungan tanpa arah, melainkan datang dengan kesungguhan untuk melangkah bersama menuju sesuatu yang lebih serius."
      },
      {
        "kind": "text",
        "text": "Namun, hari yang kubayangkan itu belum sempat tiba. Perpisahan datang ketika kami masih berada di tengah perjalanan pendidikan masing-masing. Ada banyak hal yang akhirnya tidak pernah kusampaikan, termasuk rencana yang selama ini hanya kusimpan dalam pikiranku sendiri. Aku tidak tahu bagaimana ia akan menanggapinya jika aku memiliki kesempatan untuk berbicara. Mungkin itulah yang membuatnya begitu sulit diterima: aku bukan hanya kehilangan kebersamaan yang telah kami jalani, tetapi juga sebuah masa depan yang baru sebatas kuimpikan."
      },
      {
        "kind": "text",
        "text": "Pada hari-hari setelah malam itu, aku masih terbiasa memikirkan hal-hal yang dahulu ingin kuceritakan kepadanya. Ada kalanya aku bertanya kepada diriku sendiri apakah selama ini aku sudah cukup baik dalam menjaganya, atau apakah ada sesuatu yang seharusnya kusampaikan lebih awal. Namun, sebanyak apa pun pertanyaan yang muncul, aku tidak dapat memaksa waktu untuk kembali. Ia memiliki kehidupannya sendiri dan berhak menentukan jalan yang ingin ditempuhnya, sebagaimana aku pun harus belajar menentukan jalanku."
      },
      {
        "kind": "text",
        "text": "Beberapa hari kemudian, aku sempat memperoleh hasil yang cukup besar dari usahaku sendiri. Sekilas, kehidupan terasa kembali menawarkan kesempatan untuk mewujudkan beberapa impian yang sempat tertunda. Aku mulai menyusun rencana lagi, berharap keadaan yang sebelumnya terasa begitu berat perlahan akan membaik. Namun, seperti yang pernah terjadi sebelumnya, aku belum cukup mampu menjaga apa yang telah kuperoleh. Tidak lama kemudian, banyak hal yang sempat berada dalam jangkauanku kembali hilang."
      },
      {
        "kind": "text",
        "text": "September terasa begitu panjang bagiku. Dalam satu bulan, aku harus menerima berakhirnya sebuah kedekatan yang telah berlangsung selama bertahun-tahun, sekaligus menghadapi runtuhnya beberapa rencana yang sedang kuperjuangkan. Aku pernah mengira bahwa memiliki sesuatu yang besar dapat membuat kesedihan lainnya terasa lebih kecil. Namun, saat itu aku mulai memahami bahwa tidak semua hal yang hilang memiliki pengganti. Ada kenangan yang tetap kembali meskipun aku berusaha memenuhi hari-hariku dengan berbagai kesibukan."
      },
      {
        "kind": "text",
        "text": "Aku tidak ingin mengingatnya hanya melalui malam ketika kami berpisah. Sebelum hari itu, kami pernah memiliki masa-masa yang menyenangkan. Ada surat-surat kecil dari masa sekolah dasar, pertemuan kembali saat SMA, dan berbagai perjalanan yang telah kami lalui seiring bertambahnya usia. Semua itu tetap menjadi bagian dari hidupku, meskipun pada akhirnya kami tidak sampai di tempat yang dahulu kubayangkan. Perpisahan tidak menghapus kenyataan bahwa aku pernah begitu bahagia mengenalnya."
      },
      {
        "kind": "text",
        "text": "Hingga saat ini, ada bagian dari diriku yang masih merindukannya. Terkadang aku membayangkan bagaimana kabarnya, bagaimana ia menjalani perkuliahan, dan apakah semua hal yang sedang diperjuangkannya berjalan dengan baik. Aku masih berharap ia dapat menyelesaikan pendidikan dan meraih apa yang selama ini diinginkannya. Hanya saja, sekarang aku harus belajar menyampaikan harapan itu melalui doa, tanpa merasa berhak untuk selalu menjadi bagian dari kehidupannya."
      },
      {
        "kind": "text",
        "text": "Aku belum sepenuhnya tahu bagaimana akhir dari semua perasaan ini. Ada hari ketika kenangan itu terasa ringan, dan ada pula ketika aku masih bertanya-tanya tentang apa yang belum sempat terjadi di antara kami. Namun, aku tidak ingin menjadikan perpisahan sebagai alasan untuk membenci atau membuktikan sesuatu kepadanya. Aku ingin belajar menjadi lebih dewasa, menyelesaikan tanggung jawabku, dan memperbaiki kehidupanku karena memang itulah yang perlu kulakukan, terlepas dari siapa yang kelak masih berjalan bersamaku."
      },
      {
        "kind": "text",
        "text": "Setelah September berlalu, kehidupan tidak berhenti menungguku pulih. Masih ada pendidikan yang harus kuselesaikan dan berbagai persoalan yang perlu kuhadapi. Sebuah kesempatan menjalani kerja praktik kemudian membawaku menuju kota yang jauh dari rumah. Aku pergi dengan membawa banyak hal yang belum selesai, termasuk kenangan tentang gadis itu dan harapan untuk kembali menemukan arah. Aku tidak mengetahui apa yang menungguku di kota tersebut, tetapi aku tahu bahwa aku perlu terus melangkah."
      }
    ]
  },
  {
    "slug": "bab-10",
    "order": 13,
    "label": "Bab X",
    "title": "Di Kota yang Jauh dari Rumah",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Menjelang akhir tahun 2026, sebuah tanggung jawab akademik membawaku ke Balikpapan. Setelah melewati bulan-bulan yang penuh perubahan, aku kembali harus meninggalkan tempat yang selama ini akrab bagiku untuk menjalani kerja praktik. Keberangkatan ini berbeda dari perjalanan-perjalananku sebelumnya. Aku masih membawa berbagai persoalan yang belum berhasil kuselesaikan, tetapi pada saat yang sama aku harus mempersiapkan diri untuk belajar di lingkungan kerja yang baru."
      },
      {
        "kind": "text",
        "text": "Sebelum berangkat, keadaan keuanganku sudah cukup sulit. Beberapa keputusan yang kuambil sebelumnya membuatku kehilangan sebagian besar dari apa yang telah kuperoleh. Ketika harus mempersiapkan tiket perjalanan, tempat tinggal, dan kebutuhan selama kerja praktik, aku mulai melihat seberapa besar dampak dari keputusan-keputusan tersebut terhadap kehidupanku. Aku kembali menerima bantuan dari keluarga untuk keperluan keberangkatan, tetapi masih ada berbagai kebutuhan yang harus kuusahakan sendiri."
      },
      {
        "kind": "text",
        "text": "Aku juga sempat meminta bantuan kepada beberapa teman dan orang terdekat agar dapat bertahan selama menjalani kegiatan ini. Tidak mudah bagiku untuk melakukan itu. Selama ini aku begitu ingin menjadi seseorang yang mampu memenuhi kebutuhannya sendiri, tetapi saat itu aku justru harus mengakui bahwa aku tidak sanggup menghadapi semuanya sendirian. Ada rasa malu dan penyesalan, terutama ketika mengingat bahwa sebelumnya pernah ada kesempatan bagiku untuk mempersiapkan kehidupan dengan lebih baik."
      },
      {
        "kind": "text",
        "text": "Ketika tiba di Balikpapan, aku mulai menjalani keseharian yang berbeda. Sebagai mahasiswa Teknik Mesin, aku memiliki kesempatan melihat secara lebih dekat dunia industri yang selama ini banyak kupelajari melalui materi perkuliahan. Aku mulai mengenal lingkungan kerja, mempelajari peralatan dan proses yang ada, serta berusaha memahami tanggung jawab yang diberikan kepadaku. Di tengah berbagai persoalan pribadi, kesempatan untuk tetap belajar menjadi sesuatu yang ingin kujaga dengan sungguh-sungguh."
      },
      {
        "kind": "text",
        "text": "Namun, menyesuaikan diri dengan lingkungan kerja tidak selalu semudah yang kubayangkan. Ada perbedaan antara cara yang biasa kulakukan ketika menjalani perkuliahan dan apa yang diharapkan dariku selama kerja praktik. Aku beberapa kali merasa sulit menyesuaikan diri dengan cara berkomunikasi serta kepastian yang dibutuhkan oleh pembimbingku. Kebebasan yang diberikan dalam menjalankan kegiatan ternyata tetap memiliki batas dan tanggung jawab yang perlu kupahami dengan lebih baik."
      },
      {
        "kind": "text",
        "text": "Menjelang akhir kegiatan, beberapa hal mengenai kehadiran dan kewajibanku perlu diperjelas. Jujur saja, ada saat ketika aku merasa kurang nyaman dengan cara hal-hal tersebut disampaikan. Namun, aku juga menyadari bahwa kehadiranku belum sepenuhnya teratur dan ada tanggung jawab yang memang seharusnya kuselesaikan. Perbedaan cara pandang tidak menghapus kewajibanku sebagai mahasiswa. Aku boleh merasa kurang nyaman, tetapi aku tetap perlu mengakui kekuranganku dan berusaha menyelesaikan apa yang telah menjadi tanggung jawabku."
      },
      {
        "kind": "text",
        "text": "Sepanjang hari, aku berusaha menyelesaikan hal-hal yang berkaitan dengan kerja praktik. Ketika waktu bekerja berakhir, aku kembali berhadapan dengan berbagai pikiran yang sejak awal kubawa ke kota ini. Ada kebutuhan yang harus dipenuhi, tugas akademik yang belum selesai, dan rencana masa depan yang kembali perlu kususun. Di samping itu, aku masih sesekali teringat pada gadis yang pernah menjadi tempatku berbagi cerita. Jarak dari rumah tidak serta-merta membuat persoalan yang lama kutinggalkan menjadi lebih mudah."
      },
      {
        "kind": "text",
        "text": "Pada masa-masa seperti itu, aku sering teringat kepada Ibu. Aku tidak membayangkan bahwa ia akan mampu menyelesaikan setiap persoalanku atau memberikan jawaban atas semua hal yang sedang kuhadapi. Aku hanya merindukan kehadirannya, seseorang yang dahulu menjadi bagian begitu penting dari kehidupanku. Ada hari ketika aku ingin menceritakan betapa jauh perjalanan yang telah kutempuh, termasuk hal-hal yang tidak berjalan baik. Kini, aku hanya dapat menyampaikan kerinduan itu melalui doa."
      },
      {
        "kind": "text",
        "text": "Di Balikpapan, aku mulai mencoba melihat kembali beberapa keputusan yang telah kuambil dengan lebih jujur. Aku menyadari bahwa kesulitan yang sedang kuhadapi tidak seluruhnya berasal dari keadaan di luar kendaliku. Sebagian merupakan konsekuensi dari pilihanku sendiri. Mengakui itu terasa tidak menyenangkan, tetapi aku tidak ingin terus mencari alasan untuk menghindarinya. Aku ingin memahami apa yang salah supaya dapat memperbaiki cara menjalani kehidupan setelahnya."
      },
      {
        "kind": "text",
        "text": "Aku juga mulai menyadari bahwa hidup mandiri bukan berarti harus menanggung semuanya sendiri. Ada orang-orang yang bersedia membantu ketika keadaanku tidak baik, dan perhatian mereka membuatku belajar menerima bahwa meminta pertolongan bukanlah sesuatu yang memalukan. Aku tetap memiliki tanggung jawab untuk memperbaiki keadaanku dan menyelesaikan kewajiban yang ada. Namun, aku tidak ingin melupakan kebaikan mereka yang telah membantuku melewati hari-hari sulit."
      },
      {
        "kind": "text",
        "text": "Menjelang akhir tahun, aku masih berada di kota yang jauh dari rumah dengan berbagai urusan yang belum selesai. Aku belum dapat mengatakan bahwa kehidupanku sudah kembali baik-baik saja. Masih ada hal yang perlu kuperjuangkan, kepercayaan yang perlu kubangun kembali, dan masa depan yang harus kupersiapkan dengan lebih matang. Akan tetapi, setelah semua yang telah terjadi, aku mulai merasa perlu berhenti sejenak untuk memahami apa yang sebenarnya ingin kukejar. Mungkin selama ini aku terlalu sering bertanya seberapa jauh aku sanggup melangkah, tanpa sempat bertanya akan menjadi siapa diriku ketika akhirnya sampai di sana."
      }
    ]
  },
  {
    "slug": "bab-11",
    "order": 14,
    "label": "Bab XI",
    "title": "Di Antara Terang dan Gelap",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Di penghujung tahun 2026, aku mulai melihat kembali perjalanan yang telah membawaku sampai di sini. Beberapa tahun terakhir memberiku banyak hal yang dahulu tidak pernah kubayangkan, tetapi juga mengambil berbagai hal yang ingin kupertahankan. Aku pernah mengenal kebahagiaan, kehilangan, keberhasilan, dan kekecewaan dalam waktu yang relatif berdekatan. Ketika melihat semuanya kembali, aku menyadari bahwa selama ini aku telah menjadi seseorang yang begitu sibuk mengejar masa depan, sampai tidak selalu memiliki waktu untuk memahami kehidupan yang sedang kujalani."
      },
      {
        "kind": "text",
        "text": "Aku pernah memiliki banyak target yang ingin kucapai dalam usia yang masih muda. Aku ingin menyelesaikan pendidikan dengan cepat, memiliki penghasilan sendiri, dan mewujudkan impian-impian yang dahulu terasa begitu jauh. Tidak ada yang salah dengan keinginan itu. Namun, dalam perjalanan mengejarnya, aku mulai kehilangan kemampuan untuk membedakan antara sesuatu yang benar-benar kubutuhkan dan sesuatu yang hanya ingin segera kumiliki. Aku terlalu sering merasa bahwa apa yang telah kucapai masih belum cukup."
      },
      {
        "kind": "text",
        "text": "Ada saat ketika aku merasa hidupku berjalan dengan baik karena beberapa keinginan berhasil kuwujudkan. Pada saat lain, ketika hasil itu kembali hilang, aku merasa seolah-olah tidak memiliki apa pun yang bisa kubanggakan. Aku terlalu mudah mengukur diriku berdasarkan hal-hal yang sedang kumiliki. Padahal, keberhasilan dan kegagalan merupakan keadaan yang dapat berubah, sementara kehidupan yang harus kujalani jauh lebih luas daripada keduanya. Aku mulai bertanya kepada diriku sendiri tentang tiga hal yang selama ini jarang benar-benar kupikirkan."
      },
      {
        "kind": "text",
        "text": "Who am I? Siapa aku sebenarnya ketika tidak sedang memperoleh pencapaian yang dapat kubanggakan? Aku adalah seorang anak yang masih merindukan ibunya, seorang adik, seorang mahasiswa yang masih berjuang untuk menyelesaikan pendidikan, dan seseorang yang pernah membuat berbagai keputusan yang tidak selalu tepat. Aku memiliki impian, tetapi juga memiliki keterbatasan. Aku tidak ingin lagi menilai seluruh diriku hanya dari satu keberhasilan atau satu kegagalan yang pernah kualami."
      },
      {
        "kind": "text",
        "text": "What do I want? Apa yang sesungguhnya ingin kubangun melalui semua usaha ini? Aku tetap ingin memiliki kehidupan yang lebih baik, tetapi kini aku mulai memahami bahwa kehidupan yang baik tidak hanya diukur dari kecepatan mencapainya. Aku ingin memiliki penghasilan yang dapat kujaga, pendidikan yang menjadi bekal untuk masa depan, dan ketenangan ketika menjalani hari-hari. Aku ingin mampu bertanggung jawab atas pilihanku, tanpa harus terus-menerus membuktikan sesuatu kepada orang lain."
      },
      {
        "kind": "text",
        "text": "What can I give? Apa yang dapat kuberikan kepada orang-orang yang telah hadir dalam hidupku? Aku pernah sangat ingin membahagiakan Ibu, dan keinginan itu masih menjadi bagian dari diriku meskipun beliau telah tiada. Kini, masih ada Ayah, kakakku, sahabat-sahabat, dan orang-orang yang telah memberikan dukungan dalam berbagai bentuk. Aku ingin mampu membalas kebaikan mereka, bukan hanya melalui materi, tetapi juga dengan menjadi seseorang yang dapat dipercaya, hadir ketika dibutuhkan, dan bertanggung jawab atas kehidupannya sendiri."
      },
      {
        "kind": "text",
        "text": "Pertanyaan-pertanyaan itu belum bisa kujawab dengan sempurna. Ada banyak kebiasaan yang masih harus kuperbaiki, keputusan yang perlu kupikirkan lebih matang, dan tanggung jawab yang belum kuselesaikan. Aku tidak ingin menganggap seluruh perjalanan sulitku sebagai sesuatu yang harus terjadi agar aku dapat menjadi lebih baik. Ada kesalahan yang seandainya bisa kuhindari tentu akan lebih baik. Namun, karena aku tidak dapat mengubah apa yang telah berlalu, aku ingin menggunakan pengalaman itu untuk menentukan bagaimana seharusnya aku menjalani hari-hari berikutnya."
      },
      {
        "kind": "text",
        "text": "Aku juga ingin kembali mendekatkan diri kepada Allah, bukan hanya ketika menginginkan sesuatu atau sedang menghadapi kesulitan. Ada banyak hal yang selama ini kupinta dalam doa, tetapi aku belum selalu mampu menerima ketika jawaban yang datang berbeda dari harapanku. Kini aku ingin belajar berusaha dengan sungguh-sungguh, bersyukur atas apa yang masih kumiliki, dan menerima bahwa tidak semua hal berada dalam kendaliku. Aku masih jauh dari seseorang yang sempurna, tetapi aku ingin terus berusaha memperbaiki diri tanpa kehilangan harapan."
      },
      {
        "kind": "text",
        "text": "Pada akhirnya, aku tidak ingin mengakhiri tahun ini dengan berpura-pura bahwa seluruh persoalan telah selesai. Aku masih berada dalam perjalanan yang sama, hanya saja mulai melihatnya dengan cara yang berbeda. Ada masa lalu yang tidak dapat kuulang, dan ada masa depan yang belum dapat kupastikan. Di antara keduanya, aku masih memiliki hari ini untuk memperbaiki sesuatu, sekecil apa pun. Aku ingin membawa pemahaman itu menuju tahun yang baru, bersama impian-impian yang kini ingin kuperjuangkan dengan lebih sabar dan terarah."
      }
    ]
  },
  {
    "slug": "bab-12",
    "order": 15,
    "label": "Bab XII",
    "title": "Sebuah Rumah yang Kelak Ingin Kubangun",
    "sectionType": "chapter",
    "dropCap": true,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Setelah menuliskan kembali perjalanan hidupku hingga penghujung tahun 2026, aku sering bertanya-tanya tentang kehidupan seperti apa yang sesungguhnya ingin kubangun. Dahulu, jawabanku terasa cukup sederhana. Aku ingin menyelesaikan pendidikan, memiliki penghasilan yang baik, membahagiakan keluarga, dan suatu hari nanti membangun kehidupan bersama seseorang yang kucintai. Impian-impian itu masih ada sampai sekarang, tetapi perjalanan yang telah kulewati membuatku memandang semuanya dengan cara yang berbeda."
      },
      {
        "kind": "text",
        "text": "Aku pernah menjadi seorang anak yang begitu pemalu, menyimpan perasaan kepada seorang gadis yang kukenal di ruang kelas. Saat itu, aku belum memahami arti mencintai seseorang selain sebuah keinginan sederhana untuk menjaganya. Tahun-tahun kemudian mempertemukan kami kembali dan memberiku kesempatan untuk mengenalnya dengan lebih dekat. Meskipun pada akhirnya perjalanan kami tidak berakhir sebagaimana yang kuharapkan, aku tetap bersyukur pernah mengenal perasaan itu. Ada banyak hal tentang diriku yang baru kupahami setelah belajar menyayangi seseorang dan kemudian belajar menerima kepergiannya."
      },
      {
        "kind": "text",
        "text": "Aku juga pernah memiliki sebuah rumah yang terasa begitu utuh karena di dalamnya ada Ibu. Kehadirannya merupakan bagian dari keseharian yang dahulu tidak pernah terlalu kupikirkan, hingga suatu pagi aku harus menerima kenyataan bahwa ia tidak akan kembali. Sejak saat itu, aku mulai memahami bahwa rumah bukan hanya sebuah tempat dengan dinding dan atap. Rumah juga merupakan perasaan ketika seseorang dapat pulang, bercerita, dan merasa diterima bahkan ketika sedang tidak baik-baik saja. Perasaan itulah yang kelak ingin kubangun kembali dalam kehidupanku sendiri."
      },
      {
        "kind": "text",
        "text": "Jika Allah mengizinkanku menapaki usia dewasa dengan waktu yang cukup panjang, aku ingin menjadi seseorang yang lebih siap untuk memikul tanggung jawab. Ada Ayah dan kakakku yang masih ingin kubahagiakan, serta orang-orang yang telah banyak membantu ketika aku berada dalam kesulitan. Aku tidak ingin menunggu sampai memiliki segalanya untuk menunjukkan rasa terima kasih kepada mereka. Ada begitu banyak cara untuk menghargai seseorang selama ia masih dapat merasakannya, dan aku tidak ingin kembali memahami arti kesempatan hanya setelah kesempatan itu pergi."
      },
      {
        "kind": "text",
        "text": "Memasuki tahun 2027, salah satu impian terdekatku adalah menyelesaikan pendidikan. Aku masih ingin memperjuangkan target kelulusan yang telah kususun sejak awal memasuki bangku kuliah. Perjalanan menuju ke sana tidak berlangsung seperti yang kurencanakan, mulai dari pengalaman belajar di luar negeri hingga keputusan kembali melanjutkan pendidikan di Indonesia. Namun, aku tidak ingin terus mengukur diriku berdasarkan jalan yang pernah berubah. Aku ingin menyelesaikan apa yang telah kumulai dengan kemampuan terbaik yang masih kumiliki."
      },
      {
        "kind": "text",
        "text": "Aku juga ingin membangun kehidupan yang lebih mandiri, dengan cara yang lebih matang daripada sebelumnya. Aku pernah memperoleh sesuatu dengan cepat, kehilangan banyak hal, lalu mencoba mengembalikannya dengan keputusan yang tidak selalu tepat. Pengalaman itu membuatku mengerti bahwa mempunyai penghasilan saja tidak cukup jika aku belum tahu cara mengelola dan menjaganya. Aku tetap memiliki berbagai impian yang ingin kuwujudkan, tetapi aku tidak ingin terburu-buru mencapainya dengan mengorbankan pendidikan, kesehatan, ketenangan, atau kepercayaan orang-orang yang menyayangiku."
      },
      {
        "kind": "text",
        "text": "Suatu hari nanti, jika Allah mempertemukanku dengan seseorang yang bersedia menjalani kehidupan bersamaku, aku ingin datang dengan kesiapan yang lebih baik. Aku ingin sebuah hubungan yang tidak hanya dibangun dari rasa suka, tetapi juga dari kesungguhan untuk saling mengenal, menghormati, dan bertanggung jawab. Aku ingin belajar berbicara ketika ada sesuatu yang mengganggu pikiranku, mendengarkan ketika ia memiliki pandangan yang berbeda, serta berani mengakui kesalahan ketika aku tidak memperlakukannya sebagaimana mestinya."
      },
      {
        "kind": "text",
        "text": "Aku tidak membayangkan sebuah rumah tangga yang selalu dipenuhi kebahagiaan tanpa pernah menghadapi persoalan. Setiap orang memiliki kekurangan, dan aku pun masih memiliki banyak hal yang perlu kupelajari. Yang kuinginkan adalah sebuah rumah tempat kami dapat membicarakan kesulitan tanpa saling menjatuhkan, tempat perbedaan tidak selalu dianggap sebagai ancaman, dan tempat kami berdua memiliki ruang untuk terus bertumbuh. Aku ingin menjadi seseorang yang dapat diandalkan, bukan karena tidak pernah merasa lelah, melainkan karena bersedia menjalankan tanggung jawabnya."
      },
      {
        "kind": "text",
        "text": "Jika kelak aku dikaruniai anak, aku ingin mereka tumbuh dalam rumah yang membuat mereka merasa aman untuk menjadi diri sendiri. Aku ingin putriku memahami bahwa ia berharga tanpa harus membuktikan dirinya kepada siapa pun, dan aku ingin putraku mengetahui bahwa menjadi kuat tidak berarti harus menyimpan setiap kesedihan sendirian. Aku ingin hadir dalam proses mereka belajar, mendengarkan cerita-cerita kecil mereka, dan memberi mereka kesempatan untuk menemukan jalan masing-masing. Tidak semua impian mereka harus menjadi impianku, dan tidak semua pilihan mereka harus sama dengan pilihanku."
      },
      {
        "kind": "text",
        "text": "Ketika membayangkan rumah itu, aku kembali teringat kepada Ibu. Ada banyak hal yang ingin kuteruskan dari kasih sayang yang pernah kuterima darinya. Aku tidak dapat membawanya kembali ke dalam kehidupan ini, tetapi aku masih dapat mengenang dan menghormatinya melalui caraku memperlakukan orang lain. Jika suatu hari aku diberi kesempatan untuk sampai ke Tanah Suci, aku ingin membawa namanya dalam doa-doaku. Sebuah perjalanan yang dahulu ingin kutempuh bersamanya, dan kini hanya dapat kujalani sambil membawa kerinduan yang masih tersimpan."
      },
      {
        "kind": "text",
        "text": "Barangkali tidak semua harapan yang kutuliskan akan terwujud persis sebagaimana yang kubayangkan. Aku sudah cukup sering melihat sebuah rencana berubah, sebuah kesempatan datang terlambat, dan seseorang yang begitu berarti memilih pergi. Karena itu, aku ingin belajar memperjuangkan impian tanpa melupakan bahwa Allah mengetahui hal-hal yang tidak dapat kuketahui. Aku ingin berusaha dengan sungguh-sungguh, menerima perubahan dengan hati yang lebih lapang, dan tidak berhenti menjadi manusia yang masih dapat belajar dari setiap perjalanan."
      },
      {
        "kind": "text",
        "text": "Rumah yang kelak ingin kubangun bukan sekadar tentang tempat tinggal, keluarga, atau hal-hal yang dapat kulihat secara nyata. Sebelum sampai ke sana, aku ingin terlebih dahulu menata kehidupan dalam diriku sendiri. Aku ingin menjadi anak yang lebih baik, seorang manusia yang lebih bertanggung jawab, dan seseorang yang mampu hadir dengan tulus bagi orang-orang yang kelak menjadi bagian dari hidupnya. Aku belum mengetahui kapan semua itu dapat kuwujudkan, tetapi aku masih memiliki kesempatan untuk memulainya dari hal-hal yang dapat kulakukan hari ini. Selama Allah masih memberiku waktu untuk belajar, memperbaiki diri, dan melangkah, aku ingin terus memperjuangkan kehidupan itu."
      }
    ]
  },
  {
    "slug": "epilog",
    "order": 16,
    "label": "Epilog",
    "title": "Ceritaku Belum Selesai",
    "sectionType": "epilogue",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Jika aku dapat bertemu kembali dengan anak kecil yang dahulu begitu malu untuk menyampaikan perasaannya, mungkin aku tidak akan memberitahunya tentang semua hal yang akan terjadi pada tahun-tahun berikutnya. Aku tidak akan melarangnya menulis surat, menyimpan harapan, atau menyayangi seseorang dengan caranya yang sederhana. Aku ingin membiarkannya menikmati masa ketika kebahagiaan masih dapat ditemukan dalam hal-hal kecil. Kehidupan kelak akan mengajarinya tentang kehilangan, tetapi bukan berarti ia harus menyesali setiap kebahagiaan yang pernah dirasakan."
      },
      {
        "kind": "text",
        "text": "Kepada Ibu, masih ada banyak cerita yang ingin kusampaikan. Tentang perjalanan yang sempat membawaku begitu jauh dari rumah, tentang impian yang belum berhasil kuwujudkan, dan tentang bagaimana aku mencoba bangkit setiap kali kehidupan tidak berjalan sebagaimana yang kuharapkan. Ada begitu banyak hal yang ingin kubagikan, bahkan yang tidak pernah terlihat sebagai sebuah pencapaian. Jika kerinduan ini kelak masih ada, aku berharap dapat membawanya dengan hati yang lebih tenang, sambil terus mendoakanmu dan berusaha menjadi anak yang lebih baik."
      },
      {
        "kind": "text",
        "text": "Kepada diriku yang telah melewati semua perjalanan ini, terima kasih karena masih berusaha. Tidak semua keputusan yang pernah kuambil patut kubanggakan, dan tidak semua hal dapat kuperbaiki dengan segera. Namun, aku tidak ingin menghabiskan sisa hidup dengan terus menyalahkan seseorang yang dahulu belum cukup memahami kehidupan. Aku ingin belajar menerima apa yang telah berlalu, mengambil tanggung jawab atas apa yang masih dapat kuperbaiki, dan memberi diriku kesempatan untuk tumbuh menjadi seseorang yang lebih dewasa."
      },
      {
        "kind": "text",
        "text": "Barangkali cerita ini tidak memiliki akhir seperti yang biasa kita temukan dalam sebuah novel. Tidak semua pertanyaan terjawab, tidak semua impian terwujud, dan tidak semua orang yang pernah hadir akan tetap berjalan bersamaku. Di luar halaman-halaman ini, masih ada kehidupan yang harus kujalani, doa yang akan terus kupanjatkan, dan masa depan yang belum kuketahui. Aku hanya berharap suatu hari nanti, ketika membaca kembali tulisan ini, aku dapat tersenyum dan bersyukur karena pernah memilih untuk tidak berhenti. Sebab meskipun halaman-halaman buku ini segera berakhir, ceritaku belum selesai."
      }
    ]
  },
  {
    "slug": "doa",
    "order": 17,
    "label": "Doa Penutup",
    "title": "Kepada-Mu, Tempat Segala Perjalanan Bermuara",
    "sectionType": "prayer",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Bismillahirrahmanirrahim."
      },
      {
        "kind": "text",
        "text": "Ya Allah, Tuhan Yang Maha Pengasih lagi Maha Penyayang, segala puji dan syukur kupanjatkan kepada-Mu atas kehidupan, kesempatan, serta setiap nikmat yang telah Engkau berikan. Ampunilah segala dosa, kesalahan, dan kekhilafanku, baik yang kusadari maupun yang tidak kusadari. Terimalah taubatku, bersihkanlah hatiku, dan bimbinglah aku agar senantiasa berada di jalan yang Engkau ridai. Jangan biarkan kesibukan mengejar kehidupan dunia membuatku lalai untuk mengingat-Mu."
      },
      {
        "kind": "text",
        "text": "Ya Allah, ketika aku menghadapi kegagalan, berikanlah aku kemampuan untuk mengambil pelajaran dan bukan sekadar tenggelam dalam kesedihan. Ajari aku menerima masa lalu tanpa terus hidup dalam penyesalan, mengakui kesalahanku tanpa kehilangan keyakinan untuk memperbaikinya, dan bangkit meskipun jalan yang harus kutempuh terasa berat. Tenangkanlah hatiku ketika pikiranku dipenuhi kekhawatiran, lapangkanlah dadaku ketika keadaan tidak sesuai dengan harapanku, dan berikanlah kepadaku jalan keluar yang terbaik menurut kehendak-Mu."
      },
      {
        "kind": "text",
        "text": "Ya Allah, limpahkanlah rahmat dan kasih sayang-Mu kepada almarhumah Ibuku tercinta, Ika Sulistiani. Ampunilah dosa-dosanya, terimalah amal ibadahnya, lapangkan dan terangilah kuburnya, serta tempatkanlah ia di antara hamba-hamba-Mu yang Engkau muliakan. Balaslah segala pengorbanan dan kasih sayang yang telah ia berikan kepada keluargaku. Jadikanlah doa dan setiap kebaikan yang kulakukan sebagai bentuk baktiku kepadanya, dan apabila Engkau berkehendak, pertemukanlah kami kembali di surga-Mu, di tempat yang tidak mengenal kesedihan dan perpisahan."
      },
      {
        "kind": "text",
        "text": "Ya Allah, jagalah Ayah, kakak perempuanku, seluruh keluargaku, sahabat-sahabatku, dan orang-orang yang telah memberikan kebaikan dalam perjalananku. Anugerahkanlah kepada mereka kesehatan, keselamatan, keberkahan umur, dan ketenangan hati. Mampukanlah aku membahagiakan mereka selama masih memiliki kesempatan, membalas kebaikan mereka, memenuhi setiap amanah, serta menjadi seseorang yang dapat dipercaya dan bermanfaat bagi lingkungan di sekitarku."
      },
      {
        "kind": "text",
        "text": "Ya Allah, limpahkanlah kebaikan kepada seseorang yang pernah kucintai. Mudahkanlah urusannya, berkahilah ilmu dan pendidikannya, serta kabulkanlah hajat-hajat baik yang ia perjuangkan. Tuntunlah ia menuju kehidupan yang Engkau ridai. Apabila memang bukan takdir kami untuk berjalan bersama, lapangkanlah hatiku untuk menerima ketetapan itu dengan ikhlas. Jauhkanlah kami dari kebencian dan segala keburukan, serta berikanlah masing-masing dari kami jalan hidup yang terbaik menurut-Mu."
      },
      {
        "kind": "text",
        "text": "Ya Allah, mudahkanlah aku menyelesaikan pendidikanku dengan baik dan tepat waktu. Berkahilah ilmu, pekerjaan, usaha, dan setiap langkah yang kuambil dalam memperjuangkan masa depan. Bukakanlah pintu rezeki yang halal, baik, luas, dan penuh keberkahan, agar aku mampu memenuhi kewajibanku, membantu keluargaku, melunasi tanggung jawabku, bersedekah, menunaikan zakat, dan kelak memenuhi panggilan-Mu ke Tanah Suci. Jangan jadikan rezeki sebagai sesuatu yang menjauhkanku dari-Mu, tetapi jadikanlah ia sarana agar aku semakin taat dan mampu memberikan manfaat bagi sesama."
      },
      {
        "kind": "text",
        "text": "Ya Allah, karuniakanlah kepadaku kesehatan, kejernihan pikiran, kedisiplinan, serta kemampuan mengendalikan diri. Jauhkanlah aku dari keserakahan, keputusasaan, kesombongan, keputusan yang merugikan, dan segala hal yang melalaikan. Ajari aku menjaga apa yang telah Engkau titipkan, bersabar ketika hasil belum datang, dan bersyukur tanpa harus selalu merasa kurang. Kuatkanlah aku untuk menepati janji, menyelesaikan kewajiban, serta menjadikan setiap hari sebagai kesempatan memperbaiki diri."
      },
      {
        "kind": "text",
        "text": "Ya Allah, apabila kelak Engkau mengizinkanku membangun sebuah keluarga, karuniakanlah kepadaku pasangan yang baik, salehah, dan dapat saling menguatkan dalam ketaatan kepada-Mu. Anugerahkanlah kepada kami keturunan yang saleh dan salehah, serta rumah tangga yang sakinah, mawaddah, dan rahmah. Bimbinglah aku agar mampu menjadi seorang anak, suami, dan ayah yang bertanggung jawab, penuh kasih sayang, sabar, serta mampu menjaga setiap amanah yang Engkau berikan."
      },
      {
        "kind": "text",
        "text": "Ya Allah, pada akhirnya aku menyerahkan segala hajat, impian, dan perjalanan masa depanku kepada-Mu. Jika apa yang kuinginkan baik bagi agama, kehidupan, dan akhiratku, maka dekatkanlah, mudahkanlah, serta berkahilah jalannya. Namun, jika bukan itu yang terbaik bagiku, jauhkanlah dengan cara yang baik dan gantikanlah dengan sesuatu yang lebih baik. Jangan biarkan aku kehilangan harapan kepada-Mu ketika menghadapi kesulitan, dan jangan biarkan kebahagiaan membuatku lupa bersyukur. Karuniakanlah kepadaku kebaikan di dunia dan di akhirat, serta akhir kehidupan yang Engkau ridai."
      },
      {
        "kind": "text",
        "text": "Aamiin ya Rabbal ‘alamin."
      }
    ]
  },
  {
    "slug": "catatan-penulis",
    "order": 18,
    "label": "Catatan Penutup",
    "title": "Sebelum Halaman Ini Kututup",
    "sectionType": "closing",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "Menuliskan buku ini menjadi kesempatan bagiku untuk kembali melihat perjalanan yang selama ini kujalani, mulai dari masa kecil hingga penghujung tahun 2026. Tidak semua bagian mudah untuk kuceritakan, terutama ketika harus mengingat seseorang yang telah berpulang, sebuah hubungan yang tidak lagi dapat kulanjutkan, dan berbagai keputusan yang pernah membawaku pada kegagalan. Namun, aku tidak ingin menyimpan seluruh pengalaman itu hanya sebagai sebuah beban. Melalui tulisan ini, aku ingin mengingat bahwa setiap bagian dari kehidupan telah membentuk diriku hari ini, termasuk bagian-bagian yang masih ingin kuperbaiki. Buku ini bukan kisah tentang seseorang yang telah berhasil mencapai segalanya, melainkan tentang seseorang yang masih belajar memahami arti kehidupan dan keberanian untuk melanjutkannya."
      },
      {
        "kind": "text",
        "text": "Kepada siapa pun yang telah meluangkan waktu untuk membaca hingga halaman ini, aku mengucapkan terima kasih. Mungkin ada bagian dari ceritaku yang mengingatkanmu pada perjalananmu sendiri, pada seseorang yang pernah hadir, impian yang belum terwujud, atau masa ketika kamu harus belajar memulai kembali. Jika demikian, semoga tulisan ini dapat menemanimu sejenak dan mengingatkan bahwa kita tidak harus menunggu kehidupan menjadi sempurna untuk tetap memiliki harapan. Aku menyadari bahwa tidak semua pengalaman manusia dapat dipahami dengan cara yang sama, tetapi aku berharap kisah sederhana ini mampu meninggalkan sesuatu yang baik bagi siapa pun yang membacanya."
      },
      {
        "kind": "text",
        "text": "Sebagai karya yang kutulis dan kuterbitkan secara independen, buku ini menjadi catatan pribadi atas perjalanan yang pernah kujalani hingga akhir tahun 2026. Aku menyadari masih banyak kekurangan dalam tulisan ini, sebagaimana masih banyak hal yang perlu kupelajari dalam kehidupan. Pada akhirnya, aku ingin menutup halaman ini dengan rasa syukur kepada Allah, doa untuk orang-orang yang kusayangi, dan harapan agar hari-hari yang akan datang membawa kami menuju kehidupan yang lebih baik. Terima kasih telah menemani perjalanan ini. Kini, aku kembali melanjutkan cerita yang masih menungguku di luar buku ini."
      },
      {
        "kind": "signature-space",
        "dateLabel": "Balikpapan, 31 Desember 2026",
        "authorName": "Ananda Nur Daffa Zain",
        "closingLine": "Penulis",
        "statusNote": ""
      }
    ]
  },
  {
    "slug": "sampul-belakang",
    "order": 20,
    "label": "Sampul Belakang",
    "title": "Ceritaku Belum Selesai",
    "sectionType": "closing",
    "dropCap": false,
    "paragraphs": [
      {
        "kind": "text",
        "text": "The end of a chapter, not the end of my story.",
        "italic": true
      }
    ]
  },
];

export const FRAGMENTS_OF_BECOMING_META = {
  title: 'Fragments of Becoming',
  subtitle: 'Lessons, reflections, and quiet reminders from a life still unfolding.',
  attribution: 'Ananda Nur Daffa Zain — Ceritaku Belum Selesai (2026)',
};

export const FRAGMENTS_OF_BECOMING_NOTES: PersonalNoteEntry[] = [
  {
    id: 'fragment-01',
    number: '01',
    code: 'NOTE-01',
    year: '2026',
    englishTitle: 'The Unfinished Self',
    indonesianTitle: 'Catatan untuk Diri yang Masih Belajar',
    quote:
      'Buku ini bukan tentang seseorang yang telah berhasil menaklukkan kehidupan. Ini adalah catatan tentang seorang manusia yang masih belajar memahami dirinya sendiri, menerima masa lalunya, dan menemukan keberanian untuk melanjutkan perjalanan.',
    reflection:
      'Pengakuan jujur di awal cerita bahwa proses tumbuh tidak menuntut kesempurnaan—yang penting adalah keberanian untuk terus berjalan dan memahami diri sendiri.',
    sourceLabel: 'Prologue — Sebelum Aku Menjadi Diriku Hari Ini',
    chapterSlug: 'prolog',
    tags: ['Self-Discovery', 'Honesty', 'Journey'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-02',
    number: '02',
    code: 'NOTE-02',
    year: '2026',
    englishTitle: 'The Meaning of Loss',
    indonesianTitle: 'Makna Sebuah Kehilangan',
    quote:
      'Ada kehilangan yang tidak pernah benar-benar selesai. Kita hanya belajar melanjutkan kehidupan sambil membawa cinta yang ditinggalkannya.',
    reflection:
      'Kehilangan Ibu tidak harus dihapus oleh waktu. Ia menjadi bagian dari cara melangkah, menjaga doa, dan menghargai setiap kesempatan yang masih tersisa.',
    sourceLabel: "Bab III · Pagi Ketika Duniaku Berubah",
    chapterSlug: "bab-3",
    tags: ['Loss', 'Love', 'Acceptance'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-03',
    number: '03',
    code: 'NOTE-03',
    year: '2026',
    englishTitle: 'A Different Path',
    indonesianTitle: 'Jalan yang Berbeda',
    quote:
      'Tidak semua penolakan mengakhiri sebuah impian. Sebagian di antaranya hanya mengubah jalan menuju impian tersebut.',
    reflection:
      'Pintu yang tertutup di satu tempat sering kali mengarahkan langkah ke ruang baru yang sebelumnya tidak terbayangkan, tempat versi diri yang lebih kuat mulai terbentuk.',
    sourceLabel: "Bab IV · Pintu yang Akhirnya Terbuka",
    chapterSlug: "bab-4",
    tags: ['Rejection', 'Hope', 'Opportunity'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-04',
    number: '04',
    code: 'NOTE-04',
    year: '2026',
    englishTitle: 'The Courage to Return',
    indonesianTitle: 'Keberanian untuk Kembali',
    quote:
      'Mengubah arah perjalanan bukan berarti kehilangan tujuan. Ada kalanya kita perlu mengambil jalan yang berbeda untuk menemukan kembali diri sendiri.',
    reflection:
      'Berani mengevaluasi pilihan dan kembali menyusun rencana membutuhkan kerendahan hati yang sama besarnya dengan berani berangkat mengejar kesempatan.',
    sourceLabel: "Bab V · Sejauh Apa Aku Harus Pergi?",
    chapterSlug: "bab-5",
    tags: ['Courage', 'Education', 'Self-Discovery'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-05',
    number: '05',
    code: 'NOTE-05',
    year: '2026',
    englishTitle: 'The Price of Ambition',
    indonesianTitle: 'Harga Sebuah Ambisi',
    quote:
      'Keberhasilan tanpa pengendalian diri dapat menjadi awal dari sebuah kehancuran. Tidak semua kesempatan harus diambil, dan tidak semua keinginan harus dipenuhi.',
    reflection:
      'Batas antara keberanian dan kenekatan tipis sekali. Mengerti kapan harus berhenti adalah bentuk kedewasaan yang sering kali baru dipahami setelah jatuh.',
    sourceLabel: "Bab VII · Harga dari Sebuah Ambisi",
    chapterSlug: "bab-7",
    tags: ['Ambition', 'Discipline', 'Self-Control'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-06',
    number: '06',
    code: 'NOTE-06',
    year: '2026',
    englishTitle: 'Getting and Keeping',
    indonesianTitle: 'Memperoleh dan Menjaga',
    quote:
      'Aku belajar bahwa kemampuan memperoleh sesuatu berbeda dengan kemampuan menjaganya.',
    reflection:
      'Hasil yang datang cepat dapat hilang sama cepatnya bila fondasi disiplin, kesabaran, dan tanggung jawab belum ikut bertumbuh.',
    sourceLabel: "Bab VII · Harga dari Sebuah Ambisi",
    chapterSlug: "bab-7",
    tags: ['Wisdom', 'Responsibility', 'Discipline'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-07',
    number: '07',
    code: 'NOTE-07',
    year: '2026',
    englishTitle: 'Love Without Possession',
    indonesianTitle: 'Mencintai Tanpa Memiliki',
    quote:
      'Barangkali bentuk cinta yang paling dewasa adalah tetap mendoakan seseorang, bahkan ketika kita tidak lagi menjadi bagian dari kebahagiaannya.',
    reflection:
      'Rasa sakit tidak harus berubah menjadi kebencian. Mengikhlaskan seseorang sambil tetap mendoakan kebaikannya adalah cara paling tenang untuk menutup sebuah bab.',
    sourceLabel: "Bab IX · September dan Segala Sesuatu yang Pergi",
    chapterSlug: "bab-9",
    tags: ['Love', 'Letting Go', 'Maturity'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-08',
    number: '08',
    code: 'NOTE-08',
    year: '2026',
    englishTitle: 'Chapters That Stay Beautiful',
    indonesianTitle: 'Tempat Indah yang Tak Selamanya Tinggal',
    quote:
      'Aku ingin belajar menerima bahwa beberapa orang memang memiliki tempat yang indah dalam cerita kita, meskipun tidak ditakdirkan untuk tinggal hingga halaman terakhir.',
    reflection:
      'Berakhirnya sebuah kebersamaan tidak menghapus makna yang pernah ada di dalamnya. Kenangan baik tetap layak dihargai tanpa memaksanya kembali.',
    sourceLabel: "Bab IX · September dan Segala Sesuatu yang Pergi",
    chapterSlug: "bab-9",
    tags: ['Memory', 'Grace', 'Acceptance'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-09',
    number: '09',
    code: 'NOTE-09',
    year: '2026',
    englishTitle: 'The Courage to Begin Again',
    indonesianTitle: 'Keberanian untuk Memulai Kembali',
    quote:
      'Memulai kembali bukanlah sesuatu yang memalukan. Yang lebih menyedihkan adalah menyadari kesalahan, tetapi memilih untuk tidak pernah berubah.',
    reflection:
      'Titik terendah berubah menjadi titik balik saat seseorang berani jujur mengakui kesalahannya sendiri dan memilih langkah yang lebih terukur.',
    sourceLabel: "Bab X · Di Kota yang Jauh dari Rumah",
    chapterSlug: "bab-10",
    tags: ['Resilience', 'Growth', 'Accountability'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-10',
    number: '10',
    code: 'NOTE-10',
    year: '2026',
    englishTitle: 'Finding Myself Again',
    indonesianTitle: 'Menemukan Kembali Diriku',
    quote:
      'Aku tidak harus mendapatkan kembali semua yang pernah hilang. Aku harus mendapatkan kembali diriku sendiri.',
    reflection:
      'Pemulihan tidak selalu berarti mengembalikan keadaan persis seperti dulu, melainkan membangun kembali ketenangan, prinsip, dan tanggung jawab diri.',
    sourceLabel: "Bab X · Di Kota yang Jauh dari Rumah",
    chapterSlug: "bab-10",
    tags: ['Self-Discovery', 'Healing', 'Reflection'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-11',
    number: '11',
    code: 'NOTE-11',
    year: '2026',
    englishTitle: 'Mastering Yourself',
    indonesianTitle: 'Mengendalikan Diri Sendiri',
    quote:
      'Perjuangan terbesar dalam kehidupan bukanlah mengalahkan orang lain, melainkan mengendalikan diri ketika kita memiliki kesempatan untuk melampaui batas.',
    reflection:
      'Sebelum mengatur sesuatu di luar diri, pikiran, perasaan, dan tindakan sendiri harus lebih dulu diberi arah serta batasan yang jujur.',
    sourceLabel: "Bab XI · Di Antara Terang dan Gelap",
    chapterSlug: "bab-11",
    tags: ['Self-Control', 'Discipline', 'Personal Growth'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-12',
    number: '12',
    code: 'NOTE-12',
    year: '2026',
    englishTitle: 'Three Essential Questions',
    indonesianTitle: 'Tiga Pertanyaan Kehidupan',
    leadItalic: 'Who am I? What do I want? What can I give?',
    quote:
      'Siapa sebenarnya diriku? Apa yang sungguh-sungguh ingin kuperjuangkan? Dan apa yang dapat kuberikan kepada kehidupan ini?',
    reflection:
      'Tiga pertanyaan jangkar agar identitas tidak lagi hanya diukur dari pencapaian atau kepemilikan, melainkan dari prinsip dan kebaikan yang dipegang.',
    sourceLabel: "Bab XI · Di Antara Terang dan Gelap",
    chapterSlug: "bab-11",
    tags: ['Purpose', 'Identity', 'Contribution'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-13',
    number: '13',
    code: 'NOTE-13',
    year: '2026',
    englishTitle: 'The Art of Becoming',
    indonesianTitle: 'Seni Menjadi Seseorang',
    quote:
      'Semoga kali ini aku tidak hanya berhasil mencapai sesuatu, tetapi juga berhasil menjadi seseorang.',
    reflection:
      'Ukuran keberhasilan yang lebih tahan lama bukan sekadar seberapa cepat tujuan tercapai, tetapi apakah ilmu, rezeki, dan sikap kita mampu dijaga.',
    sourceLabel: "Bab XII · Sebuah Rumah yang Kelak Ingin Kubangun",
    chapterSlug: "bab-12",
    tags: ['Becoming', 'Success', 'Personal Growth'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-14',
    number: '14',
    code: 'NOTE-14',
    year: '2026',
    englishTitle: 'My Story Is Not Over Yet',
    indonesianTitle: 'Ceritaku Belum Selesai',
    quote:
      'Aku telah kehilangan beberapa bab yang paling indah dalam hidupku. Namun, selama Allah masih mengizinkanku melangkah, ceritaku belum selesai.',
    reflection:
      'Satu rencana yang runtuh bukanlah akhir buku. Selama masih ada kesempatan untuk memperbaiki diri, halaman berikutnya selalu terbuka.',
    sourceLabel: 'Epilogue — Ceritaku Belum Selesai',
    chapterSlug: 'epilog',
    tags: ['Hope', 'Faith', 'Life Journey'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
  {
    id: 'fragment-15',
    number: '15',
    code: 'NOTE-15',
    year: '2026',
    englishTitle: 'A Quiet Prayer',
    indonesianTitle: 'Sebuah Doa dalam Keheningan',
    quote:
      'Aku tidak meminta kehidupan yang sempurna. Aku memohon hati yang kuat ketika diuji, pikiran yang jernih ketika mengambil keputusan, serta keimanan yang tetap terjaga ketika segala sesuatu tidak berjalan sesuai harapan.',
    reflection:
      'Doa penutup yang paling sederhana: keteguhan hati, kejernihan berpikir, dan iman yang tetap utuh di tengah perubahan hidup.',
    sourceLabel: 'Closing Prayer — Kepada-Mu Aku Menitipkan Segalanya',
    chapterSlug: 'doa',
    tags: ['Faith', 'Prayer', 'Strength'],
    attribution: FRAGMENTS_OF_BECOMING_META.attribution,
  },
];

export function countBookWords(chapters: BookChapter[] = CERITAKU_CHAPTERS): number {
  let total = 0;
  for (const ch of chapters) {
    const parts: string[] = [ch.title];
    if (ch.subtitle) parts.push(ch.subtitle);
    if (ch.reflectionQuote) parts.push(ch.reflectionQuote);
    for (const p of ch.paragraphs) {
      if (p.kind === 'signature-space') {
        parts.push(p.dateLabel, p.authorName, p.closingLine);
      } else {
        parts.push(p.text);
      }
    }
    const words = parts
      .join(' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    total += words.length;
  }
  return total;
}

export function estimateReadingMinutes(wordCount: number, wordsPerMinute = 185): number {
  if (!Number.isFinite(wordCount) || wordCount <= 0) return 1;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

export function findBookChapterBySlug(slug: string | null | undefined): BookChapter | null {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase().replace(/^#/, '');
  return CERITAKU_CHAPTERS.find((c) => c.slug === normalized) ?? null;
}

export function isCeritakuBookPath(pathname: string): boolean {
  return /^\/books\/ceritaku-belum-selesai\/?$/i.test(pathname);
}
