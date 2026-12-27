import type { BookChapter } from './ceritakuBook';
type BilingualSection = { slug: string; label: readonly [string, string]; title: readonly [string, string]; paragraphs: readonly (readonly [string, string])[] };
const opening: BilingualSection[] = [
  {
    "slug": "pesan-untuk-pembaca",
    "label": [
      "Pengantar",
      "Opening Note"
    ],
    "title": [
      "Sebelum Kamu Membaca",
      "Before You Begin"
    ],
    "paragraphs": [
      [
        "Jangan terburu-buru mencari akhir yang bahagia di dalam buku ini. Ada halaman yang mungkin membuatmu tersenyum, ada yang terasa berat, dan ada yang barangkali hanya akan membuatmu diam sejenak. Tidak ada kewajiban untuk merasakan sesuatu yang sama denganku.",
        "Do not rush to find a happy ending in this book. Some pages may make you smile, some may feel heavy, and others may simply leave you quiet for a while. You are under no obligation to feel what I felt."
      ],
      [
        "Karena itu, bacalah dengan membawa pengalamanmu sendiri. Jika suatu kalimat mengingatkanmu pada seseorang, sebuah rumah, atau impian yang pernah kau tinggalkan, berhentilah sebentar di sana. Buku ini tidak hanya menyediakan ruang bagi ceritaku, tetapi juga bagi cerita yang mungkin sedang kamu jalani.",
        "So bring your own experiences to these pages. If a sentence reminds you of someone, a home, or a dream you once left behind, pause there for a moment. This book has room not only for my story, but also for the one you may be living."
      ]
    ]
  },
  {
    "slug": "refleksi-tahunan",
    "label": [
      "Refleksi Tahunan",
      "Annual Reflections"
    ],
    "title": [
      "Setiap Tahun Memiliki Ceritanya",
      "Every Year Has Its Own Story"
    ],
    "paragraphs": [
      [
        "Aku tidak mengingat setiap tanggal dalam hidupku. Untuk tahun-tahun yang kenangannya telah memudar, aku memilih menuliskan makna yang kutemukan tanpa menciptakan peristiwa yang tidak lagi dapat kuingat. Inilah cara diriku hari ini menengok waktu yang telah berlalu.",
        "I do not remember every date in my life. For the years whose memories have faded, I choose to reflect on what they mean without inventing events I can no longer recall. This is how I look back on the time that has passed."
      ],
      [
        "2011",
        "2011"
      ],
      [
        "Di awal perjalanan sekolah, dunia yang sebelumnya begitu kecil mulai memiliki banyak wajah baru. Aku menengok masa itu sebagai awal dari caraku belajar mengenali orang lain, juga mengenali diriku sendiri.",
        "At the beginning of school, the world that had seemed so small began to fill with unfamiliar faces. Looking back, I see it as the beginning of learning to know others and, eventually, myself."
      ],
      [
        "2012",
        "2012"
      ],
      [
        "Masa kecil masih memberiku keberanian untuk bertanya tanpa takut dianggap tidak tahu. Seiring bertambahnya usia, aku ingin tetap memiliki rasa ingin tahu yang sederhana itu.",
        "Childhood gave me the courage to ask questions without fearing that I might seem ignorant. As I grow older, I hope to keep that simple curiosity."
      ],
      [
        "2013",
        "2013"
      ],
      [
        "Aku mengenal arti pertemanan melalui tahun-tahun yang saat itu terasa biasa. Kini, setelah waktu membawa banyak orang ke jalan masing-masing, aku tahu bahwa kebersamaan kecil pun dapat menjadi kenangan yang bernilai.",
        "I came to know friendship through years that felt ordinary at the time. Now that time has taken many people in their own directions, I understand how even small moments of companionship can become precious memories."
      ],
      [
        "2014",
        "2014"
      ],
      [
        "Ketika mengenang masa sekolah, aku melihat seorang anak yang masih mencoba memahami keberanian. Ada keberanian untuk bersikap tegas, tetapi ada pula keberanian untuk menahan diri dan mendengarkan.",
        "When I look back on school, I see a child still learning to understand courage. There is courage in standing firm, but also in restraining oneself and listening."
      ],
      [
        "2015",
        "2015"
      ],
      [
        "Selembar kertas pernah menjadi jalan bagiku untuk menyampaikan perasaan yang sulit kuucapkan. Dari hal sederhana itu, aku belajar bahwa terkadang seseorang membutuhkan waktu sebelum mampu berbicara dengan jujur.",
        "A sheet of paper once gave me a way to express feelings I struggled to say aloud. That simple thing taught me that sometimes people need time before they can speak honestly."
      ],
      [
        "2016",
        "2016"
      ],
      [
        "Kenangan akhir masa sekolah dasar memiliki kehangatan tersendiri. Ada orang-orang yang dahulu dapat kutemui tanpa harus merencanakan apa-apa, dan kini justru keseharian itulah yang kurindukan.",
        "The final years of primary school hold a particular warmth. There were people I could once see without making any plans, and now it is precisely that ordinary closeness that I miss."
      ],
      [
        "2017",
        "2017"
      ],
      [
        "Setelah meninggalkan satu lingkungan, aku mulai mengenal dunia melalui tempat dan orang yang berbeda. Tidak setiap perpisahan harus dimaknai sebagai kehilangan; sebagian justru merupakan awal dari perjalanan yang baru.",
        "After leaving a familiar environment, I began to discover the world through different places and people. Not every farewell needs to be understood as a loss; some mark the beginning of another journey."
      ],
      [
        "2018",
        "2018"
      ],
      [
        "Ada banyak perubahan yang berlangsung diam-diam ketika seseorang tumbuh. Aku tidak lagi dapat mengingat semuanya, tetapi tahun-tahun itu menjadi bagian dari proses panjang untuk memahami apa yang berarti bagiku.",
        "Many changes happen quietly as a person grows. I can no longer remember them all, but those years formed part of a long process of understanding what matters to me."
      ],
      [
        "2019",
        "2019"
      ],
      [
        "Jarak mengubah cara orang-orang hadir dalam keseharian. Ketika melihat kembali tahun ini, aku ingin mengingat bahwa waktu dan kedekatan tidak selalu berjalan bersama.",
        "Distance changes the ways people are present in our daily lives. Looking back on this year, I want to remember that time and closeness do not always move together."
      ],
      [
        "2020",
        "2020"
      ],
      [
        "Masa pandemi mengubah banyak rencana, termasuk cara belajar dan bertemu dengan orang lain. Tahun itu mengingatkanku bahwa menyesuaikan diri merupakan kemampuan yang perlu dipelajari, terutama saat keadaan tidak sesuai keinginan.",
        "The pandemic changed many plans, including the ways we learned and met others. That year reminds me that adapting is a skill worth learning, particularly when circumstances differ from our wishes."
      ],
      [
        "2021",
        "2021"
      ],
      [
        "Seseorang yang pernah kukenal semasa kecil kembali menjadi bagian dari keseharianku. Pertemuan itu mengajarkanku bahwa waktu dapat membuka kesempatan, tetapi keberanianlah yang membuat kita mampu memanfaatkannya.",
        "Someone I had known in childhood became part of my daily life again. That reunion taught me that time can make an opportunity possible, but courage allows us to take it."
      ],
      [
        "2022",
        "2022"
      ],
      [
        "Kepergian Ibu mengubah caraku memandang rumah dan waktu. Di tengah kehilangan itu, aku belajar bahwa merawat kenangan tidak mengharuskanku berhenti melanjutkan hidup.",
        "Mother’s passing changed the way I understood home and time. Amid that loss, I learned that cherishing memories does not require me to stop living."
      ],
      [
        "2023",
        "2023"
      ],
      [
        "Setelah menghadapi beberapa penolakan, akhirnya aku memperoleh kesempatan melanjutkan pendidikan di Yogyakarta. Aku ingin mengingat bahwa sebuah jalan yang terbuka setelah jalan lain tertutup tetap layak diperjuangkan dengan sepenuh hati.",
        "After facing several rejections, I finally received the opportunity to continue my education in Yogyakarta. I want to remember that a path opening after others have closed is still worth pursuing wholeheartedly."
      ],
      [
        "2024",
        "2024"
      ],
      [
        "Menjalani pendidikan membuatku semakin memahami jarak antara keinginan dan kemampuan yang harus dibangun. Aku belajar bahwa penguasaan ilmu tidak dapat digantikan oleh semangat saja; ia memerlukan ketekunan yang berlangsung dari hari ke hari.",
        "My education made me better understand the distance between aspiration and the skills that must be built. I learned that enthusiasm alone cannot replace knowledge; it takes perseverance, day after day."
      ],
      [
        "2025",
        "2025"
      ],
      [
        "Aku mulai memahami bahwa mendapatkan sesuatu dan menjaganya merupakan dua kemampuan yang berbeda. Ada keberhasilan yang terasa menyenangkan, tetapi ada juga keputusan yang kelak membuatku memikirkan kembali arah ambisiku.",
        "I began to understand that gaining something and keeping it are two different abilities. There were successes that felt rewarding, but also decisions that would later make me reconsider the direction of my ambition."
      ],
      [
        "2026",
        "2026"
      ],
      [
        "Perkuliahan, pengabdian kepada masyarakat, perpisahan, dan kerja praktik memberiku pengalaman yang tidak serupa. Menjelang akhir tahun, aku ingin menata kembali apa yang masih bisa kuperbaiki, sambil membawa pelajaran dari setiap perjalanan menuju tahun berikutnya.",
        "University, community service, separation, and my internship gave me different kinds of experience. As the year draws to a close, I want to put right what I still can, carrying the lessons of each journey into the year ahead."
      ]
    ]
  }
];
const reflections: BilingualSection[] = [
  {
    "slug": "kepada-ibu",
    "label": [
      "Refleksi 01",
      "Reflection 01"
    ],
    "title": [
      "Hal yang Ingin Kusampaikan kepada Ibu",
      "Things I Wish I Could Tell My Mother"
    ],
    "paragraphs": [
      [
        "Bu, ada begitu banyak hal yang ingin kuceritakan, tetapi jika kesempatan itu diberikan hanya untuk beberapa menit, aku ingin lebih dahulu menanyakan kabarmu. Dahulu aku terbiasa datang membawa cerita; sekarang aku belajar bahwa mendengarkan pun merupakan bentuk kasih sayang.",
        "Mother, there are so many things I wish I could tell you. But if I were granted only a few minutes, I would first want to ask how you are. I used to arrive with stories of my own; now I understand that listening is another way of loving."
      ],
      [
        "Bu, dari semua hal yang ingin kusampaikan, aku terutama ingin tetap menjadi anak yang kamu kenali, bukan karena seberapa jauh aku berhasil, melainkan karena aku tidak melupakan nilai-nilai baik yang pernah kau ajarkan. Aku belum dapat mewujudkan semua harapan, tetapi aku ingin terus berusaha, menitipkan rindu dalam doa, dan menjaga orang-orang yang masih Allah titipkan kepadaku.",
        "Mother, of all the things I want to tell you, what matters most is that I remain a son you would recognize, not by how much I have achieved but by the values I have not forgotten. I have yet to fulfil every hope, but I want to keep trying, entrust my longing to prayer, and care for those God has still entrusted to me."
      ]
    ]
  },
  {
    "slug": "yang-tak-terucap",
    "label": [
      "Refleksi 02",
      "Reflection 02"
    ],
    "title": [
      "Hal yang Tidak Pernah Terucapkan",
      "Things I Never Said"
    ],
    "paragraphs": [
      [
        "Ada ucapan terima kasih yang dahulu kutunda karena kupikir masih ada waktu. Ada permintaan maaf yang sulit kuucapkan karena aku terlalu sibuk mempertahankan pendapat sendiri. Kini aku ingin lebih peka terhadap waktu, sebab tidak semua percakapan memperoleh kesempatan kedua.",
        "There are words of thanks I once postponed because I believed there would still be time. There are apologies I struggled to offer because I was too busy defending my own view. I want to be more attentive to time, because not every conversation receives a second chance."
      ],
      [
        "Karena ada hal yang sudah tidak dapat kuulang, aku tidak ingin menggunakan tulisan ini untuk menuntut jawaban dari siapa pun. Cukup bagiku untuk mengakui bahwa ada perasaan yang pernah salah kusampaikan, kebaikan yang belum sempat kubalas, dan pelajaran yang akan kubawa dalam caraku memperlakukan orang lain setelah ini.",
        "Because there are things I cannot undo, I do not want to use these pages to demand answers from anyone. It is enough to acknowledge feelings I expressed poorly, kindnesses I had no chance to repay, and lessons I will carry into the way I treat others from now on."
      ]
    ]
  },
  {
    "slug": "perjuangan-yang-tak-terlihat",
    "label": [
      "Refleksi 03",
      "Reflection 03"
    ],
    "title": [
      "Perjuangan yang Tidak Terlihat",
      "The Battles No One Sees"
    ],
    "paragraphs": [
      [
        "Ada bagian dari hidupku yang tidak mudah kuceritakan. Bahkan di lingkungan keluarga sendiri, aku kadang mendengar perkataan yang membuatku merasa kecil. Aku tahu ada keputusan keuangan yang belum mampu kujalani dengan baik, dan aku tidak ingin mencari alasan untuk membenarkan kesalahanku. Namun, di tengah usaha untuk memperbaikinya, aku pun ingin dimengerti.",
        "There are parts of my life that are difficult to talk about. Even within my family, I sometimes hear words that make me feel small. I know that I have not always handled my financial decisions well, and I do not want to find excuses for my mistakes. But while trying to put things right, I also want to be understood."
      ],
      [
        "Di saat seperti itu, kadang yang kuinginkan bukan nasihat panjang atau jawaban atas semua masalah. Aku hanya ingin punya ruang untuk bercerita tanpa merasa harus membela diriku setiap saat. Ada hal-hal yang sampai hari ini masih kusimpan sendiri karena aku belum siap mengungkapkannya.",
        "At times like those, I do not need lengthy advice or an answer to every problem. I simply want a space to speak without feeling that I have to defend myself at every turn. There are things I still keep to myself because I am not ready to share them."
      ],
      [
        "Aku menulis bagian ini bukan untuk menyalahkan siapa pun atau meminta rasa kasihan. Aku masih perlu belajar mengatur uang, menjaga ambisi, dan menghadapi akibat dari pilihanku. Tetapi aku juga ingin mengingat bahwa kesalahan yang pernah kubuat tidak menentukan seluruh nilai diriku. Aku masih punya kesempatan untuk berubah.",
        "I write this not to blame anyone or ask for pity. I still need to learn to manage money, set limits on my ambition, and face the consequences of my choices. But I also want to remember that my mistakes do not determine my whole worth. I still have a chance to change."
      ]
    ]
  },
  {
    "slug": "tak-semua-harus-dijelaskan",
    "label": [
      "Refleksi 04",
      "Reflection 04"
    ],
    "title": [
      "Tidak Semua Hal Harus Dijelaskan",
      "Not Everything Needs to Be Explained"
    ],
    "paragraphs": [
      [
        "Tidak semua cerita harus kusampaikan agar dianggap nyata. Ada bagian yang ingin kujaga untuk diriku sendiri, bukan karena cerita itu tidak berarti, melainkan karena belum tiba waktunya untuk kubagikan. Aku berharap orang lain bisa menghargai batas itu.",
        "Not every story needs to be told to be considered real. There are parts I want to keep to myself, not because they do not matter, but because the time to share them has not yet come. I hope others can respect that boundary."
      ],
      [
        "Menjaga sebagian cerita untuk diriku sendiri bukan berarti aku tidak pernah merasa kesepian. Aku ingin bangkit bukan untuk membalas perkataan yang pernah menyakitiku, melainkan karena aku ingin hidup dengan lebih baik. Semoga suatu hari nanti aku bisa menceritakan perjalanan ini dengan hati yang lebih lapang, tanpa harus membuka setiap luka yang pernah ada.",
        "Keeping some stories to myself does not mean I never feel lonely. I want to rise again not to repay hurtful words, but because I want to live better. I hope that someday I can tell this story with a lighter heart, without having to reveal every wound along the way."
      ],
      [
        "Aku ingin membebaskan diriku dari keharusan membuktikan segalanya. Penilaian orang lain dapat menjadi bahan renungan, tetapi tidak semuanya pantas kujadikan ukuran nilai diriku. Bahkan ketika perkataan seseorang menyakitkan, aku ingin menjaga lisanku agar tidak membalas dengan cara yang sama.",
        "I want to free myself from the need to prove everything. Other people’s judgments may give me something to consider, but they do not all deserve to define my worth. Even when someone’s words hurt me, I want to guard my own speech rather than respond in kind."
      ],
      [
        "لَا يَسْخَرْ قَوْمٌ مِنْ قَوْمٍ",
        "لَا يَسْخَرْ قَوْمٌ مِنْ قَوْمٍ"
      ],
      [
        "Latin: Lā yaskhar qaumun min qaumin.",
        "Transliteration: Lā yaskhar qaumun min qaumin."
      ],
      [
        "Makna: Janganlah suatu kaum mengolok-olok kaum yang lain (penggalan QS. Al-Hujurat [49]: 11).",
        "Meaning: Let no group ridicule another group (excerpt from Qur’an, Al-Hujurat [49]: 11)."
      ]
    ]
  },
  {
    "slug": "impian-dan-kenyataan",
    "label": [
      "Refleksi 05",
      "Reflection 05"
    ],
    "title": [
      "Di Antara Impian dan Kenyataan",
      "Between Dreams and Reality"
    ],
    "paragraphs": [
      [
        "Impian dapat terlihat sangat jelas ketika aku membayangkannya dari tempat yang aman. Kenyataan, sebaliknya, meminta sesuatu yang lebih konkret: waktu, biaya, kesiapan, pengetahuan, dan kesanggupan menerima perubahan. Aku belajar membedakan cita-cita yang ingin kutuju dari cara yang kupilih untuk mencapainya.",
        "A dream can look perfectly clear when imagined from a safe place. Reality, however, asks for concrete things: time, money, readiness, knowledge, and a willingness to accept change. I am learning to distinguish the destination I want from the route I choose."
      ],
      [
        "Saat kenyataan tidak sesuai rencana, aku ingin bertanya apa yang masih dapat dikerjakan, bukan sekadar apa yang telah hilang. Mengubah jalan bukan selalu berarti mengkhianati impian. Terkadang itulah keputusan yang memungkinkan seseorang meneruskan perjalanan.",
        "When reality does not follow a plan, I want to ask what can still be done rather than only what has been lost. Changing course does not always mean betraying a dream. Sometimes it is the decision that makes continuing possible."
      ],
      [
        "Ketika melihat orang lain melangkah lebih jauh, aku perlu mengingat bahwa aku hanya melihat sebagian dari perjalanan mereka. Titik awal, kesempatan, dan tanggung jawab setiap orang berbeda. Aku tidak sedang berlomba untuk hidup seperti mereka; aku sedang belajar menggunakan waktu dan kesempatan yang Allah titipkan kepadaku.",
        "When I see others move further ahead, I need to remember that I can see only part of their journey. Each person begins with different opportunities and responsibilities. I am not racing to live as they do; I am learning to use the time and opportunities Allah has entrusted to me."
      ]
    ]
  },
  {
    "slug": "harga-menjadi-dewasa",
    "label": [
      "Refleksi 06",
      "Reflection 06"
    ],
    "title": [
      "Harga Menjadi Dewasa",
      "The Price of Growing Up"
    ],
    "paragraphs": [
      [
        "Menjadi dewasa bukan hanya perkara bertambahnya kebebasan. Di balik kesempatan memilih, ada tanggung jawab atas akibat pilihan itu. Sebuah keputusan yang kelihatannya kecil bisa memengaruhi banyak hal di kemudian hari. Aku ingin belajar mempertimbangkan akibat tersebut sebelum tergesa-gesa melangkah.",
        "Growing up is not simply a matter of gaining freedom. Behind the opportunity to choose lies responsibility for the results of that choice. A seemingly small decision may affect many things later. I want to consider those consequences before rushing ahead."
      ],
      [
        "Dalam belajar memikul tanggung jawab, aku tidak harus mengetahui semuanya seorang diri. Kedewasaan juga berarti mampu bertanya, meminta bantuan, dan mendengarkan nasihat tanpa merasa harga diri berkurang. Ada keberanian yang justru terlihat ketika seseorang mengakui bahwa ia masih perlu belajar.",
        "As I learn to carry responsibility, I do not have to know everything on my own. Maturity also means asking questions, requesting help, and listening to advice without feeling diminished. There is a kind of courage in admitting that one still has much to learn."
      ]
    ]
  },
  {
    "slug": "berdamai-dengan-masa-lalu",
    "label": [
      "Refleksi 07",
      "Reflection 07"
    ],
    "title": [
      "Berdamai dengan Masa Lalu",
      "Making Peace with the Past"
    ],
    "paragraphs": [
      [
        "Berdamai tidak berarti menghapus ingatan atau berpura-pura bahwa sesuatu tidak pernah terjadi. Bagiku, berdamai berarti mengenali bagian masa lalu yang masih memerlukan tanggung jawab, kemudian membiarkan bagian yang tidak lagi dapat kuubah berada di tempatnya.",
        "Making peace does not mean erasing memories or pretending something never happened. To me, it means recognizing the parts of the past for which I still bear responsibility, then allowing what I can no longer change to remain where it belongs."
      ],
      [
        "Aku tidak ingin mengukur seluruh hidupku dari hari terburuk yang pernah kulewati. Ada kebaikan yang tumbuh di masa yang sama dengan kesulitan. Aku ingin menyimpan keduanya dengan jujur, tanpa menjadikan salah satunya sebagai seluruh pengertian tentang diriku.",
        "I do not want to measure my entire life by its worst day. Good things grew alongside hardship. I want to remember both honestly, without allowing either to become the whole definition of who I am."
      ]
    ]
  },
  {
    "slug": "pelajaran-kehidupan",
    "label": [
      "Refleksi 08",
      "Reflection 08"
    ],
    "title": [
      "Pelajaran yang Diajarkan Kehidupan",
      "Lessons Life Taught Me"
    ],
    "paragraphs": [
      [
        "Pendidikan mengajarkanku untuk memeriksa kembali apa yang kupahami. Kehidupan mengajarkanku melakukan hal yang sama terhadap keputusan-keputusanku. Keduanya membutuhkan kesediaan melihat kesalahan dan ketekunan untuk memperbaikinya, bukan hanya keinginan mendapatkan jawaban yang benar.",
        "Education teaches me to examine what I understand. Life teaches me to do the same with my decisions. Both require a willingness to notice mistakes and the patience to correct them, rather than merely the desire for a right answer."
      ],
      [
        "Persahabatan mengingatkanku untuk hadir, bukan sekadar dikenal. Kegagalan mengingatkanku untuk berhenti sejenak sebelum mengulangi pilihan yang sama. Dan iman mengingatkanku bahwa tidak semua hal yang kuperjuangkan berada dalam kendaliku. Pelajaran itu ingin kujadikan kebiasaan, bukan sekadar kalimat indah.",
        "Friendship reminds me to be present rather than merely known. Failure reminds me to pause before repeating the same choice. Faith reminds me that not everything I strive for is within my control. I want these lessons to become habits, not simply beautiful sentences."
      ],
      [
        "Keberanian menghadapi kegagalan tidak berarti terus mengulangi keputusan yang merugikan. Rasulullah ﷺ mengajarkan untuk bersungguh-sungguh mengejar hal yang bermanfaat, memohon pertolongan Allah, dan tidak menyerah pada ketidakberdayaan (HR. Muslim no. 2664). Bagiku, ajaran ini juga mengingatkan pentingnya mengevaluasi langkah dan berani memilih jalan yang lebih bijaksana.",
        "Courage in facing failure does not mean repeating harmful decisions. The Prophet Muhammad ﷺ taught us to pursue what is beneficial, seek Allah’s help, and not give in to helplessness (Sahih Muslim, no. 2664). To me, this teaching is also a reminder to examine my choices and have the courage to take a wiser path."
      ]
    ]
  },
  {
    "slug": "jika-waktu-berputar",
    "label": [
      "Refleksi 09",
      "Reflection 09"
    ],
    "title": [
      "Jika Waktu Dapat Diulang",
      "If I Could Turn Back Time"
    ],
    "paragraphs": [
      [
        "Jika waktu dapat diulang, aku mungkin ingin lebih sering menanyakan kabar rumah, lebih sabar terhadap orang-orang dekat, dan lebih berhati-hati ketika mengambil keputusan penting. Aku tahu keinginan itu tidak bisa mengembalikan hari yang telah berlalu.",
        "If time could be turned back, I might ask about home more often, be more patient with those close to me, and take greater care with important decisions. I know these wishes cannot return the days that have passed."
      ],
      [
        "Meskipun masa lalu tidak dapat diulang, pertanyaan itu masih berguna untuk hari ini. Ia menunjukkan hal-hal yang sekarang dapat kulakukan secara berbeda. Selagi masih ada orang yang dapat kusapa, kewajiban yang dapat kuselesaikan, dan kesempatan untuk memperbaiki diri, aku tidak perlu menunggu masa lalu kembali.",
        "Although the past cannot be repeated, the question still has a purpose today. It reveals things I can do differently now. While there are still people I can greet, duties I can complete, and opportunities to improve, I need not wait for the past to return."
      ]
    ]
  },
  {
    "slug": "memaafkan-diri",
    "label": [
      "Refleksi 10",
      "Reflection 10"
    ],
    "title": [
      "Belajar Memaafkan Diri Sendiri",
      "Learning to Forgive Myself"
    ],
    "paragraphs": [
      [
        "Memaafkan diri sendiri tidak memberiku alasan untuk mengabaikan akibat suatu kesalahan. Sebaliknya, aku ingin menjadikannya titik awal untuk melakukan perbaikan tanpa terus menghabiskan kekuatan dengan menghukum diri sendiri atas sesuatu yang telah terjadi.",
        "Forgiving myself does not give me permission to ignore the effects of a mistake. Instead, I want it to be the beginning of repair, without spending all my strength punishing myself for what has already happened."
      ],
      [
        "Dengan begitu, aku dapat mengakui bahwa dahulu aku belum cukup bijaksana. Aku juga dapat belajar menjadi lebih bijaksana hari ini. Dua hal itu dapat berjalan bersama. Semoga aku mampu memperbaiki apa yang masih bisa diperbaiki, lalu memberi diriku kesempatan untuk berkembang.",
        "In that way, I can acknowledge that I was not wise enough before. I can also learn to become wiser today. Both truths can coexist. May I repair what can still be repaired, then allow myself the chance to grow."
      ],
      [
        "لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ",
        "لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ"
      ],
      [
        "Latin: Lā taqnaṭū min raḥmatillāh.",
        "Transliteration: Lā taqnaṭū min raḥmatillāh."
      ],
      [
        "Makna: Jangan kehilangan harapan terhadap rahmat Allah (penggalan QS. Az-Zumar [39]: 53).",
        "Meaning: Do not despair of Allah’s mercy (excerpt from Qur’an, Az-Zumar [39]: 53)."
      ],
      [
        "Ayat ini mengingatkanku bahwa taubat dan perbaikan selalu lebih bermakna daripada penyesalan yang membuatku berhenti bergerak. Mengampuni diri bukan menghapus pertanggungjawaban; ia memberiku keberanian untuk menunaikannya.",
        "This verse reminds me that repentance and repair are more meaningful than regret that leaves me unable to move. Forgiving myself does not remove accountability; it gives me the courage to accept it."
      ]
    ]
  },
  {
    "slug": "seni-memulai-kembali",
    "label": [
      "Refleksi 11",
      "Reflection 11"
    ],
    "title": [
      "Seni Memulai Kembali",
      "The Art of Starting Again"
    ],
    "paragraphs": [
      [
        "Memulai kembali terasa berbeda dari memulai untuk pertama kalinya. Kali ini aku tidak berangkat dengan tangan kosong. Aku membawa pengetahuan tentang kesalahan, kesempatan yang pernah terlewat, dan harga yang harus dibayar ketika sebuah keputusan diambil tanpa pertimbangan yang cukup.",
        "Starting again feels different from starting for the first time. This time I do not set out empty-handed. I carry knowledge of mistakes, opportunities I once missed, and the price of decisions made without enough consideration."
      ],
      [
        "Aku tidak ingin menjadikan pengalaman itu sebagai alasan untuk berhenti. Kesempatan baru bukanlah cara menghapus masa lalu, melainkan kesempatan untuk menggunakan pelajarannya. Apabila jalan semula ternyata tidak sehat, mengubah arah dan beristirahat sejenak dapat menjadi bagian dari keberanian untuk melanjutkan.",
        "I do not want to make those experiences a reason to stop. A new opportunity does not erase the past; it allows me to put its lessons to use. If the original path has become unhealthy, changing direction and resting for a while can be part of the courage to continue."
      ],
      [
        "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا",
        "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا"
      ],
      [
        "Latin: Fa inna ma‘al-‘usri yusrā. Inna ma‘al-‘usri yusrā.",
        "Transliteration: Fa inna ma‘al-‘usri yusrā. Inna ma‘al-‘usri yusrā."
      ],
      [
        "Makna: Sesungguhnya bersama kesulitan ada kemudahan. Sungguh, bersama kesulitan ada kemudahan (QS. Al-Insyirah [94]: 5–6).",
        "Meaning: Indeed, with hardship there is ease. Truly, with hardship there is ease (Qur’an, Ash-Sharh [94]: 5–6)."
      ],
      [
        "Aku tidak memahami ayat ini sebagai janji bahwa setiap rencana akan berhasil persis seperti yang kuinginkan. Aku memahaminya sebagai pengingat untuk tidak berputus asa ketika keadaan terasa sulit. Aku ingin memperbaiki niat, menyusun langkah yang lebih baik, lalu berjalan kembali tanpa harus menunggu hidup menjadi sempurna.",
        "I do not understand these verses as a promise that every plan will succeed exactly as I wish. I take them as a reminder not to despair when circumstances are difficult. I want to renew my intentions, plan wiser steps, and begin walking again without waiting for life to become perfect."
      ]
    ]
  },
  {
    "slug": "rumah-bagi-diri",
    "label": [
      "Refleksi 12",
      "Reflection 12"
    ],
    "title": [
      "Belajar Menjadi Rumah bagi Diri Sendiri",
      "Learning to Be My Own Home"
    ],
    "paragraphs": [
      [
        "Terkadang aku ingin menemukan sebuah tempat untuk meletakkan seluruh kegelisahan, tempat aku dapat menceritakan apa yang kupikirkan tanpa harus terlebih dahulu membuktikan bahwa perasaanku layak didengar. Tidak semua hal harus kuceritakan kepada dunia, tetapi aku juga tidak ingin mengabaikan perasaanku sendiri.",
        "Sometimes I want to find a place to set down all my worries, a place where I can say what is on my mind without first proving that my feelings deserve to be heard. I do not have to tell the whole world everything, but I do not want to neglect my own feelings either."
      ],
      [
        "Belajar menjadi rumah bagi diri sendiri berarti memberi diriku ruang untuk beristirahat, memperbaiki kesalahan, dan mengakui ketika aku membutuhkan bantuan. Kemandirian bukan alasan untuk menolak kasih sayang. Aku ingin menerima dukungan dengan syukur dan belajar menghadirkan rasa aman yang sama bagi orang lain.",
        "Learning to be my own home means giving myself room to rest, correct my mistakes, and acknowledge when I need help. Independence is not a reason to reject kindness. I want to accept support gratefully and learn to offer the same sense of safety to others."
      ],
      [
        "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
        "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ"
      ],
      [
        "Latin: Alā biżikrillāhi taṭma’innul-qulūb.",
        "Transliteration: Alā biżikrillāhi taṭma’innul-qulūb."
      ],
      [
        "Makna: Ketahuilah, dengan mengingat Allah hati memperoleh ketenteraman (penggalan QS. Ar-Ra‘d [13]: 28).",
        "Meaning: Remember that hearts find tranquility in the remembrance of Allah (excerpt from Qur’an, Ar-Ra‘d [13]: 28)."
      ],
      [
        "Ketika dunia terasa bising, aku ingin kembali kepada Allah melalui doa, salat, dan dzikir, sembari tetap melakukan hal nyata yang dapat meringankan bebanku. Aku pun ingin belajar bahwa menerima bantuan dan menjaga kesehatan bukanlah kelemahan. Semoga ketenangan yang kucari tumbuh menjadi cara hidup, bukan sekadar tempat singgah ketika aku sedang lelah.",
        "When the world feels noisy, I want to return to Allah through prayer and remembrance, while continuing to take practical steps to ease my burdens. I also want to learn that accepting help and looking after my health are not weaknesses. May the tranquility I seek become a way of living, not merely a refuge when I grow tired."
      ]
    ]
  },
  {
    "slug": "filosofi-hidup",
    "label": [
      "Prinsip 01",
      "Principle 01"
    ],
    "title": [
      "Cara Aku Memandang Kehidupan",
      "My Personal Philosophy"
    ],
    "paragraphs": [
      [
        "Aku ingin hidup dengan tiga hal sebagai penuntun: kejujuran terhadap keadaan, kesungguhan dalam usaha, dan kerendahan hati ketika hasil tidak sesuai harapan. Ketiganya membantuku membedakan apa yang dapat kukendalikan dari apa yang perlu kuserahkan kepada Allah.",
        "I want to live with three guides: honesty about my circumstances, sincerity in my effort, and humility when outcomes differ from my hopes. They help me distinguish what I can control from what I must entrust to God."
      ],
      [
        "Dengan berpegang pada ketiga hal itu, aku tidak ingin menghabiskan waktu untuk terus membandingkan hidupku dengan hidup orang lain. Aku ingin menggunakannya untuk menambah ilmu, memperbaiki hubungan, dan menyelesaikan pekerjaan yang memang menjadi tanggung jawabku. Kebahagiaan tidak perlu selalu datang setelah sebuah pencapaian.",
        "Guided by those three things, I do not want to spend my time continually comparing my life with others. I want to use it to gain knowledge, improve relationships, and finish the work entrusted to me. Happiness does not always need to wait for an achievement."
      ]
    ]
  },
  {
    "slug": "makna-keberhasilan",
    "label": [
      "Prinsip 02",
      "Principle 02"
    ],
    "title": [
      "Makna Keberhasilan Bagiku",
      "My Definition of Success"
    ],
    "paragraphs": [
      [
        "Ada ukuran keberhasilan yang mudah terlihat, seperti gelar, pekerjaan, dan penghasilan. Ada pula ukuran yang jauh lebih sunyi: mampu memenuhi janji, beristirahat tanpa rasa takut, membayar kewajiban dengan jujur, serta hadir ketika keluarga membutuhkan.",
        "Some measures of success are easy to see, such as degrees, work, and income. Others are far quieter: keeping promises, resting without fear, meeting obligations honestly, and being present when family needs us."
      ],
      [
        "Kedua ukuran keberhasilan itu sama-sama ingin kujaga. Aku ingin berusaha mencapai hal-hal yang baik tanpa kehilangan kemampuan untuk menikmati hidup yang sedang dijalani. Keberhasilan yang kuharapkan bukan sekadar menambah apa yang kumiliki, tetapi juga memperbaiki cara aku menggunakannya.",
        "I want to hold on to both measures of success. I want to strive for good things without losing the ability to enjoy the life I am living. The success I hope for is not merely to possess more, but to become better at using what I possess."
      ]
    ]
  },
  {
    "slug": "uang-dan-tanggung-jawab",
    "label": [
      "Prinsip 03",
      "Principle 03"
    ],
    "title": [
      "Uang, Kebebasan, dan Tanggung Jawab",
      "Money, Freedom, and Responsibility"
    ],
    "paragraphs": [
      [
        "Aku pernah mengira kebebasan finansial terutama berarti mampu membeli sesuatu tanpa bergantung pada orang lain. Kini aku juga memandangnya sebagai kemampuan memenuhi kebutuhan, menyimpan cadangan, dan membuat keputusan tanpa terus didorong oleh kepanikan.",
        "I once thought financial freedom mainly meant being able to buy things without depending on others. Now I also see it as the capacity to meet needs, keep reserves, and make decisions without being driven by panic."
      ],
      [
        "Pemahaman itu mengingatkanku untuk membedakan uang yang boleh kupertaruhkan dari uang yang harus kujaga untuk kehidupan sehari-hari. Tidak semua peluang harus diambil, terutama apabila konsekuensinya dapat mengganggu pendidikan, kesehatan, atau keluarga. Bagiku, kebebasan membutuhkan batas yang sehat, bukan sekadar keberanian mengambil risiko.",
        "That understanding reminds me to distinguish money I can afford to risk from money I must protect for daily life. Not every opportunity needs to be taken, especially if its consequences could disrupt education, health, or family. To me, freedom needs healthy limits, not merely the courage to take risks."
      ]
    ]
  },
  {
    "slug": "ambisi-dan-disiplin",
    "label": [
      "Prinsip 04",
      "Principle 04"
    ],
    "title": [
      "Ambisi, Disiplin, dan Pengorbanan",
      "Ambition, Discipline, and Sacrifice"
    ],
    "paragraphs": [
      [
        "Ambisi memberiku alasan untuk berangkat, tetapi disiplin menentukan apakah aku sanggup menyelesaikan perjalanan. Aku ingin belajar membagi pekerjaan besar menjadi tugas yang dapat diselesaikan, mengukur kemajuan dari usaha yang nyata, dan berhenti sebelum kelelahan membuatku kehilangan kejernihan.",
        "Ambition gives me a reason to set out, but discipline determines whether I can complete the journey. I want to break large tasks into manageable ones, measure progress through real work, and stop before exhaustion takes away my clarity."
      ],
      [
        "Disiplin juga berarti memahami bahwa tidak setiap pengorbanan layak disebut keberhasilan. Mengabaikan kesehatan, hubungan, atau kewajiban untuk mengejar sesuatu dengan tergesa-gesa bukanlah bukti bahwa aku lebih sungguh-sungguh. Aku ingin bekerja keras dengan cara yang memungkinkan diriku tetap bertahan untuk waktu yang panjang.",
        "Discipline also means understanding that not every sacrifice deserves to be called success. Neglecting health, relationships, or duties while rushing toward a goal is not proof that I am more dedicated. I want to work hard in a way that allows me to endure over the long term."
      ],
      [
        "Aku ingin menjaga perubahan kecil yang dapat dilakukan berulang kali. Rasulullah ﷺ mengajarkan bahwa amalan yang paling dicintai Allah ialah amalan yang dilakukan secara terus-menerus meskipun sedikit (HR. Bukhari no. 6464). Karena itu, aku ingin menata ibadah, belajar, dan pekerjaan dengan ketekunan yang tidak bergantung pada semangat sesaat.",
        "I want to sustain small changes that I can repeat. The Prophet Muhammad ﷺ taught that the deeds most beloved to Allah are those performed consistently, even if they are few (Sahih al-Bukhari, no. 6464). I therefore hope to approach worship, study, and work with a steadiness that does not depend on momentary enthusiasm."
      ]
    ]
  },
  {
    "slug": "janji-kepada-diri",
    "label": [
      "Prinsip 05",
      "Principle 05"
    ],
    "title": [
      "Janji kepada Diriku Sendiri",
      "Promises to Myself"
    ],
    "paragraphs": [
      [
        "Aku berjanji untuk mengusahakan pendidikan yang sedang kujalani, menjaga kebutuhan hidup sebelum mengejar hasil tambahan, dan menepati tanggung jawab yang sudah kuterima. Jika aku melakukan kesalahan, aku akan berusaha mengakuinya lebih awal dan mencari cara yang baik untuk memperbaikinya.",
        "I promise to make an honest effort in my education, protect my daily needs before chasing extra gains, and fulfil the responsibilities I have accepted. If I make a mistake, I will try to acknowledge it early and find a sound way to repair it."
      ],
      [
        "Di luar tanggung jawab itu, aku juga berjanji tidak menunda kesempatan untuk berbuat baik hingga aku merasa telah berhasil. Janji ini bukan sebuah tuntutan untuk menjadi sempurna. Ia adalah arah yang ingin kuingat ketika kesibukan atau kekecewaan membuatku lupa pada alasan mengapa aku memulai.",
        "Beyond those responsibilities, I also promise not to postpone opportunities to do good until I feel successful. This promise is not a demand for perfection. It is a direction I want to remember when busyness or disappointment makes me forget why I began."
      ]
    ]
  },
  {
    "slug": "kata-yang-kupegang",
    "label": [
      "Prinsip 06",
      "Principle 06"
    ],
    "title": [
      "Kata-Kata yang Kupegang",
      "Words I Live By"
    ],
    "paragraphs": [
      [
        "Kebaikan yang dapat dilakukan hari ini tidak seharusnya menunggu keberhasilan esok hari.",
        "The good I can do today should not wait for tomorrow’s success."
      ],
      [
        "Jangan membuktikan bahwa dirimu berani dengan mengorbankan hal yang seharusnya dijaga.",
        "Do not prove your courage by sacrificing what you ought to protect."
      ],
      [
        "Satu keputusan yang tenang lebih berharga daripada banyak keputusan yang lahir dari kepanikan.",
        "One calm decision is worth more than many decisions born of panic."
      ],
      [
        "Ilmu yang bernilai bukan hanya ilmu yang mampu dijelaskan, melainkan juga yang digunakan dengan bertanggung jawab.",
        "Knowledge is valuable not only when it can be explained, but when it is used responsibly."
      ],
      [
        "Tidak semua orang harus kembali ke dalam hidupmu agar kenangan tentang mereka tetap baik.",
        "Not everyone must return to your life for their memory to remain kind."
      ],
      [
        "Kemajuan kecil yang dijaga lebih lama akan mengalahkan perubahan besar yang tidak sanggup dipertahankan.",
        "Small progress sustained over time can outlast great change that cannot be maintained."
      ],
      [
        "Berdoa, berusaha, lalu beri dirimu ruang untuk menerima hal yang berada di luar kendalimu.",
        "Pray, make an effort, and then give yourself room to accept what lies beyond your control."
      ],
      [
        "Aku boleh merasa lelah tanpa berhenti percaya bahwa hidupku masih layak diperjuangkan.",
        "I may feel tired without ceasing to believe that my life is worth striving for."
      ],
      [
        "Aku tidak perlu membuktikan nilai diriku dengan membalas penilaian orang lain.",
        "I do not need to prove my worth by retaliating against other people’s judgments."
      ],
      [
        "Ada hari ketika menjaga diri tetap baik-baik saja merupakan pencapaian yang cukup.",
        "There are days when taking care of myself is an achievement enough."
      ],
      [
        "Selama Allah masih memberiku waktu, aku masih dapat memilih satu kebaikan untuk kulakukan.",
        "As long as Allah gives me time, I can still choose one good thing to do."
      ]
    ]
  },
  {
    "slug": "iman-dan-ambisi",
    "label": [
      "Prinsip 07",
      "Principle 07"
    ],
    "title": [
      "Di Antara Keimanan dan Ambisi",
      "Between Faith and Ambition"
    ],
    "paragraphs": [
      [
        "Aku memiliki cita-cita yang ingin kuperjuangkan melalui pendidikan, penelitian, pekerjaan, dan kemandirian finansial. Namun, semakin banyak tanggung jawab yang ingin kupikul, semakin penting bagiku untuk memeriksa kembali niat yang mendorong setiap langkah. Aku ingin mengejar keberhasilan tanpa kehilangan arah hidup dan hubunganku dengan Allah.",
        "I have aspirations I want to pursue through education, research, work, and financial independence. Yet the more responsibilities I hope to take on, the more important it becomes to examine the intentions behind each step. I want to pursue success without losing my direction in life or my relationship with Allah."
      ],
      [
        "Aku ingin lebih menjaga salat, meluangkan waktu untuk berdoa, dan membiasakan ibadah tambahan seperti tahajud dan duha sesuai kemampuanku. Ibadah bukan sekadar sarana untuk meminta hasil duniawi. Ia adalah bagian dari usahaku untuk memperbaiki diri serta menyadari bahwa tidak semua hal dapat kukendalikan sendiri.",
        "I want to be more attentive to my prayers, make time for supplication, and cultivate voluntary acts of worship such as tahajjud and duha according to my ability. Worship is not merely a means of asking for worldly outcomes. It is part of my effort to become a better person and recognize that I cannot control everything alone."
      ],
      [
        "فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ",
        "فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ"
      ],
      [
        "Latin: Fa iżā ‘azamta fa tawakkal ‘alallāh.",
        "Transliteration: Fa iżā ‘azamta fa tawakkal ‘alallāh."
      ],
      [
        "Makna: Setelah membulatkan tekad, bertawakallah kepada Allah (penggalan QS. Ali ‘Imran [3]: 159).",
        "Meaning: Once you have resolved to act, place your trust in Allah (excerpt from Qur’an, Ali ‘Imran [3]: 159)."
      ],
      [
        "Ikhtiar mengajarkanku untuk mempersiapkan diri, bekerja dengan teliti, dan menerima nasihat. Tawakal mengajarkanku bahwa setiap hasil berada di luar kepastian yang sanggup kujanjikan. Keduanya tidak saling meniadakan. Aku ingin bekerja dengan sungguh-sungguh, menerima hasil dengan lapang, dan menggunakan keberhasilan untuk sesuatu yang membawa manfaat.",
        "Effort teaches me to prepare, work carefully, and accept advice. Trust in Allah teaches me that no outcome is within the certainty I can promise. The two do not cancel each other out. I want to work diligently, receive outcomes with humility, and use success for something beneficial."
      ]
    ]
  },
  {
    "slug": "manifesto-2027",
    "label": [
      "Masa Depan 01",
      "The Road Ahead 01"
    ],
    "title": [
      "Awal Baru di Tahun 2027",
      "A New Beginning in 2027"
    ],
    "paragraphs": [
      [
        "Tahun 2027 belum membawa jaminan bahwa seluruh persoalan akan selesai. Aku ingin memasuki tahun itu dengan niat yang lebih sederhana dan jelas: menyelesaikan pendidikan sebaik mungkin, menyusun kebiasaan kerja yang sehat, merawat keuangan, serta memperkuat hubunganku dengan Allah dan keluarga.",
        "The year 2027 offers no guarantee that every problem will be solved. I want to enter it with a simpler and clearer intention: to complete my education as well as I can, establish healthy work habits, take care of my finances, and strengthen my relationship with God and family."
      ],
      [
        "Untuk menjaga niat itu, aku ingin menilai perubahan melalui hal-hal yang benar-benar kulakukan, bukan hanya daftar keinginan yang kutulis. Jika rencana berubah, aku akan menyesuaikannya dengan jujur. Tahun ini ingin kujadikan kesempatan untuk membangun dasar yang lebih kokoh, bukan perlombaan untuk mengembalikan seluruh hal yang pernah hilang.",
        "To keep those intentions alive, I want to judge change by what I actually do rather than by lists of wishes I write. If plans change, I will adjust them honestly. I want this year to be an opportunity to build firmer foundations, not a race to recover everything I once lost."
      ]
    ]
  },
  {
    "slug": "visi-lima-tahun",
    "label": [
      "Masa Depan 02",
      "The Road Ahead 02"
    ],
    "title": [
      "Visi Lima Tahun Mendatang",
      "The Five-Year Vision"
    ],
    "paragraphs": [
      [
        "Dalam lima tahun ke depan, aku ingin memperkuat dasar keilmuanku sebagai seseorang yang belajar teknik mesin. Aku ingin menghasilkan penelitian yang dapat dipertanggungjawabkan, memperluas pengalaman profesional, dan terus membuka kesempatan untuk belajar di lingkungan yang berbeda, sejauh keadaan memungkinkan.",
        "Over the next five years, I want to strengthen my foundation in mechanical engineering. I hope to produce responsible research, broaden my professional experience, and continue opening opportunities to learn in different environments wherever circumstances allow."
      ],
      [
        "Seiring pertumbuhan dalam pendidikan dan pekerjaan, aku ingin membangun sumber penghidupan yang stabil, menata kewajiban keuangan, dan memenuhi niat baik kepada keluarga. Apabila kelak membangun rumah tangga, aku berharap datang dengan kesiapan lahir dan batin. Semua ini merupakan arah, bukan klaim tentang masa depan yang sudah pasti terjadi.",
        "Alongside growth in education and work, I want to build a stable livelihood, organize financial obligations, and fulfil my good intentions toward my family. If I someday build a household, I hope to do so with emotional and practical readiness. These are directions, not claims about a future that is certain to happen."
      ]
    ]
  },
  {
    "slug": "impian-belum-terwujud",
    "label": [
      "Masa Depan 03",
      "The Road Ahead 03"
    ],
    "title": [
      "Impian yang Belum Terwujud",
      "Dreams Yet to Be Fulfilled"
    ],
    "paragraphs": [
      [
        "Aku ingin menyelesaikan pendidikan, menerbitkan penelitian yang berguna, dan menjadi seseorang yang dapat diandalkan dalam pekerjaannya. Aku ingin memiliki cukup kemampuan untuk membantu keluarga, melakukan kebaikan atas nama Ibu, dan suatu hari menunaikan niat ibadah ke Tanah Suci apabila Allah mengizinkan.",
        "I want to complete my education, publish useful research, and become someone dependable in my work. I hope to be able to help my family, do good in Mother’s memory, and one day fulfil my intention to worship in the Holy Land if God permits."
      ],
      [
        "Untuk saat ini, aku sengaja membiarkan impian-impian tersebut tertulis sebagai sesuatu yang belum selesai. Aku tidak ingin mendahului kenyataan dengan menyatakannya sebagai keberhasilan. Kelak, apabila salah satunya tercapai, aku ingin mengingat bukan hanya hari akhirnya, tetapi juga langkah kecil yang membuatnya mungkin.",
        "For now, I deliberately leave these dreams written as unfinished. I do not want to get ahead of reality by declaring them successes. If one is fulfilled someday, I want to remember not only the final day but the small steps that made it possible."
      ],
      [
        "Jika kelak Allah mempertemukanku dengan seseorang, aku ingin hubungan itu tumbuh dari ketulusan, kesetiaan, dan kesiapan memikul tanggung jawab. Aku tidak ingin menjadikan cinta sekadar pelarian dari kesepian. Untuk sekarang, aku ingin membangun kehidupan yang dapat kujalani dengan tenang dan, suatu hari nanti, kubagikan kepada seseorang dengan jujur.",
        "If Allah brings someone into my life someday, I hope that relationship grows from sincerity, loyalty, and the readiness to carry responsibility. I do not want love to be merely an escape from loneliness. For now, I want to build a life I can live in peace and, one day, share honestly with another person."
      ]
    ]
  },
  {
    "slug": "doa-harapan-2027",
    "label": [
      "Masa Depan 04",
      "The Road Ahead 04"
    ],
    "title": [
      "Doa dan Harapan untuk 2027",
      "A Prayer and Hope for 2027"
    ],
    "paragraphs": [
      [
        "Aku ingin menyambut tahun berikutnya dengan hati yang lebih tenang. Bukan dengan meyakini bahwa semua persoalan akan selesai seketika, melainkan dengan berharap bahwa setiap kesempatan akan membantuku menjadi pribadi yang lebih bijaksana dan bertanggung jawab.",
        "I want to welcome the coming year with a calmer heart. Not by believing that every problem will immediately disappear, but by hoping that each opportunity will help me become wiser and more responsible."
      ],
      [
        "Ya Allah, bimbinglah langkahku. Karuniakanlah aku kesehatan, ketenteraman hati, ilmu yang bermanfaat, rezeki yang halal dan berkah, serta kekuatan untuk menghadapi ujian. Jagalah aku dari keserakahan, kesombongan, dan keputusan yang merugikan diriku maupun orang lain.",
        "O Allah, guide my steps. Grant me health, peace of heart, beneficial knowledge, lawful and blessed sustenance, and the strength to face trials. Protect me from greed, arrogance, and decisions that harm myself or other people."
      ],
      [
        "Ampunilah Ibu, rahmatilah beliau, dan tempatkanlah beliau di tempat terbaik di sisi-Mu. Izinkan aku meneruskan kebaikan yang pernah beliau ajarkan, menjaga keluargaku, serta menunaikan niat baik yang selama ini kusimpan, apabila Engkau mengizinkan.",
        "Forgive my mother, have mercy on her, and grant her the finest place with You. Allow me to continue the goodness she once taught me, care for my family, and fulfill the good intentions I have carried, if You permit."
      ],
      [
        "Jika rencana yang kususun tidak sesuai dengan kehendak-Mu, tuntunlah aku untuk menerima dan mencari jalan yang lebih baik. Berikanlah aku kemampuan membedakan keberanian dari ketergesaan, serta rasa syukur ketika menerima apa pun yang Engkau karuniakan.",
        "If my plans do not accord with Your will, guide me to acceptance and toward a better path. Give me the wisdom to distinguish courage from haste, and gratitude for whatever You grant me."
      ],
      [
        "Aamiin ya Rabbal ‘alamin. Semoga tahun 2027 menjadi awal dari usaha yang lebih jujur, kebiasaan yang lebih baik, dan kedekatan yang lebih kuat dengan Allah.",
        "Ameen, Lord of all worlds. May 2027 become the beginning of more honest effort, better habits, and a closer relationship with Allah."
      ]
    ]
  },
  {
    "slug": "surat-diri-masa-lalu",
    "label": [
      "Surat 01",
      "Letter 01"
    ],
    "title": [
      "Surat untuk Diriku di Masa Lalu",
      "A Letter to My Younger Self"
    ],
    "paragraphs": [
      [
        "Kepada diriku yang lebih muda, jangan malu karena saat itu kamu belum mengetahui cara terbaik menjalani kehidupan. Kamu masih belajar. Nikmati waktu bersama orang-orang yang menyayangimu, tanyakan hal-hal yang ingin kamu ketahui, dan jangan merasa harus membuktikan segalanya sebelum waktunya.",
        "To my younger self, do not be ashamed that you did not yet know the best way to live. You were still learning. Enjoy your time with those who love you, ask the questions you want answered, and do not feel pressured to prove everything before your time."
      ],
      [
        "Suatu hari, beberapa rencanamu mungkin berubah. Itu bukan berarti semua upayamu sia-sia. Tetaplah rendah hati, jangan takut meminta pertolongan, dan usahakan menjadi seseorang yang dipercaya. Aku menulis surat ini bukan untuk menghentikan perjalananmu, melainkan untuk mengingatkan diriku bahwa aku masih dapat belajar darimu.",
        "Someday, some of your plans may change. That does not mean all your effort was wasted. Stay humble, do not fear asking for help, and strive to become someone others can trust. I write this letter not to stop your journey, but to remind myself that I can still learn from you."
      ]
    ]
  },
  {
    "slug": "surat-diri-masa-depan",
    "label": [
      "Surat 02",
      "Letter 02"
    ],
    "title": [
      "Surat untuk Diriku di Masa Depan",
      "A Letter to My Future Self"
    ],
    "paragraphs": [
      [
        "Kepada diriku di masa depan, apabila kamu kembali membaca halaman ini, semoga kamu tidak lupa pada orang-orang yang menemanimu ketika belum memiliki banyak hal. Semoga ilmu dan rezeki yang kamu peroleh tidak membuatmu kehilangan kerendahan hati.",
        "To my future self, if you return to these pages, may you not forget the people who stood beside you when you had little. May the knowledge and livelihood you acquire never cost you your humility."
      ],
      [
        "Apabila hidupmu belum seperti yang kamu bayangkan, jangan menganggap surat ini sebagai tuntutan. Jadikan ia sebuah pengingat bahwa kamu masih dapat mengusahakan kebaikan hari ini. Dan apabila kamu telah mencapai sesuatu yang dahulu hanya bisa kamu doakan, semoga kamu menggunakan kesempatan itu dengan penuh syukur dan tanggung jawab.",
        "If your life is not yet what you imagined, do not treat this letter as a demand. Let it remind you that you can still strive for good today. And if you have attained something you once could only pray for, may you use that opportunity with gratitude and responsibility."
      ]
    ]
  },
  {
    "slug": "pesan-untuk-pejuang",
    "label": [
      "Surat 03",
      "Letter 03"
    ],
    "title": [
      "Untuk Mereka yang Masih Berjuang",
      "A Message to Those Who Are Still Fighting"
    ],
    "paragraphs": [
      [
        "Aku tidak mengetahui seluruh beban yang sedang kamu bawa, dan aku tidak ingin menyederhanakannya dengan mengatakan bahwa semuanya akan mudah. Namun, kamu tidak harus menyelesaikan seluruh persoalan pada hari yang sama. Ada waktu untuk berusaha, beristirahat, dan meminta orang lain menemanimu.",
        "I do not know the full weight you are carrying, and I do not want to make it sound simple by saying everything will be easy. But you do not have to solve every problem on the same day. There is a time to try, a time to rest, and a time to ask someone to sit beside you."
      ],
      [
        "Semoga kamu tidak kehilangan penghargaan terhadap dirimu hanya karena sebuah rencana gagal. Jika hari ini yang bisa kamu lakukan hanyalah memastikan dirimu baik-baik saja dan menyelesaikan satu hal kecil, itu pun layak dihargai. Besok, jika masih ada kesempatan, kamu dapat melanjutkan kembali.",
        "May you not lose respect for yourself simply because a plan has failed. If today all you can do is take care of yourself and complete one small thing, that is worth appreciating too. Tomorrow, if another opportunity comes, you can continue."
      ]
    ]
  },
  {
    "slug": "bab-belum-tertulis",
    "label": [
      "Renungan Akhir",
      "Final Reflection"
    ],
    "title": [
      "Bab-Bab yang Belum Tertulis",
      "The Unwritten Chapters"
    ],
    "paragraphs": [
      [
        "Buku ini dapat diselesaikan sebagai sebuah naskah, tetapi kehidupan tidak berhenti pada tanggal penulisannya. Masih ada hari yang tidak kuketahui, orang-orang yang belum kutemui, dan tanggung jawab yang belum sampai kepadaku. Aku tidak ingin mengisi halaman-halaman itu sebelum waktunya dengan kepastian yang tidak kumiliki.",
        "This book can be finished as a manuscript, but life does not stop on the date it was written. There are days I do not yet know, people I have not met, and responsibilities that have not yet reached me. I do not want to fill those pages ahead of time with certainty I do not possess."
      ],
      [
        "Justru karena masa depan belum tertulis, aku ingin meninggalkan ruang untuk perubahan. Suatu hari nanti, jika aku menambahkan cerita baru, semoga ia lahir dari kehidupan yang benar-benar kujalani. Halaman terakhir ini bukan sebuah janji bahwa semuanya akan indah; ia adalah pengingat bahwa aku masih mempunyai kesempatan untuk memilih langkah berikutnya.",
        "Precisely because the future is unwritten, I want to leave room for change. Someday, if I add another story, may it emerge from a life I have genuinely lived. This final page is not a promise that everything will be beautiful; it is a reminder that I still have the opportunity to choose my next step."
      ]
    ]
  }
];
export const CERITAKU_SUPPLEMENT = [...opening, ...reflections];
const toChapter = (entry: BilingualSection, sectionType: BookChapter['sectionType']): BookChapter => ({slug:entry.slug,order:-1,label:entry.label[0],title:entry.title[0],sectionType,dropCap:sectionType==='chapter',paragraphs:entry.paragraphs.map(([text])=>({kind:'text',text,...(/^\d{4}$/.test(text)?{bold:true}:{}),...(/^Latin:/.test(text)?{italic:true}:{})}))});
export const CERITAKU_OPENING_SUPPLEMENT = opening.map(entry=>toChapter(entry,'front'));
export const CERITAKU_REFLECTION_SUPPLEMENT = reflections.map(entry=>toChapter(entry,'chapter'));
export const CERITAKU_SUPPLEMENT_ENGLISH_LABELS: Record<string,[string,string]> = Object.fromEntries(CERITAKU_SUPPLEMENT.map(entry=>[entry.slug,[entry.label[1],entry.title[1]]]));
export const CERITAKU_SUPPLEMENT_ENGLISH_PARAGRAPHS: Record<string,string[]> = Object.fromEntries(CERITAKU_SUPPLEMENT.map(entry=>[entry.slug,entry.paragraphs.map(pair=>pair[1])]));
export const CERITAKU_ORIGINAL_ADDITIONS: Record<string,{after:number;id:string;en:string}> = {
  "bab-3": {
    "after": 4,
    "id": "Barangkali bagian paling sulit dari kerinduan bukanlah menerima bahwa seseorang telah tiada, melainkan belajar menghadapi hal-hal sederhana yang dahulunya terasa begitu wajar. Sebuah cerita kecil yang ingin kusampaikan dapat tiba-tiba mengingatkanku bahwa ada peran dalam hidup yang tidak dapat digantikan oleh siapa pun. Aku ingin menerima kerinduan itu sebagai bagian dari cinta, bukan sesuatu yang harus kuhapus agar dapat melanjutkan kehidupan.",
    "en": "Perhaps the hardest part of longing is not accepting that someone is gone, but learning to face the ordinary things that once felt so natural. A small story I wish I could share can suddenly remind me that there are places in life no one else can fill. I want to accept that longing as a part of love, rather than something I must erase in order to continue living."
  },
  "bab-7": {
    "after": 5,
    "id": "Di titik itu, aku mulai melihat perbedaan antara keberanian mengambil keputusan dan kemampuan menjaga akibat dari keputusan tersebut. Biaya pendidikan serta kebutuhan sehari-hari tetap menunggu, apa pun yang terjadi pada usahaku. Aku tidak ingin lagi memperlakukan kebutuhan yang nyata sebagai sesuatu yang dapat dikorbankan demi mengejar kemungkinan yang belum pasti.",
    "en": "At that point I began to see the difference between the courage to make a decision and the ability to live with its consequences. Educational expenses and everyday needs were still waiting, whatever happened to my efforts. I no longer want to treat real necessities as something that can be sacrificed in pursuit of uncertain possibilities."
  },
  "bab-8": {
    "after": 8,
    "id": "Menjalani tanggung jawab sebagai ketua membuatku lebih sering melihat sebuah kegiatan dari sudut pandang orang lain. Program yang telah disusun di atas kertas tidak otomatis menjadi kegiatan yang berarti hanya karena dapat terlaksana. Yang juga penting adalah bagaimana kebutuhan warga didengarkan, bagaimana anggota kelompok mengambil bagian, dan apakah pekerjaan bersama itu meninggalkan manfaat bagi mereka.",
    "en": "Serving as the group leader made me more aware of how an activity might look from someone else’s perspective. A plan written on paper does not automatically become meaningful merely because it is completed. What also matters is how residents’ needs are heard, how group members take part, and whether the work leaves something useful behind."
  },
  "bab-10": {
    "after": 3,
    "id": "Dalam lingkungan industri, aku semakin memahami bahwa sebuah angka atau gambar teknik memiliki makna yang lebih luas daripada yang terlihat di atas kertas. Di balik proses pemeliharaan terdapat pencatatan, penilaian kondisi, dan tanggung jawab terhadap keandalan peralatan. Pengalaman ini mengingatkanku bahwa seorang mahasiswa teknik tidak hanya perlu mengetahui cara menghitung sesuatu, tetapi juga memahami batas informasi yang tersedia sebelum menarik kesimpulan.",
    "en": "In an industrial setting, I came to understand that a number or engineering drawing has a broader meaning than what appears on paper. Behind maintenance work are records, assessments of condition, and responsibility for equipment reliability. The experience reminds me that an engineering student must not only know how to calculate something, but also understand the limits of the information available before drawing a conclusion."
  }
};
export const CERITAKU_SUPPLEMENT_KEY_PASSAGES: Record<string,[string,string]> = {
  "seni-memulai-kembali": ["Kesempatan baru bukanlah cara menghapus masa lalu, melainkan kesempatan untuk menggunakan pelajarannya.", "A new opportunity does not erase the past; it allows me to put its lessons to use."],
  "rumah-bagi-diri": ["Kemandirian bukan alasan untuk menolak kasih sayang.", "Independence is not a reason to reject kindness."],
  "iman-dan-ambisi": ["Aku ingin mengejar keberhasilan tanpa kehilangan arah hidup dan hubunganku dengan Allah.", "I want to pursue success without losing my direction in life or my relationship with Allah."],
  "doa-harapan-2027": ["Semoga tahun 2027 menjadi awal dari usaha yang lebih jujur, kebiasaan yang lebih baik, dan kedekatan yang lebih kuat dengan Allah.", "May 2027 become the beginning of more honest effort, better habits, and a closer relationship with Allah."],
  "pesan-untuk-pembaca": [
    "juga bagi cerita yang mungkin sedang kamu jalani",
    "also for the one you may be living"
  ],
  "refleksi-tahunan": [
    "membawa pelajaran dari setiap perjalanan menuju tahun berikutnya",
    "carrying the lessons of each journey into the year ahead"
  ],
  "kepada-ibu": [
    "menitipkan rindu dalam doa",
    "entrust my longing to prayer"
  ],
  "yang-tak-terucap": [
    "tidak semua percakapan memperoleh kesempatan kedua",
    "not every conversation receives a second chance"
  ],
  "perjuangan-yang-tak-terlihat": [
    "kesalahan yang pernah kubuat tidak menentukan seluruh nilai diriku",
    "my mistakes do not determine my whole worth"
  ],
  "tak-semua-harus-dijelaskan": [
    "aku ingin hidup dengan lebih baik",
    "I want to live better"
  ],
  "impian-dan-kenyataan": [
    "Mengubah jalan bukan selalu berarti mengkhianati impian.",
    "Changing course does not always mean betraying a dream."
  ],
  "harga-menjadi-dewasa": [
    "Ada keberanian yang justru terlihat ketika seseorang mengakui bahwa ia masih perlu belajar.",
    "There is a kind of courage in admitting that one still has much to learn."
  ],
  "berdamai-dengan-masa-lalu": [
    "Aku tidak ingin mengukur seluruh hidupku dari hari terburuk yang pernah kulewati.",
    "I do not want to measure my entire life by its worst day."
  ],
  "pelajaran-kehidupan": [
    "Pelajaran itu ingin kujadikan kebiasaan, bukan sekadar kalimat indah.",
    "I want these lessons to become habits, not simply beautiful sentences."
  ],
  "jika-waktu-berputar": [
    "aku tidak perlu menunggu masa lalu kembali",
    "I need not wait for the past to return"
  ],
  "memaafkan-diri": [
    "Aku juga dapat belajar menjadi lebih bijaksana hari ini.",
    "I can also learn to become wiser today."
  ],
  "filosofi-hidup": [
    "Kebahagiaan tidak perlu selalu datang setelah sebuah pencapaian.",
    "Happiness does not always need to wait for an achievement."
  ],
  "makna-keberhasilan": [
    "memperbaiki cara aku menggunakannya",
    "become better at using what I possess"
  ],
  "uang-dan-tanggung-jawab": [
    "kebebasan membutuhkan batas yang sehat",
    "freedom needs healthy limits"
  ],
  "ambisi-dan-disiplin": [
    "Aku ingin bekerja keras dengan cara yang memungkinkan diriku tetap bertahan untuk waktu yang panjang.",
    "I want to work hard in a way that allows me to endure over the long term."
  ],
  "janji-kepada-diri": [
    "Janji ini bukan sebuah tuntutan untuk menjadi sempurna.",
    "This promise is not a demand for perfection."
  ],
  "kata-yang-kupegang": [
    "Aku boleh merasa lelah tanpa berhenti percaya bahwa hidupku masih layak diperjuangkan.",
    "I may feel tired without ceasing to believe that my life is worth striving for."
  ],
  "manifesto-2027": [
    "membangun dasar yang lebih kokoh",
    "build firmer foundations"
  ],
  "visi-lima-tahun": [
    "Semua ini merupakan arah, bukan klaim tentang masa depan yang sudah pasti terjadi.",
    "These are directions, not claims about a future that is certain to happen."
  ],
  "impian-belum-terwujud": [
    "langkah kecil yang membuatnya mungkin",
    "the small steps that made it possible"
  ],
  "surat-diri-masa-lalu": [
    "jangan merasa harus membuktikan segalanya sebelum waktunya",
    "do not feel pressured to prove everything before your time"
  ],
  "surat-diri-masa-depan": [
    "semoga kamu menggunakan kesempatan itu dengan penuh syukur dan tanggung jawab",
    "may you use that opportunity with gratitude and responsibility"
  ],
  "pesan-untuk-pejuang": [
    "kamu tidak harus menyelesaikan seluruh persoalan pada hari yang sama",
    "you do not have to solve every problem on the same day"
  ],
  "bab-belum-tertulis": [
    "aku masih mempunyai kesempatan untuk memilih langkah berikutnya",
    "I still have the opportunity to choose my next step"
  ]
};
