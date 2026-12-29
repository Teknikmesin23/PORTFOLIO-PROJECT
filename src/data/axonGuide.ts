export const AXON_SECTIONS = ['about','education','books','certificates','gallery','journal','location','contact','comments','playlist','footer'] as const
export type AxonSection = typeof AXON_SECTIONS[number]
type Lang = 'id'|'en'|'zh-CN'|'ja'|'ko'|'ru'
const content: Record<Lang, readonly string[]> = {
 id: [
  'Halo, selamat datang di portofolio {name}! Aku Axon, pemandu virtualmu. Di bagian biografi, kamu bisa mengenal perjalanan, minat, dan keterampilan Daffa di bidang teknik mesin. Yuk, jelajahi bagian berikutnya bersamaku.',
  'Sekarang kita berada di bagian pendidikan. Kenali perjalanan akademik Daffa Zain, pengalaman belajar, dan pencapaian yang membentuk minatnya di bidang teknik mesin.',
  'Ini adalah bagian publikasi dan pengalaman. Kamu bisa membaca berbagai proyek teknik, penelitian, dan catatan eksperimen, termasuk kajian manufaktur dan inspeksi tangki. Silakan pilih karya yang menarik perhatianmu.',
  'Di sini kamu dapat menjelajahi sertifikat, pelatihan, dan pencapaian profesional. Klik salah satu sertifikat untuk mengetahui detailnya.',
  'Selamat datang di galeri! Foto-foto ini merekam momen dan pengalaman Daffa. Kamu bisa melihat setiap foto lebih dekat dengan membukanya.',
  'Ini adalah arsip bacaan dan catatan. Jangan lewatkan buku utama, Kisahku Belum Usai, dengan subjudul Setelah Segalanya Berlalu. Bacalah perjalanan dan refleksinya, lalu bagikan kesanmu. Di sini juga ada catatan dan bacaan pilihan lainnya.',
  'Kita sampai di bagian lokasi. Kamu dapat mengenal lokasi yang ditampilkan di peta dan melihat informasi terkait portfolio ini.',
  'Ingin berdiskusi atau berkolaborasi? Isi formulir Contact, pilih topik, lalu tinjau pesanmu sebelum membukanya di Gmail atau WhatsApp. Daffa senang menerima gagasan baru.',
  'Sebelum melanjutkan, bagaimana kesanmu terhadap website ini? Yuk, tinggalkan komentar, saran, atau penilaian yang membangun. Masukanmu sangat berarti bagi pengembangan website ini.',
  'Sekarang kita sampai di ruang musik Spotify. Jelajahi pilihan lagu yang ditampilkan dan dengarkan musik yang kamu sukai.',
  'Terima kasih sudah menjelajahi portofolio ini bersama Axon! Semoga kamu menemukan sesuatu yang bermanfaat. Jika ada hal yang menarik, Daffa akan senang membaca kesan dan saranmu. Kamu juga bisa menghubunginya untuk berdiskusi atau berkolaborasi. Terima kasih atas waktumu. Sampai jumpa lagi!'
 ],
 en: [
  'Hello, welcome to the portfolio of {name}! I am Axon, your virtual guide. Start here with Daffa’s biography, interests and mechanical engineering skills. Let us explore together.',
  'This is the education section. Discover Daffa Zain’s academic journey, learning experiences and milestones in mechanical engineering.',
  'Here are publications and experience: engineering projects, research and experimental records, including manufacturing and tank inspection studies. Open any work that catches your interest.',
  'Explore certificates, training and professional achievements. Select a certificate to see its details.',
  'Welcome to the gallery! These photographs capture moments and experiences. Open individual photos for a closer look.',
  'This is the reading and notes archive. I recommend the featured book, Kisahku Belum Usai, or My Story Is Not Over, subtitled After Everything Has Passed. Read its personal journey and reflections, then share your impressions. More reading and notes are here too.',
  'This section introduces the location. Explore the map and the portfolio’s related information.',
  'Interested in collaborating? Complete the Contact form, select a topic, and review your message before opening Gmail or WhatsApp.',
  'What do you think of the website so far? Please share a comment, rating or thoughtful suggestion. Your feedback helps improve the portfolio.',
  'Welcome to the Spotify music space. Explore the displayed selections and listen to the music you enjoy.',
  'Thank you for exploring this portfolio with Axon! I hope you found something meaningful. If you found something interesting, Daffa would love to hear your feedback. Feel free to reach out for discussion or collaboration, and enjoy the featured book. Thank you for your time. See you again!'
 ],
 'zh-CN': [
  '你好，欢迎访问{name}的个人作品集！我是虚拟向导 Axon。这里是个人简介，你可以了解 Daffa 的经历、兴趣与机械工程技能。',
  '这里是教育经历。了解 Daffa Zain 的学习过程和学术成长。',
  '这里展示工程项目、研究、出版物与实践经验，包括制造和储罐检测。',
  '浏览培训证书与专业成果，点击证书可查看详细信息。',
  '欢迎来到相册！这些照片记录了 Daffa 的经历，点击即可放大浏览。',
  '这是阅读与笔记档案。推荐阅读主打作品《Kisahku Belum Usai》，了解作者的个人旅程和反思，也欢迎分享感想。',
  '这里是位置地图及相关信息。',
  '如果希望交流或合作，请填写联系表单，选择主题并预览消息，再通过 Gmail 或 WhatsApp 发送。',
  '你觉得这个网站怎么样？欢迎留下评论、评价或建设性的建议，帮助网站不断改进。',
  '这里是 Spotify 音乐专区。探索展示的音乐，选择你喜欢的歌曲。',
  '感谢和 Axon 一起浏览作品集！欢迎阅读主打作品、分享感想并提出建议。如果想交流或合作，也欢迎联系 Daffa。感谢你的时间，再见！'
 ],
 ja: [
  'こんにちは、{name} のポートフォリオへようこそ！案内役の Axon です。まずはプロフィールで機械工学への関心やスキルを紹介します。',
  '教育のセクションです。Daffa Zain の学びと学術的な歩みをご覧ください。',
  '研究、出版物、実務経験のセクションです。製造やタンク検査などのプロジェクトを紹介しています。',
  '資格や研修の修了証を確認できます。各項目を選ぶと詳細が表示されます。',
  'ギャラリーへようこそ。写真を選んで、一つひとつの思い出をご覧ください。',
  '読書とノートのアーカイブです。特に「Kisahku Belum Usai」をおすすめします。人生の歩みと考察を読み、感想をお寄せください。',
  'こちらは位置情報と地図のセクションです。',
  '交流や共同研究をご希望ですか？連絡フォームで件名を選択し、内容を確認してから Gmail または WhatsApp を開けます。',
  'このウェブサイトはいかがですか？コメントや改善のためのご意見をぜひお寄せください。',
  'Spotify の音楽コーナーです。お気に入りの曲を探してみましょう。',
  'Axon と一緒にご覧いただき、ありがとうございました！本や記事の感想、改善へのご意見もぜひお聞かせください。交流や共同研究についてもお気軽にご連絡ください。ありがとうございました！'
 ],
 ko: [
  '안녕하세요! {name}의 포트폴리오에 오신 것을 환영합니다. 저는 가상 안내자 액손입니다. 먼저 Daffa의 소개와 기계공학 역량을 살펴보세요.',
  '교육 과정입니다. Daffa Zain의 학업과 성장 과정을 소개합니다.',
  '연구, 출판 및 실무 경험입니다. 제조와 탱크 검사 등 공학 프로젝트를 확인하세요.',
  '자격증과 연수, 성과를 살펴보고 각 항목의 상세 내용을 확인할 수 있습니다.',
  '갤러리에 오신 것을 환영합니다. 사진을 선택해 소중한 경험들을 살펴보세요.',
  '읽기 및 노트 아카이브입니다. 대표 도서 Kisahku Belum Usai를 읽고 삶의 여정과 생각을 만나 보세요. 소감도 남겨 주세요.',
  '위치와 지도 정보를 제공하는 부분입니다.',
  '협업에 관심이 있으신가요? 연락 양식에 주제와 메시지를 입력하고 미리본 뒤 Gmail 또는 WhatsApp을 열어 보세요.',
  '이 웹사이트에 대한 의견은 어떠신가요? 댓글과 평가, 개선 제안을 남겨 주세요.',
  'Spotify 음악 공간입니다. 소개된 음악을 탐색해 보세요.',
  '액손과 함께 포트폴리오를 둘러봐 주셔서 감사합니다! 책을 읽고 소감과 개선 의견을 나눠 주세요. 토론이나 협업에도 언제든지 연락해 주세요. 함께해 주셔서 감사합니다. 다음에 또 만나요!'
 ],
 ru: [
  'Здравствуйте! Добро пожаловать в портфолио {name}. Я Axon, ваш виртуальный гид. Начнём с биографии, интересов и инженерных навыков Даффы.',
  'Раздел образования знакомит с академическим путём Daffa Zain и его опытом обучения.',
  'Здесь представлены инженерные проекты, исследования, публикации и опыт, включая исследования производства и инспекции резервуаров.',
  'Посмотрите сертификаты, обучение и профессиональные достижения. Нажмите на сертификат для подробностей.',
  'Добро пожаловать в галерею! Каждая фотография отражает важные моменты и опыт.',
  'Это архив чтения и заметок. Рекомендую главную книгу Kisahku Belum Usai. Прочитайте историю и размышления автора и поделитесь впечатлениями.',
  'Здесь находится карта и информация о местоположении.',
  'Хотите сотрудничать? Заполните контактную форму, выберите тему, проверьте сообщение и откройте Gmail или WhatsApp.',
  'Как вам этот сайт? Пожалуйста, оставьте комментарий, оценку или конструктивное предложение.',
  'Это музыкальный раздел Spotify. Выберите интересующую вас музыку.',
  'Спасибо, что изучали портфолио вместе с Axon! Буду рад, если вы прочитаете книгу, поделитесь впечатлениями и предложениями. Не стесняйтесь связываться с Даффой для обсуждения и сотрудничества. Спасибо за ваше время. До встречи!'
 ]
}
export const axonLabels: Record<Lang,{label:string;voice:string;replay:string;minimize:string;show:string;enable:string;mute:string;read:string;comment:string;contact:string}> = {
 id:{label:'Pemandu portofolio',voice:'id-ID',replay:'Ulangi',minimize:'Ringkas',show:'Buka panduan',enable:'Aktifkan suara',mute:'Bisukan',read:'Baca buku',comment:'Tulis komentar',contact:'Buka formulir'},
 en:{label:'Portfolio guide',voice:'en-US',replay:'Replay',minimize:'Minimize',show:'Open guide',enable:'Enable voice',mute:'Mute',read:'Read the book',comment:'Leave feedback',contact:'Open contact'},
 'zh-CN':{label:'作品集向导',voice:'zh-CN',replay:'重新播放',minimize:'收起',show:'打开向导',enable:'开启声音',mute:'静音',read:'阅读书籍',comment:'发表评论',contact:'联系'},
 ja:{label:'ポートフォリオ案内',voice:'ja-JP',replay:'再生',minimize:'折りたたむ',show:'案内を開く',enable:'音声を有効にする',mute:'ミュート',read:'本を読む',comment:'コメント',contact:'お問い合わせ'},
 ko:{label:'포트폴리오 안내',voice:'ko-KR',replay:'다시 듣기',minimize:'접기',show:'안내 열기',enable:'음성 켜기',mute:'음소거',read:'책 읽기',comment:'댓글 남기기',contact:'문의하기'},
 ru:{label:'Гид по портфолио',voice:'ru-RU',replay:'Повторить',minimize:'Свернуть',show:'Открыть гид',enable:'Включить голос',mute:'Без звука',read:'Читать книгу',comment:'Оставить отзыв',contact:'Связаться'}
}
export function axonLanguage(language:string):Lang { return language in content ? language as Lang : 'en' }
export function axonNarration(language:string,section:AxonSection,name:string):string {
  return content[axonLanguage(language)][AXON_SECTIONS.indexOf(section)].replace('{name}',name)
}
export function sectionAtViewport(points: readonly {id:AxonSection;top:number}[], viewportHeight:number): AxonSection|null {
 const threshold = viewportHeight * .38
 return points.filter(p=>p.top<=threshold).sort((a,b)=>b.top-a.top)[0]?.id??null
}

// Friendly third-person biography, separate from the hero welcome.
export const axonBiography:Record<Lang,string> = {
  "id": "Mari kita kenali Daffa lebih dekat. Ananda Nur Daffa Zain adalah mahasiswa Teknik Mesin di Universitas Muhammadiyah Yogyakarta. Minatnya meliputi manufaktur, perpipaan, dan energi. Selama kuliah, Daffa menjalani kerja praktik di PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, serta mengikuti pertukaran mahasiswa selama satu semester di Universitas Chang Gung, Taiwan. Sebagai asisten dosen praktikum, ia membimbing mahasiswa melakukan pengukuran dan menghubungkan hasil percobaan dengan teori. Ia juga berkontribusi pada penelitian pemesinan CNC yang diterbitkan dalam jurnal ilmiah, serta mengembangkan situs web untuk mendukung pembelajaran.",
  "en": "Let's get to know Daffa a little better. Ananda Nur Daffa Zain is a mechanical engineering undergraduate at Muhammadiyah University of Yogyakarta, with interests in manufacturing, piping, and energy. During his studies, he completed an industrial internship at PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, and a semester-long exchange at Chang Gung University in Taiwan. As a laboratory teaching assistant, he guided students through measurements and helped them connect their experimental results with engineering theory. He has also contributed to published manufacturing research on CNC machining and developed websites to support learning.",
  "zh-CN": "接下来，让我们更深入地认识达法。Ananda Nur Daffa Zain 目前在日惹穆罕默迪亚大学攻读机械工程本科，对制造工程、工业管道和能源领域充满兴趣。在学期间，他曾在 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan 进行工业实习，还在台湾长庚大学参加了一学期的交换学习。作为实验室助教，他指导学生进行工程测量，帮助他们将实验结果与工程理论相结合。他也参与了数控加工方面的制造研究，成果已在学术期刊发表，并开发了辅助学习的网站。",
  "ja": "それでは、ダッファさんについてもう少し詳しくご紹介します。Ananda Nur Daffa Zain はムハマディヤ・ジョグジャカルタ大学の機械工学科に在籍し、製造、配管、エネルギーに関心を持っています。在学中には PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan で実務インターンシップを経験し、台湾の長庚大学で一学期間の交換留学を修了しました。実験室のティーチングアシスタントとして、学生の計測を指導し、実験結果と工学理論を結びつける支援を行いました。また、CNC加工の研究論文の発表に貢献し、学習を支援するウェブサイトも開発しています。",
  "ko": "이제 다파를 조금 더 자세히 소개해 드릴게요. Ananda Nur Daffa Zain은 족자카르타 무함마디야 대학교에서 기계공학을 전공하며 제조, 배관, 에너지 분야에 관심을 두고 있습니다. 재학 중 PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan에서 산업 현장 인턴십을 수행했고, 대만 창궁대학교에서 한 학기 동안 교환학생 과정을 수료했습니다. 실험실 조교로 활동하며 학생들의 계측 실습을 지도하고 실험 결과와 공학 이론을 연결하도록 도왔습니다. 또한 CNC 가공 관련 연구 논문 발표에 기여했으며, 학습을 지원하는 웹사이트도 개발하고 있습니다.",
  "ru": "Давайте познакомимся с Даффой поближе. Ananda Nur Daffa Zain изучает машиностроение в Университете Мухаммадия Джокьякарта. Его интересуют производство, трубопроводные системы и энергетика. Во время учёбы он прошёл производственную стажировку в PT Kilang Pertamina Internasional, Refinery Unit V Balikpapan, а также семестровую программу обмена в Университете Чан Гунг на Тайване. Работая ассистентом в лаборатории, он помогал студентам проводить измерения и связывать экспериментальные результаты с инженерной теорией. Кроме того, он участвовал в опубликованных исследованиях по обработке на станках с ЧПУ и разрабатывает сайты для поддержки обучения."
}
