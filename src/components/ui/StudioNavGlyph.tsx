import type {ReactNode} from 'react';
const icons:Record<string,ReactNode>={
 biography:<><circle cx="12" cy="7" r="4.5" fill="currentColor"/><path d="M3 22v-3a9 9 0 0 1 18 0v3z" fill="currentColor"/></>,
 sections:<><path d="M1 12s4-7.5 11-7.5S23 12 23 12s-4 7.5-11 7.5S1 12 1 12z" fill="currentColor"/><circle cx="12" cy="12" r="4.5" fill="#203855"/><circle cx="13.4" cy="10.7" r="1.5" fill="white"/></>,
 skillGroups:<><path d="m2 16 10 5 10-5v2l-10 5-10-5z" fill="currentColor" opacity=".65"/><path d="m2 10 10 5 10-5v3l-10 5-10-5z" fill="currentColor" opacity=".85"/><path d="m1 6 11-5 11 5-11 6z" fill="currentColor"/></>,
 education:<><path d="m1 8 11-6 11 6-11 6zM5 12v5c4 5 10 5 14 0v-5l-7 4z" fill="currentColor"/><path d="M22 9v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>,
 projects:<><path d="M2 6V3h8l3 3" fill="currentColor"/><rect x="2" y="6" width="20" height="16" rx="3" fill="currentColor"/><path d="M6 11h12M6 15h9" stroke="#314763" strokeWidth="2" strokeLinecap="round"/></>,
 publications:<><path d="M2 3c5-1 8 1 10 4 2-3 5-5 10-4v17c-4-1-7 0-10 3-3-3-6-4-10-3z" fill="currentColor"/><path d="M12 7v14M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1" stroke="#5b6272" strokeWidth="1.2" strokeLinecap="round"/></>,
 gallery:<><rect x="1" y="2" width="22" height="20" rx="3" fill="currentColor"/><rect x="4" y="5" width="16" height="14" rx="1" fill="#7892b1"/><circle cx="16" cy="9" r="2.3" fill="#ffedb6"/><path d="m4 19 5-7 4 4 3-3 4 6z" fill="currentColor"/></>,
 socials:<><path d="M10 15l-2 2a4.2 4.2 0 0 1-6-6l5-5a4.2 4.2 0 0 1 6 0m1 3 2-2a4.2 4.2 0 0 1 6 6l-5 5a4.2 4.2 0 0 1-6 0M8 16l8-8" stroke="currentColor" strokeWidth="3.7" strokeLinecap="round" fill="none"/></>,
 certificates:<><path d="m8 14-4 7 5-1 2 3 3-7m3-2 4 7-5-1-2 3-2-7" fill="currentColor" opacity=".8"/><circle cx="12" cy="9" r="8" fill="currentColor"/><path d="m12 4 1.5 3 3.5.5-2.5 2.5.6 3.5-3.1-1.7-3.1 1.7.6-3.5L7 7.5l3.5-.5z" fill="#d19830"/></>,
 translations:<><circle cx="12" cy="12" r="10.5" fill="currentColor"/><path d="M2 12h20M5 7h14M5 17h14M12 2c-6 6-6 14 0 20 6-6 6-14 0-20" stroke="#465878" strokeWidth="1.2" fill="none"/></>,
 "legacy-journal":<><rect x="2" y="3" width="20" height="6" rx="2" fill="currentColor"/><rect x="4" y="10" width="16" height="11" rx="2" fill="currentColor" opacity=".85"/><path d="M8 13h8v3H8z" fill="#665333"/></>,
 "legacy-comments":<><path d="M8 8c0-3 3-5 7-5s7 2 7 5c0 4-3 6-7 6h-2l-3 3v-4C9 12 8 10 8 8z" fill="currentColor" opacity=".65"/><path d="M1 13c0-4 3-6 8-6s8 2 8 6-3 6-8 6H6l-4 3v-5z" fill="currentColor"/><path d="M6 13h6" stroke="#326758" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 2"/></>,
 "legacy-playlist":<path d="M8 5v13c-4-1-7 1-7 3s3 3 6 2 4-2 4-5V9l9-2v9c-4-1-7 1-7 3s3 3 6 2 4-2 4-5V1z" fill="currentColor" transform="translate(1 1) scale(.9)"/>,
 "legacy-experience":<><rect x="5" y="1" width="15" height="18" rx="2" fill="currentColor" opacity=".56"/><rect x="2" y="4" width="17" height="19" rx="2.5" fill="currentColor"/><path d="M6 9h9M6 13h9M6 17h6" stroke="#364766" strokeWidth="1.5" strokeLinecap="round"/></>,
 "legacy-settings":<><path d="m10 1 4 0 1 3 3 1 2-1 3 3-1 3 1 3 2 1-1 4-3 0-2 2v3l-4 1-2-2-3-1-2 1-3-3 1-2-1-3-3-1V9l3-1 1-3-1-2 3-2 2 1z" fill="currentColor" transform="translate(1 1) scale(.91)"/><circle cx="12" cy="12" r="4.5" fill="#4d596c"/><circle cx="12" cy="12" r="2.8" fill="#dbe4ec"/></>
};
export default function StudioNavGlyph({name}:{name:string}){return <i className="pa-nav-art" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">{icons[name]||icons.projects}</svg></i>}
