import type {SupportedLanguage} from '@/src/utils/portfolio'
const official:Record<string,string>={'edu-sdn':'SDN 04 Binangun','edu-smp':'SMP Negeri 1 Kawunganten','edu-sma':'SMA Negeri 1 Bantarsari','edu-umy':'Universitas Muhammadiyah Yogyakarta','edu-cgu':'Chang Gung University'}
const translated:Record<SupportedLanguage,Record<string,string>>={
 id:{...official,'edu-cgu':'Universitas Chang Gung'},
 en:{'edu-sdn':'Binangun State Primary School No. 4','edu-smp':'Kawunganten State Junior High School No. 1','edu-sma':'Bantarsari State Senior High School No. 1','edu-umy':'Muhammadiyah University of Yogyakarta','edu-cgu':'Chang Gung University'},
 'zh-CN':{'edu-sdn':'比南贡第四公立小学','edu-smp':'卡武甘滕第一公立初中','edu-sma':'班塔尔萨里第一公立高中','edu-umy':'日惹穆罕默迪亚大学','edu-cgu':'长庚大学'},
 ja:{'edu-sdn':'ビナングン第4公立小学校','edu-smp':'カウガンテン第1公立中学校','edu-sma':'バンタルサリ第1公立高等学校','edu-umy':'ムハマディヤ・ジョグジャカルタ大学','edu-cgu':'長庚大学'},
 ko:{'edu-sdn':'비낭운 제4공립 초등학교','edu-smp':'카우앙안텐 제1공립 중학교','edu-sma':'반타르사리 제1공립 고등학교','edu-umy':'족자카르타 무함마디야 대학교','edu-cgu':'창궁대학교'},
 ru:{'edu-sdn':'Государственная начальная школа № 4 Бинангун','edu-smp':'Государственная средняя школа № 1 Кавунгантен (младшая ступень)','edu-sma':'Государственная средняя школа № 1 Бантарсари (старшая ступень)','edu-umy':'Университет Мухаммадия Джокьякарта','edu-cgu':'Университет Чан Гунг'}
}
export function educationName(id:string,language:SupportedLanguage,name:string){
 const localized=translated[language]?.[id]
 if(!localized)return name
 const variants=[official[id],...Object.values(translated).map(x=>x[id])].filter(Boolean)
 return variants.some(v=>name===v||name.startsWith(v+',')||name.startsWith(v+' (')||name.startsWith(v+'（'))?localized:name
}
export function officialEducationName(id:string){return official[id]??null}
