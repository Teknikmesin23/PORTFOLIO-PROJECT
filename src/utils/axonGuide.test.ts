import {test} from 'node:test'
import assert from 'node:assert/strict'
import {AXON_SECTIONS,axonNarration,sectionAtViewport,type AxonSection} from '../data/axonGuide'
test('AXON stays hidden in hero and identifies each scrolled section',()=>{
 const sections=[{id:'about' as AxonSection,top:620},{id:'education' as AxonSection,top:1300}]
 assert.equal(sectionAtViewport(sections,800),null)
 assert.equal(sectionAtViewport([{id:'about',top:230},{id:'education',top:940}],800),'about')
 assert.equal(sectionAtViewport([{id:'about',top:-400},{id:'education',top:220}],800),'education')
})
test('each website language has a local script for every section',()=>{
 for(const lang of ['id','en','zh-CN','ja','ko','ru']) for(const section of AXON_SECTIONS){
  const line=axonNarration(lang,section,'Ananda Nur Daffa Zain')
  assert.ok(line.trim().length>10, lang+":"+section)
  assert.ok(!line.includes('{name}'))
 }
 assert.match(axonNarration('id','about','Ananda Nur Daffa Zain'),/Ananda Nur Daffa Zain/)
 assert.match(axonNarration('id','journal','Daffa'),/Kisahku Belum Usai/)
 assert.match(axonNarration('id','comments','Daffa'),/komentar/)
})

import catalog from '../data/axonNarrationCatalog.json'
import manifest from '../data/axonAudioManifest.json'
import {axonDeviceAllowed} from './axonEvents'
import {existsSync,statSync} from 'node:fs'
test('all six languages have a rendered local clip for every catalog entry',()=>{
 const cats=catalog as Record<string,Record<string,{title:string;text:string}>>
 const sounds=manifest as Record<string,Record<string,number>>
 const languages=['id','en','zh-CN','ja','ko','ru']
 for(const lang of languages){
  assert.equal(Object.keys(cats[lang]).length,129)
  assert.equal(Object.keys(sounds[lang]).length,129)
  for(const [id,entry] of Object.entries(cats[lang])){
   assert.ok(entry.text.length>8,lang+':'+id)
   const file='public/axon-audio/'+lang+'/'+id+'.mp3'
   assert.ok(existsSync(file)&&statSync(file).size>1000,lang+':'+id)
   assert.ok(sounds[lang][id]>0.5)
  }
  for(const k of ['section-about-bio','section-core-practice','section-skills','book-featured','book-money','doc-polimesin-cnc-h13','berkshire-2024','berkshire-1977','note-fragment-01','gal-taipei-101','collab-research','map-cilacap','map-yogyakarta','edu-umy'])assert.ok(cats[lang][k],lang+':'+k)
 }
})
test('desktop and tablets can show AXON; phones cannot, including landscape',()=>{
 assert.ok(axonDeviceAllowed(1440,900,'Desktop Chrome'))
 assert.ok(axonDeviceAllowed(768,1024,'iPad'))
 assert.ok(axonDeviceAllowed(650,900,'Android Tablet'))
 assert.equal(axonDeviceAllowed(393,852,'iPhone'),false)
 assert.equal(axonDeviceAllowed(852,393,'iPhone'),false)
 assert.equal(axonDeviceAllowed(900,500,'Android Mobile'),false)
})

import profiles from '../data/axonVoiceProfiles.json'
test('all six selected voices introduce AXON',()=>{
 for(const [lang,profile] of Object.entries(profiles)){
  assert.equal(profile.name,'AXON');assert.equal(profile.gender,'male')
  const entries=(catalog as Record<string,Record<string,{title:string;text:string}>>)[lang]
  const expected=lang==='ko'?'액손':'Axon'
  assert.ok(entries['section-about'].text.includes(expected),lang)
  assert.ok(entries['section-footer'].text.includes(expected),lang)
 }
})

import {educationName} from '../data/educationNames'
import {LANGUAGE_OPTIONS, TRANSLATIONS} from '../data/translations'
test('all six language selectors expose localized education content and matching CGU names',()=>{
 const expected:Record<string,string>={id:'Universitas Chang Gung',en:'Chang Gung University','zh-CN':'长庚大学',ja:'長庚大学',ko:'창궁대학교',ru:'Университет Чан Гунг'}
 assert.equal(LANGUAGE_OPTIONS.length,6)
 for (const option of LANGUAGE_OPTIONS){
  const lang=option.code
  assert.equal(educationName('edu-cgu',lang,'Chang Gung University, Taiwan'),expected[lang],lang)
  const entries=(catalog as Record<string,Record<string,{title:string;text:string}>>)[lang]
  assert.equal(entries['edu-cgu'].title,expected[lang],lang)
  const education=TRANSLATIONS[lang].education
  assert.equal(education.primaryEntries.length,2)
  assert.equal(education.earlierEntries.length,3)
  assert.ok(education.viewSchoolDetail&&education.chronicleHeading)
  for(const school of [...education.primaryEntries,...education.earlierEntries]){
   assert.ok(school.institution.length>0)
   assert.ok(school.period.length>0)
  }
 }
})

import speechLevels from '../data/axonSpeechLevels.json'
test('every guide recording has a compact nonempty synchronized mouth envelope',()=>{
 const rate=speechLevels.rate;
 assert.equal(rate,20);
 const clips=speechLevels.clips as Record<string,Record<string,string>>
 const sounds=manifest as Record<string,Record<string,number>>
 for(const [lang,entries] of Object.entries(sounds)){
   assert.equal(Object.keys(clips[lang]).length,Object.keys(entries).length)
   for(const [key,duration] of Object.entries(entries)){
     const levels=Buffer.from(clips[lang][key],'base64')
     assert.ok(Math.abs(levels.length/rate-duration)<.22,`${lang}:${key}`)
     assert.ok(levels.some(x=>x>0)&&levels.every(x=>x<=100),`${lang}:${key}`)
   }
 }
})
