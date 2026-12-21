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
  subtitle: 'Tentang kehilangan, keberanian, dan perjalanan menemukan kembali diri sendiri.',
  author: 'Ananda Nur Daffa Zain',
  category: 'books',
  genre: 'Autobiographical Literature, Personal Reflection, Self-Development, Spirituality',
  language: 'Bahasa Indonesia',
  storyPeriod: '2022–2026',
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
    slug: 'persembahan',
    order: 0,
    label: 'Dedication',
    title: 'Persembahan',
    sectionType: 'front',
    dropCap: false,
    paragraphs: [
      {
        kind: 'text',
        text: 'Untuk Ibu, yang telah lebih dahulu pulang sebelum sempat menyaksikan banyak hal dalam kehidupanku.',
      },
      {
        kind: 'text',
        text: 'Untuk Ayah dan keluargaku, yang menjadi bagian dari setiap langkah yang sedang kuperjuangkan.',
      },
      {
        kind: 'text',
        text: 'Untuk seseorang yang pernah berjalan bersamaku, meskipun pada akhirnya perjalanan kami menemukan arah yang berbeda.',
      },
      {
        kind: 'text',
        text: 'Dan untuk diriku sendiri, yang masih belajar berdiri setelah berkali-kali terjatuh.',
      },
    ],
  },
  {
    slug: 'prolog',
    order: 1,
    label: 'Prologue',
    title: 'Sebelum Aku Menjadi Diriku Hari Ini',
    sectionType: 'front',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Ada bagian dari kehidupan yang tidak pernah kita rencanakan, tetapi justru paling banyak mengubah siapa diri kita.',
      },
      {
        kind: 'text',
        text: 'Aku pernah memiliki begitu banyak impian. Aku menyusun masa depan dengan keyakinan bahwa selama aku bekerja keras, segala sesuatu akan berjalan sebagaimana yang kuharapkan. Namun, kehidupan memiliki caranya sendiri untuk mengajarkan bahwa manusia tidak pernah benar-benar memegang kendali atas segala hal.',
      },
      {
        kind: 'text',
        text: 'Dalam beberapa tahun terakhir, aku mengenal kehilangan sebelum siap menerimanya, merasakan keberhasilan sebelum mampu menjaganya, dan mencintai seseorang sebelum memahami bagaimana merelakan.',
      },
      {
        kind: 'text',
        text: 'Aku pernah berada begitu dekat dengan sesuatu yang kuimpikan. Namun, aku juga pernah berada dalam keadaan ketika menjalani hari berikutnya saja menjadi sebuah perjuangan.',
      },
      {
        kind: 'text',
        text: 'Buku ini bukan tentang seseorang yang telah berhasil menaklukkan kehidupan. Ini adalah catatan tentang seorang manusia yang masih belajar memahami dirinya sendiri, menerima masa lalunya, dan menemukan keberanian untuk melanjutkan perjalanan.',
      },
      {
        kind: 'text',
        text: 'Semuanya bermula pada sebuah pagi di bulan Januari.',
      },
    ],
  },
  {
    slug: 'bab-1',
    order: 2,
    label: 'Bab I',
    title: 'Januari yang Mengubah Segalanya',
    subtitle: '2022 — The Beginning of a Different Life',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Awal tahun 2022 seharusnya menjadi permulaan yang menyenangkan. Aku masih duduk di kelas sebelas SMA, ketika kehidupan perlahan kembali menemukan ritmenya setelah masa pandemi. Seperti anak muda pada umumnya, aku memiliki banyak harapan tentang masa depan.',
      },
      {
        kind: 'text',
        text: 'Namun, pada 3 Januari 2022, sekitar pukul sembilan pagi, sebuah kabar dari rumah sakit mengubah arah kehidupanku. Kabar itu kemudian terdengar melalui pengeras suara masjid.',
      },
      {
        kind: 'text',
        text: 'Ibuku telah berpulang.',
      },
      {
        kind: 'text',
        text: 'Ada kenyataan yang begitu sulit diterima ketika seseorang yang selama ini menjadi bagian dari kehidupan kita tiba-tiba hanya dapat kita temui melalui kenangan dan doa.',
      },
      {
        kind: 'text',
        text: 'Sejak hari itu, kehidupan tidak lagi terasa sama. Aku mulai belajar menjadi lebih mandiri, meskipun saat itu aku belum sepenuhnya memahami arti kedewasaan.',
      },
      {
        kind: 'text',
        text: 'Ada begitu banyak hal yang kemudian terjadi dalam hidupku. Pencapaian, kegagalan, perjalanan ke tempat-tempat baru, dan berbagai keputusan yang membentuk siapa diriku hari ini. Di antara semuanya, terkadang muncul sebuah keinginan sederhana: seandainya Ibu masih ada untuk mendengarkan ceritaku.',
      },
      {
        kind: 'text',
        text: 'Aku tidak dapat mengembalikan waktu. Namun, aku masih dapat memperjuangkan kehidupan yang mungkin akan membuatnya tersenyum seandainya ia dapat menyaksikannya.',
      },
    ],
    reflectionQuote:
      'Ada kehilangan yang tidak pernah benar-benar selesai. Kita hanya belajar melanjutkan kehidupan sambil membawa cinta yang ditinggalkannya.',
  },
  {
    slug: 'bab-2',
    order: 3,
    label: 'Bab II',
    title: 'Pintu yang Akhirnya Terbuka',
    subtitle: '2023 — Rejection and New Beginnings',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Tahun terakhir di bangku SMA menjadi awal perjuanganku untuk menentukan masa depan. Aku memiliki impian besar untuk melanjutkan pendidikan di perguruan tinggi yang kuinginkan.',
      },
      {
        kind: 'text',
        text: 'Aku mengikuti berbagai seleksi, mencoba banyak kesempatan, dan berkali-kali menghadapi penolakan.',
      },
      {
        kind: 'text',
        text: 'Saat itu aku begitu keras kepala terhadap rencanaku. Aku percaya bahwa masa depan yang baik hanya dapat kutemukan melalui jalan yang telah kutentukan sendiri.',
      },
      {
        kind: 'text',
        text: 'Namun, satu demi satu pintu tertutup.',
      },
      {
        kind: 'text',
        text: 'Hingga pada tengah malam, 27 Mei 2023, aku kembali mencoba sebuah kesempatan. Siang harinya, ketika sedang menghabiskan waktu bersama seseorang yang istimewa, aku menerima kabar bahwa aku diterima sebagai mahasiswa Teknik Mesin di Universitas Muhammadiyah Yogyakarta.',
      },
      {
        kind: 'text',
        text: 'Setelah sekian banyak penolakan, akhirnya ada sebuah pintu yang terbuka.',
      },
      {
        kind: 'text',
        text: 'Dengan persetujuan Ayah, aku memutuskan untuk melangkah melalui pintu tersebut.',
      },
      {
        kind: 'text',
        text: 'Aku belum mengetahui apa yang menantiku di kemudian hari. Akan tetapi, untuk pertama kalinya setelah begitu banyak kekecewaan, aku kembali memiliki sesuatu yang dapat kuperjuangkan.',
      },
      {
        kind: 'text',
        text: 'Hari itu mengajarkanku bahwa kehidupan tidak selalu membawa kita ke tempat yang paling kita inginkan. Terkadang, ia memberikan sebuah tempat untuk tumbuh, belajar, dan menemukan kemungkinan yang sebelumnya tidak pernah kita bayangkan.',
      },
    ],
    reflectionQuote:
      'Tidak semua penolakan mengakhiri sebuah impian. Sebagian di antaranya hanya mengubah jalan menuju impian tersebut.',
  },
  {
    slug: 'bab-3',
    order: 4,
    label: 'Bab III',
    title: 'Ketika Hidup Mengubah Rencana',
    subtitle: '2023–2026 — Ambition, Education, and Uncertainty',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Aku memulai kehidupan sebagai mahasiswa pada September 2023 dengan ambisi yang begitu besar. Aku menyusun target, merencanakan perjalanan akademikku, dan bertekad menyelesaikan pendidikan dalam waktu tiga setengah tahun.',
      },
      {
        kind: 'text',
        text: 'Saat itu aku percaya bahwa dengan perencanaan dan kerja keras, aku dapat mengendalikan seluruh perjalanan tersebut.',
      },
      {
        kind: 'text',
        text: 'Namun, memasuki pertengahan masa perkuliahan, performa akademikku mulai berubah. Bersamaan dengan itu, sebuah kesempatan membawaku menuju pengalaman pendidikan internasional melalui program dual degree di Taiwan.',
      },
      {
        kind: 'text',
        text: 'Aku berangkat membawa banyak harapan. Aku ingin melihat dunia yang lebih luas, memperdalam ilmu, dan membuktikan bahwa aku mampu melangkah lebih jauh dari sebelumnya.',
      },
      {
        kind: 'text',
        text: 'Akan tetapi, kehidupan di tempat yang baru tidak berjalan sepenuhnya seperti yang kubayangkan. Perbedaan lingkungan, beratnya tuntutan akademik, dan kesulitan menemukan kebersamaan yang sesuai membuatku kembali mempertanyakan arah perjalanan yang sedang kutempuh.',
      },
      {
        kind: 'text',
        text: 'Setelah melalui pertimbangan yang tidak mudah, aku memilih kembali melanjutkan pendidikanku di Indonesia.',
      },
      {
        kind: 'text',
        text: 'Ada rencana yang harus kususun ulang, ambisi yang harus kurelakan, dan waktu yang harus kukejar kembali.',
      },
      {
        kind: 'text',
        text: 'Aku sempat merasa tertinggal oleh target yang kubuat sendiri. Namun, perlahan aku memahami bahwa keberanian tidak hanya ditunjukkan dengan mengambil kesempatan besar, tetapi juga dengan kesediaan mengakui ketika sebuah pilihan tidak lagi sesuai.',
      },
      {
        kind: 'text',
        text: 'Kembali bukan selalu berarti mundur. Terkadang, seseorang perlu mengambil jalan yang berbeda untuk menjaga tujuan yang masih ingin diperjuangkannya.',
      },
    ],
    reflectionQuote:
      'Mengubah arah perjalanan bukan berarti kehilangan tujuan. Ada kalanya kita perlu mengambil jalan yang berbeda untuk menemukan kembali diri sendiri.',
  },
  {
    slug: 'bab-4',
    order: 5,
    label: 'Bab IV',
    title: 'Harga dari Sebuah Ambisi',
    subtitle: '2025–2026 — The Cost of Wanting More',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Di tengah perjalanan akademikku, rasa penasaran membawaku mengenal dunia pasar keuangan dan perdagangan valuta asing.',
      },
      {
        kind: 'text',
        text: 'Awalnya aku hanya ingin belajar. Aku mengikuti berbagai pembelajaran, mencoba memahami pergerakan pasar, dan memulai perjalanan itu secara diam-diam dengan harapan dapat membangun kemandirian finansial.',
      },
      {
        kind: 'text',
        text: 'Pada beberapa kesempatan, aku memperoleh hasil yang jauh melampaui bayanganku. Aku mampu memenuhi sebagian kebutuhan dengan usahaku sendiri, merasakan kebebasan mengambil keputusan, dan mulai membayangkan berbagai impian yang sebelumnya terasa begitu jauh.',
      },
      {
        kind: 'text',
        text: 'Namun, aku belum memahami bahwa keberhasilan yang datang dengan cepat juga membawa tanggung jawab yang besar.',
      },
      {
        kind: 'text',
        text: 'Aku mulai menginginkan lebih banyak.',
      },
      {
        kind: 'text',
        text: 'Batas antara keberanian dan kenekatan perlahan menjadi kabur. Aku terlalu percaya pada kemampuan sendiri dan tidak cukup memahami kapan harus berhenti.',
      },
      {
        kind: 'text',
        text: 'Apa yang kubangun dalam waktu yang panjang pernah hilang dalam satu malam.',
      },
      {
        kind: 'text',
        text: 'Aku mencoba bangkit. Beberapa kali aku berhasil kembali memperoleh hasil, tetapi beberapa kali pula aku mengulangi kesalahan yang sama. Aku bahkan harus menjual sejumlah barang yang sebelumnya kubeli dari hasil usahaku sendiri.',
      },
      {
        kind: 'text',
        text: 'Pada masa kesulitan, aku pernah mengambil risiko terhadap dana yang seharusnya digunakan untuk pendidikan. Keputusan itu kini menjadi salah satu pengingat paling penting tentang tanggung jawab yang dahulu belum sepenuhnya kupahami.',
      },
      {
        kind: 'text',
        text: 'Aku belajar bahwa kemampuan memperoleh sesuatu berbeda dengan kemampuan menjaganya.',
      },
      {
        kind: 'text',
        text: 'Bukan pasar semata yang menjadi lawanku. Ada keserakahan, ketidaksabaran, ego, dan keinginan untuk mendapatkan segalanya terlalu cepat yang harus kuhadapi dalam diriku sendiri.',
      },
      {
        kind: 'text',
        text: 'Aku tidak menuliskan pengalaman ini untuk menunjukkan seberapa tinggi aku pernah berada. Aku menuliskannya agar aku tidak melupakan betapa dalamnya seseorang dapat terjatuh ketika keberhasilan tidak disertai kebijaksanaan.',
      },
    ],
    reflectionQuote:
      'Keberhasilan tanpa pengendalian diri dapat menjadi awal dari sebuah kehancuran. Tidak semua kesempatan harus diambil, dan tidak semua keinginan harus dipenuhi.',
  },
  {
    slug: 'bab-5',
    order: 6,
    label: 'Bab V',
    title: 'September dan Segala Sesuatu yang Pergi',
    subtitle: '2026 — Love, Loss, and Letting Go',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Pertengahan tahun 2026 menjadi awal dari kehidupan yang semakin menuntut kemandirian.',
      },
      {
        kind: 'text',
        text: 'Aku menjalani berbagai tanggung jawab akademik, termasuk pengabdian kepada masyarakat melalui kegiatan KKN. Pada saat yang sama, aku mulai menghadapi kenyataan bahwa kebutuhan hidup harus kupenuhi dengan kemampuan yang semakin terbatas.',
      },
      {
        kind: 'text',
        text: 'Ada hari-hari ketika aku tidak mengetahui bagaimana akan memenuhi kebutuhan berikutnya. Namun, di antara kesulitan itu, aku tetap mencoba menemukan jalan untuk bertahan.',
      },
      {
        kind: 'text',
        text: 'Kemudian September datang.',
      },
      {
        kind: 'text',
        text: 'Pada awal bulan tersebut, seseorang yang kucintai memilih mengakhiri perjalanan kami bersama.',
      },
      {
        kind: 'text',
        text: 'Seseorang yang pernah menjadi bagian dari kebahagiaan, tempat berbagi cerita, dan salah satu nama yang hadir dalam bayangan masa depanku, kini tidak lagi berjalan di sampingku.',
      },
      {
        kind: 'text',
        text: 'Tidak lama setelah kepergiannya, aku kembali memperoleh sebuah keberhasilan yang sempat membuat berbagai impianku terasa begitu dekat.',
      },
      {
        kind: 'text',
        text: 'Aku hampir meyakini bahwa kehidupanku akan kembali membaik.',
      },
      {
        kind: 'text',
        text: 'Namun, aku kembali mengambil keputusan yang keliru. Keberhasilan itu tidak bertahan lama. Impian yang hampir menjadi kenyataan kembali menjauh, dan untuk kesekian kalinya aku harus menerima konsekuensi dari pilihanku sendiri.',
      },
      {
        kind: 'text',
        text: 'Dalam satu periode kehidupan, aku kehilangan seseorang yang kucintai sekaligus banyak hal yang telah kuperjuangkan.',
      },
      {
        kind: 'text',
        text: 'Hingga hari ini, terkadang aku masih merindukannya. Ada kenangan yang tidak dapat dipaksa pergi hanya karena sebuah hubungan telah berakhir.',
      },
      {
        kind: 'text',
        text: 'Namun, aku tidak ingin keberhasilanku kelak menjadi cara untuk membuatnya menyesal. Aku tidak ingin menjadikan rasa sakit sebagai alasan untuk membenci seseorang yang pernah membuatku bahagia.',
      },
      {
        kind: 'text',
        text: 'Aku ingin belajar menerima bahwa beberapa orang memang memiliki tempat yang indah dalam cerita kita, meskipun tidak ditakdirkan untuk tinggal hingga halaman terakhir.',
      },
    ],
    reflectionQuote:
      'Barangkali bentuk cinta yang paling dewasa adalah tetap mendoakan seseorang, bahkan ketika kita tidak lagi menjadi bagian dari kebahagiaannya.',
  },
  {
    slug: 'bab-6',
    order: 7,
    label: 'Bab VI',
    title: 'Sebuah Kota, Sebuah Titik Terendah',
    subtitle: 'Balikpapan, 2026 — Learning to Stand Again',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Aku datang ke Balikpapan untuk menjalani kerja praktik dengan membawa berbagai tanggung jawab dan harapan yang belum selesai.',
      },
      {
        kind: 'text',
        text: 'Namun, di balik perjalanan akademik tersebut, aku sedang menghadapi salah satu keadaan finansial paling sulit dalam hidupku.',
      },
      {
        kind: 'text',
        text: 'Aku yang sebelumnya begitu percaya diri terhadap kemampuanku, kini harus meminta bantuan kepada keluarga, teman, dan beberapa orang terdekat untuk memenuhi kebutuhan hidup.',
      },
      {
        kind: 'text',
        text: 'Ada kewajiban yang harus kuselesaikan. Ada kepercayaan yang harus kujaga. Ada tanggung jawab yang tidak boleh kuhindari hanya karena aku sedang berada dalam kesulitan.',
      },
      {
        kind: 'text',
        text: 'Di kota yang jauh dari rumah ini, aku mulai melihat kembali perjalanan hidupku dengan lebih jujur.',
      },
      {
        kind: 'text',
        text: 'Aku menyadari bahwa tidak seluruh kesulitan yang kualami merupakan kesalahan keadaan. Sebagian di antaranya adalah akibat dari keputusan-keputusanku sendiri.',
      },
      {
        kind: 'text',
        text: 'Selama ini, aku begitu sibuk mengejar masa depan hingga lupa membangun fondasi yang diperlukan untuk menjaganya. Aku ingin menjadi seseorang yang berhasil, tetapi belum cukup sabar menjalani proses untuk menjadi seseorang yang bertanggung jawab.',
      },
      {
        kind: 'text',
        text: 'Mungkin kali ini aku tidak perlu terburu-buru membuktikan apa pun kepada siapa pun.',
      },
      {
        kind: 'text',
        text: 'Aku perlu menyelesaikan kewajibanku, memperbaiki kesalahanku, mengatur kembali kehidupan, dan membangun masa depan melalui langkah-langkah yang lebih terukur.',
      },
      {
        kind: 'text',
        text: 'Aku tidak harus mendapatkan kembali semua yang pernah hilang.',
      },
      {
        kind: 'text',
        text: 'Aku harus mendapatkan kembali diriku sendiri.',
      },
    ],
    reflectionQuote:
      'Memulai kembali bukanlah sesuatu yang memalukan. Yang lebih menyedihkan adalah menyadari kesalahan, tetapi memilih untuk tidak pernah berubah.',
  },
  {
    slug: 'bab-7',
    order: 8,
    label: 'Bab VII',
    title: 'Sebelum Menjadi Seseorang',
    subtitle: 'The Art of Becoming',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Di tengah berbagai hal yang terjadi, aku kembali merenungkan tiga pertanyaan sederhana.',
      },
      {
        kind: 'question',
        text: 'Who am I?',
      },
      {
        kind: 'question',
        text: 'What do I want?',
      },
      {
        kind: 'question',
        text: 'What can I give?',
      },
      {
        kind: 'text',
        text: 'Siapa sebenarnya diriku? Apa yang sungguh-sungguh ingin kuperjuangkan? Dan apa yang dapat kuberikan kepada kehidupan ini?',
      },
      {
        kind: 'text',
        text: 'Aku tidak ingin lagi mendefinisikan diriku hanya melalui pencapaian, uang, pendidikan, atau seseorang yang berada di sampingku.',
      },
      {
        kind: 'text',
        text: 'Aku ingin mengenali diriku melalui prinsip yang kupegang, keputusan yang kuambil, tanggung jawab yang kuselesaikan, dan kebaikan yang mampu kuberikan.',
      },
      {
        kind: 'text',
        text: 'Aku mulai memahami bahwa mencintai diri sendiri tidak berarti membenarkan segala kesalahan. Mencintai diri sendiri juga berarti memiliki keberanian untuk mengakui kekurangan, menerima konsekuensi, dan mendisiplinkan diri agar tidak terus mengulangi hal yang sama.',
      },
      {
        kind: 'text',
        text: 'Sebelum mampu mengendalikan sesuatu di luar diriku, aku harus terlebih dahulu belajar mengendalikan pikiran, perasaan, keyakinan, dan tindakanku.',
      },
      {
        kind: 'text',
        text: 'Keberanian untuk memulai harus berjalan bersama kebijaksanaan. Kegigihan harus berjalan bersama kemampuan mengevaluasi diri. Dan ambisi harus selalu memiliki batas yang tidak mengorbankan tanggung jawab.',
      },
      {
        kind: 'text',
        text: 'Aku masih ingin bermimpi besar. Namun, aku tidak ingin lagi membangun impian di atas fondasi yang rapuh.',
      },
    ],
    reflectionQuote:
      'Perjuangan terbesar dalam kehidupan bukanlah mengalahkan orang lain, melainkan mengendalikan diri ketika kita memiliki kesempatan untuk melampaui batas.',
  },
  {
    slug: 'bab-8',
    order: 9,
    label: 'Bab VIII',
    title: 'Untuk Tahun yang Akan Datang',
    subtitle: '2027 — A Promise to Myself',
    sectionType: 'chapter',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Aku tidak mengetahui apa yang akan terjadi pada tahun 2027.',
      },
      {
        kind: 'text',
        text: 'Aku masih memiliki pendidikan yang harus kuselesaikan, kewajiban yang harus kutunaikan, impian yang belum tercapai, dan berbagai bagian dalam diriku yang masih perlu diperbaiki.',
      },
      {
        kind: 'text',
        text: 'Aku berharap dapat menyelesaikan pendidikan sesuai target yang selama ini kuperjuangkan. Aku ingin kembali membangun kemandirian, memperdalam ilmu, memperbaiki keadaan finansial, membahagiakan Ayah dan keluargaku, serta menjalani kehidupan dengan arah yang lebih jelas.',
      },
      {
        kind: 'text',
        text: 'Namun, kali ini aku tidak ingin mengukur keberhasilan hanya dari seberapa cepat aku sampai pada tujuan.',
      },
      {
        kind: 'text',
        text: 'Aku ingin memiliki keberhasilan yang mampu kujaga, ilmu yang mampu kugunakan, rezeki yang mampu kupertanggungjawabkan, dan hati yang tidak kehilangan rasa syukur.',
      },
      {
        kind: 'text',
        text: 'Jika aku terjatuh, aku ingin belajar berdiri dengan cara yang berbeda. Jika aku gagal, aku ingin memahami penyebabnya sebelum mencoba kembali. Jika sebuah impian harus kulepaskan, aku ingin melakukannya tanpa kehilangan keberanian untuk memiliki impian yang baru.',
      },
      {
        kind: 'text',
        text: 'Aku tidak meminta tahun yang bebas dari ujian. Aku hanya berharap menjadi seseorang yang lebih siap, lebih dewasa, dan lebih bijaksana dalam menghadapinya.',
      },
    ],
    reflectionQuote:
      'Semoga kali ini aku tidak hanya berhasil mencapai sesuatu, tetapi juga berhasil menjadi seseorang.',
  },
  {
    slug: 'epilog',
    order: 10,
    label: 'Epilog',
    title: 'Ceritaku Belum Selesai',
    sectionType: 'epilogue',
    dropCap: true,
    paragraphs: [
      {
        kind: 'text',
        text: 'Hampir lima tahun telah berlalu sejak pagi yang mengubah kehidupanku.',
      },
      {
        kind: 'text',
        text: 'Aku telah mengenal kehilangan, penolakan, cinta, keberhasilan, kegagalan, penyesalan, dan keberanian untuk memulai kembali.',
      },
      {
        kind: 'text',
        text: 'Jika aku dapat berbicara kepada diriku pada Januari 2022, mungkin aku akan mengatakan bahwa perjalanan di depan tidak akan berjalan sebagaimana yang pernah ia bayangkan.',
      },
      {
        kind: 'text',
        text: 'Akan ada pintu yang tertutup. Akan ada impian yang runtuh. Akan ada seseorang yang pergi. Dan akan ada masa ketika ia harus mengumpulkan kembali bagian-bagian dari dirinya yang berantakan.',
      },
      {
        kind: 'text',
        text: 'Namun, aku juga ingin mengatakan kepadanya bahwa kehidupan tidak berakhir ketika sebuah rencana gagal.',
      },
      {
        kind: 'text',
        text: 'Kepada Ibu, semoga setiap langkah baikku menjadi bagian dari doa yang tidak pernah terputus.',
      },
      {
        kind: 'text',
        text: 'Kepada Ayah dan keluargaku, semoga aku masih memiliki cukup waktu untuk memberikan kebahagiaan yang layak kalian terima.',
      },
      {
        kind: 'text',
        text: 'Kepada seseorang yang pernah kucintai, terima kasih karena pernah menjadi bagian dari perjalanan ini. Semoga kehidupan mempertemukanmu dengan kebahagiaan.',
      },
      {
        kind: 'text',
        text: 'Dan kepada diriku sendiri, terima kasih karena masih bersedia memperbaiki apa yang pernah kau rusak, memperjuangkan apa yang masih mungkin diperjuangkan, dan menerima apa yang tidak dapat kauubah.',
      },
      {
        kind: 'text',
        text: 'Aku belum menjadi seseorang yang selama ini kuimpikan. Aku masih memiliki banyak kekurangan dan masih harus belajar memahami kehidupan.',
      },
      {
        kind: 'text',
        text: 'Namun, barangkali kehidupan memang bukan tentang menjadi sempurna. Kehidupan adalah perjalanan untuk menjadi lebih baik, tanpa melupakan dari mana kita berasal dan kepada siapa kita akan kembali.',
      },
      {
        kind: 'text',
        text: 'Aku telah kehilangan beberapa bab yang paling indah dalam hidupku.',
      },
      {
        kind: 'text',
        text: 'Namun, selama Allah masih mengizinkanku melangkah, ceritaku belum selesai.',
        bold: true,
      },
    ],
  },
  {
    slug: 'doa',
    order: 11,
    label: 'Doa',
    title: 'Kepada-Mu Aku Menitipkan Segalanya',
    sectionType: 'prayer',
    dropCap: false,
    paragraphs: [
      {
        kind: 'text',
        text: 'Bismillahirrahmanirrahim.',
        italic: true,
      },
      {
        kind: 'text',
        text: 'Ya Allah, Engkau mengetahui seluruh perjalanan hidupku, setiap harapan yang kusimpan, setiap kesalahan yang pernah kulakukan, setiap kehilangan yang membuatku terluka, dan setiap perjuangan yang tidak mampu kujelaskan kepada siapa pun.',
      },
      {
        kind: 'text',
        text: 'Ampunilah aku atas segala dosa, kelalaian, kesombongan, dan keputusan yang pernah merugikan diriku maupun orang lain. Ampunilah aku atas nikmat yang sering kulupakan dan atas hati yang terkadang lebih sibuk mengejar dunia daripada mengingat-Mu.',
      },
      {
        kind: 'text',
        text: 'Ya Allah, ampunilah dosa-dosa Ibuku. Lapangkanlah kuburnya, terangilah tempat peristirahatannya, terimalah amal ibadahnya, dan tempatkanlah ia di tempat terbaik di sisi-Mu. Jadikanlah ilmu, amal, dan kebaikanku sebagai bagian dari pahala yang terus mengalir untuknya.',
      },
      {
        kind: 'text',
        text: 'Jagalah Ayahku dan keluargaku. Karuniakanlah kepada mereka kesehatan, kebahagiaan, umur yang berkah, dan kehidupan yang senantiasa berada dalam lindungan-Mu. Izinkanlah aku membahagiakan mereka selagi waktu masih memberikan kesempatan.',
      },
      {
        kind: 'text',
        text: 'Ya Allah, jadikanlah aku pribadi yang lebih baik. Berikanlah aku kesabaran dalam menghadapi ujian, keikhlasan dalam menerima kehilangan, kebijaksanaan dalam mengambil keputusan, dan kemampuan mengendalikan diri ketika Engkau memberikan keberhasilan.',
      },
      {
        kind: 'text',
        text: 'Mudahkanlah pendidikanku, berkahilah ilmuku, lancarkanlah urusanku, dan mampukanlah aku menyelesaikan segala kewajiban serta tanggung jawabku. Bukakanlah pintu rezeki yang halal, baik, cukup, dan penuh keberkahan.',
      },
      {
        kind: 'text',
        text: 'Jagalah seseorang yang pernah kucintai, di mana pun ia berada. Apabila masih ada kebaikan yang Engkau takdirkan dalam pertemuan kami kembali, pertemukanlah kami melalui jalan yang Engkau ridai. Namun, apabila jalan kami memang telah berbeda, lapangkanlah hati kami dan tuntunlah kami menuju kebahagiaan masing-masing.',
      },
      {
        kind: 'text',
        text: 'Ya Allah, apabila impian yang sedang kuperjuangkan baik bagi dunia dan akhiratku, dekatkanlah, mudahkanlah, dan berkahilah. Namun, apabila bukan itu yang terbaik bagiku, gantikanlah dengan sesuatu yang lebih baik dan kuatkanlah hatiku untuk menerima ketetapan-Mu.',
      },
      {
        kind: 'text',
        text: 'Jangan biarkan keberhasilan membuatku sombong, kekayaan membuatku lalai, ilmu membuatku merasa paling benar, dan cinta kepada manusia membuatku melupakan-Mu.',
      },
      {
        kind: 'text',
        text: 'Aku tidak meminta kehidupan yang sempurna. Aku memohon hati yang kuat ketika diuji, pikiran yang jernih ketika mengambil keputusan, serta keimanan yang tetap terjaga ketika segala sesuatu tidak berjalan sesuai harapan.',
      },
      {
        kind: 'text',
        text: 'Bimbinglah aku sepanjang perjalanan ini hingga kelak aku dapat kembali kepada-Mu dengan hati yang bersih, jiwa yang tenang, dosa yang diampuni, amal yang Engkau terima, dan akhir kehidupan yang husnul khatimah.',
      },
      {
        kind: 'text',
        text: 'Aamiin Ya Rabbal ‘Alamin.',
        italic: true,
      },
    ],
  },
  {
    slug: 'catatan-penulis',
    order: 12,
    label: 'Closing Note',
    title: "Author's Closing Note",
    sectionType: 'closing',
    dropCap: false,
    paragraphs: [
      {
        kind: 'text',
        text: 'Ditulis sebagai pengingat untuk diriku sendiri, bahwa masa lalu tidak dapat diulang, tetapi masa depan masih dapat diperjuangkan.',
      },
      {
        kind: 'text',
        text: 'Semoga setiap orang yang membaca kisah ini dapat menemukan keberanian untuk memperbaiki diri, menerima kehilangan, dan kembali melangkah meskipun kehidupan tidak selalu berjalan sesuai harapan.',
      },
      {
        kind: 'signature-space',
        dateLabel: 'Balikpapan, 31 Desember 2026',
        authorName: 'Ananda Nur Daffa Zain',
        closingLine: 'The end of a chapter, not the end of my story.',
        statusNote: 'Tanda tangan digital penulis · rencana penandatanganan edisi pertama.',
      },
    ],
  },
  {
    slug: 'hak-cipta',
    order: 13,
    label: 'Colophon',
    title: 'Copyright & Publication Information',
    sectionType: 'copyright',
    dropCap: false,
    paragraphs: [
      {
        kind: 'text',
        text: '© 2026 Ananda Nur Daffa Zain. All rights reserved.',
        bold: true,
      },
      {
        kind: 'text',
        text: 'First Edition — Independent Personal Publication.',
      },
      {
        kind: 'text',
        text: 'This book is a personal autobiographical reflection inspired by real-life experiences. Certain personal and financial details have intentionally been omitted to maintain privacy and preserve the reflective nature of the work.',
      },
    ],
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
    sourceLabel: 'Chapter I — Januari yang Mengubah Segalanya',
    chapterSlug: 'bab-1',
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
    sourceLabel: 'Chapter II — Pintu yang Akhirnya Terbuka',
    chapterSlug: 'bab-2',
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
    sourceLabel: 'Chapter III — Ketika Hidup Mengubah Rencana',
    chapterSlug: 'bab-3',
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
    sourceLabel: 'Chapter IV — Harga dari Sebuah Ambisi',
    chapterSlug: 'bab-4',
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
    sourceLabel: 'Chapter IV — Harga dari Sebuah Ambisi',
    chapterSlug: 'bab-4',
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
    sourceLabel: 'Chapter V — September dan Segala Sesuatu yang Pergi',
    chapterSlug: 'bab-5',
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
    sourceLabel: 'Chapter V — September dan Segala Sesuatu yang Pergi',
    chapterSlug: 'bab-5',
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
    sourceLabel: 'Chapter VI — Sebuah Kota, Sebuah Titik Terendah',
    chapterSlug: 'bab-6',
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
    sourceLabel: 'Chapter VI — Sebuah Kota, Sebuah Titik Terendah',
    chapterSlug: 'bab-6',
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
    sourceLabel: 'Chapter VII — Sebelum Menjadi Seseorang',
    chapterSlug: 'bab-7',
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
    sourceLabel: 'Chapter VII — Sebelum Menjadi Seseorang',
    chapterSlug: 'bab-7',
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
    sourceLabel: 'Chapter VIII — Untuk Tahun yang Akan Datang',
    chapterSlug: 'bab-8',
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
