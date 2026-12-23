import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceStudioShortcut,defaultStudioShortcut,INITIAL_STUDIO_SHORTCUT_STATE,readStudioShortcut,saveStudioShortcut,resetStudioShortcut,validateStudioShortcut,studioShortcutsConflict,matchesStudioModifiers,OWNER_SHORTCUT_STORAGE_KEY,MODERATOR_SHORTCUT_STORAGE_KEY,type StudioShortcutKeyInput,type ShortcutStorage} from './studioShortcuts';

function memoryStorage(): ShortcutStorage {
  const data=new Map<string,string>();
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>{data.set(key,value)},removeItem:key=>{data.delete(key)}};
}
const event=(key:string,nowMs:number,extra:Partial<StudioShortcutKeyInput>={}):StudioShortcutKeyInput=>
  ({key,nowMs,shiftKey:true,isEditableTarget:false,...extra});

test('defaults and legacy moderator preference',()=>{
  const storage=memoryStorage();
  assert.deepEqual(readStudioShortcut('owner',storage),{modifiers:['shift'],keys:['d','z']});
  storage.setItem('daffa_moderator_shortcut','mo');
  assert.deepEqual(readStudioShortcut('moderator',storage),{modifiers:['shift'],keys:['m','o']});
  storage.setItem(MODERATOR_SHORTCUT_STORAGE_KEY,'{"modifiers":["shift"],"keys":["m","x"]}');
  assert.deepEqual(readStudioShortcut('moderator',storage).keys,['m','x']);
});
test('invalid keys/modifier masks are denied',()=>{
  for(const config of [
    {modifiers:[],keys:['a']},{modifiers:['shift'],keys:['Tab']},{modifiers:['shift'],keys:['Enter']},
    {modifiers:['shift'],keys:[' ']},{modifiers:['shift'],keys:['F4']},{modifiers:['ctrl'],keys:['w']},
    {modifiers:['alt'],keys:['a']},{modifiers:['meta'],keys:['d']},{modifiers:['shift','shift'],keys:['a']},
    {modifiers:['shift'],keys:[]},{modifiers:['shift'],keys:['a','b','c','d']},
    {modifiers:['alt','ctrl','shift'],keys:['4']},
  ]) assert.equal(validateStudioShortcut(config),null);
  assert.deepEqual(validateStudioShortcut({modifiers:['shift','alt','ctrl'],keys:['A','B','C']}),{modifiers:['ctrl','alt','shift'],keys:['a','b','c']});
});
test('equal/prefix conflicts rejected and resets do not lock out',()=>{
  const storage=memoryStorage();
  assert.equal(saveStudioShortcut('owner',{modifiers:['shift'],keys:['m']},storage).error,'conflict');
  assert.equal(saveStudioShortcut('owner',{modifiers:['shift'],keys:['m','z']},storage).error,'conflict');
  assert.equal(saveStudioShortcut('owner',{modifiers:['shift'],keys:['m','z','q']},storage).error,'conflict');
  assert.equal(saveStudioShortcut('owner',{modifiers:['shift'],keys:['a']},storage).ok,true);
  assert.equal(saveStudioShortcut('moderator',{modifiers:['shift'],keys:['d']},storage).ok,true);
  assert.equal(resetStudioShortcut('owner',storage).resetBoth,true);
  assert.deepEqual(readStudioShortcut('owner',storage),defaultStudioShortcut('owner'));
  assert.deepEqual(readStudioShortcut('moderator',storage),defaultStudioShortcut('moderator'));
  assert.equal(studioShortcutsConflict({modifiers:['shift'],keys:['d']},{modifiers:['ctrl','alt','shift'],keys:['d','z']}),false);
});
test('manual corrupted or collision storage falls back to safe pair',()=>{
  const storage=memoryStorage();
  storage.setItem(OWNER_SHORTCUT_STORAGE_KEY,'{"modifiers":["shift"],"keys":["m"]}');
  storage.setItem(MODERATOR_SHORTCUT_STORAGE_KEY,'{"modifiers":["shift"],"keys":["m","z"]}');
  assert.deepEqual(readStudioShortcut('owner',storage),defaultStudioShortcut('owner'));
  assert.deepEqual(readStudioShortcut('moderator',storage),defaultStudioShortcut('moderator'));
});
test('sequential trigger ignores held repeats and resets after release, expiry, editable target',()=>{
  const config=defaultStudioShortcut('owner');
  let state=advanceStudioShortcut(INITIAL_STUDIO_SHORTCUT_STATE,event('D',100),config).nextState;
  assert.equal(state.step,1);
  assert.equal(advanceStudioShortcut(state,event('D',101,{repeat:true}),config).nextState.step,1);
  assert.equal(advanceStudioShortcut(state,event('Z',200),config).triggered,true);
  assert.equal(advanceStudioShortcut(state,event('Z',200,{shiftKey:false}),config).nextState.step,0);
  assert.equal(advanceStudioShortcut(state,event('Z',200,{isEditableTarget:true}),config).triggered,false);
  assert.equal(advanceStudioShortcut(state,event('Z',3101),config).triggered,false);
  assert.equal(advanceStudioShortcut(state,event('Q',200),config).nextState.step,0);
  assert.equal(advanceStudioShortcut(state,event('D',3101),config).nextState.startedAtMs,3101);
  assert.equal(advanceStudioShortcut(state,event('Z',200,{ctrlKey:true}),config).triggered,false);
});
test('one key, three-key sequence and shifted digit code',()=>{
  const single=validateStudioShortcut({modifiers:['shift'],keys:['1']})!;
  assert.equal(advanceStudioShortcut(INITIAL_STUDIO_SHORTCUT_STATE,event('!',100,{code:'Digit1'}),single).triggered,true);
  const triple=validateStudioShortcut({modifiers:['ctrl','alt','shift'],keys:['a','b','c']})!;
  const extra={ctrlKey:true,altKey:true};
  assert.equal(matchesStudioModifiers(event('a',100,extra),triple),true);
  let state=advanceStudioShortcut(INITIAL_STUDIO_SHORTCUT_STATE,event('a',100,extra),triple).nextState;
  state=advanceStudioShortcut(state,event('b',200,extra),triple).nextState;
  assert.equal(advanceStudioShortcut(state,event('c',300,extra),triple).triggered,true);
});

 test('Tab, Enter, Space are allowed only as a Shift sequence final key',()=>{
  for(const special of ['tab','enter','space']){
    assert.equal(validateStudioShortcut({modifiers:['shift'],keys:[special]}),null);
    assert.equal(validateStudioShortcut({modifiers:['shift'],keys:['a',special,'b']}),null);
    assert.equal(validateStudioShortcut({modifiers:['ctrl','alt','shift'],keys:['a',special]}),null);
    const config=validateStudioShortcut({modifiers:['shift'],keys:['a',special]})!;
    const raw=special==='space'?' ':special==='tab'?'Tab':'Enter';
    assert.equal(advanceStudioShortcut(INITIAL_STUDIO_SHORTCUT_STATE,event(raw,100),config).triggered,false);
    const started=advanceStudioShortcut(INITIAL_STUDIO_SHORTCUT_STATE,event('A',100),config).nextState;
    assert.equal(advanceStudioShortcut(started,event(raw,200),config).triggered,true);
  }
});
