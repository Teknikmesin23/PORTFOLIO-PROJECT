// Microsoft Fluent UI System Icons Color assets, locally bundled under MIT.
// See /icons/studio/LICENSE and /icons/studio/NOTICE.txt.
const icons=new Set(["biography","sections","skillGroups","education","projects","publications","gallery","socials","certificates","translations","legacy-journal","legacy-comments","legacy-playlist","legacy-experience","legacy-settings","legacy-contract","private-room"]);
export default function StudioNavGlyph({name}:{name:string}){
 const key=icons.has(name)?name:'projects';
 return <i className="pa-nav-art pa-nav-fluent" aria-hidden="true"><img src={'/icons/studio/'+key+'.svg'} width={32} height={32} alt="" decoding="async" draggable={false}/></i>;
}
