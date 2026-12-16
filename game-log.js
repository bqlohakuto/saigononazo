// Saved history keeps every display event; text is never used as an identity.
const GameLog=(()=>{
 const types=new Set(["dialogue","investigation","narration"]);
 const kinds=new Set(["player","heroine","character","narration","system"]);
 // Correct old third-person narration when restoring saved history.
 const firstPersonIds=new Set(["r4a16","r7_mem_tiger_17_02","r7_mem_tiger_20_01","r7_mem_rabbit_01_02","r7_mem_rabbit_07_01","r7_mem_rabbit_13_01","r7_mem_rabbit_18_01"]);
 let entries=[],seenIds=new Set();
 const kindOf=line=>line.speaker==="主人公"||line.thought?"player":["ハナ","花音"].includes(line.speaker)?"heroine":line.speaker==="ト書き"?"narration":line.logType==="dialogue"?"character":"system";
 function displaySpeaker(speaker,thought=false){
  if(thought||speaker==="主人公・心の声")return "心の声";
  return speaker==="主人公"?"僕":speaker;
 }
 function entryFor(line){
  const entry={id:line.logId,text:line.text,type:types.has(line.logType)?line.logType:line.thought||["ト書き","システム"].includes(line.speaker)?"narration":"dialogue",speaker:line.speaker||"",thought:!!line.thought,kind:kinds.has(line.logKind)?line.logKind:kindOf(line)};
  if(typeof line.logColor==="string"&&/^#[0-9a-f]{6}$/i.test(line.logColor))entry.color=line.logColor;
  for(const [field,value] of [["room",line.logRoom],["group",line.logGroup],["target",line.logTarget]])if(typeof value==="string"&&value)entry[field]=value;
  return entry;
 }
 function record(line){
  const entry=entryFor(line);
  if(typeof entry.id!=="string"||!entry.id||typeof entry.text!=="string"||!entry.text)return false;
  if(entry.type==="investigation"&&entries.some(saved=>saved.id===entry.id&&saved.text===entry.text))return false;
  entries.push({...entry,order:entries.length});
  seenIds.add(entry.id);
  return true;
 }
 function restore(saved){
  entries=[];seenIds=new Set();
  if(!Array.isArray(saved))return;
  // Array order is canonical. Preserve repeated IDs and normalize optional/malformed fields from older saves.
  for(const entry of saved){
   if(!entry||typeof entry!=="object")continue;
   // Remove the unintended first-room thought from previously saved dialogue logs.
   if(entry.id==="room1_hana_flower_thought_01")continue;
   const originalText=firstPersonIds.has(entry.id)&&typeof entry.text==="string"?entry.text.replace("主人公","僕"):entry.id==="r8_end_03"&&entry.text==="じゃあね、主人公"?"じゃあね":entry.text;
   // Keep older saves' chair logs consistent with the updated pre-discovery dialogue.
   const text=typeof entry.id==="string"&&entry.id.startsWith("explore_room03_chair_quiet_")&&typeof originalText==="string"
    ?originalText.replace("眠っているハナを起こさないよう、そっと元に戻した。","脚が床を軽くこすったので、元の位置に戻した。")
    :originalText;
   record({logId:entry.id,text,logType:entry.type,speaker:typeof entry.speaker==="string"?entry.speaker:"",thought:entry.thought===true,logKind:entry.kind,logColor:entry.color,logRoom:entry.room,logGroup:entry.group,logTarget:entry.target});
  }
 }
 return {record,restore,entryFor,displaySpeaker,has:id=>seenIds.has(id),list:()=>entries.map(entry=>({...entry}))};
})();
