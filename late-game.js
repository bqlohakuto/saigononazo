// Playable late-game implementation for rooms 5-8.
// Confirmed scenario/mechanics are implemented directly.
(() => {
  const line=(logId,speaker,text,extra={})=>({logId,logType:speaker==="ト書き"?"narration":speaker==="システム"?"narration":"dialogue",speaker,text,...extra});
  const setHud=(sceneId,title,objective,onCompanion,highlightLogEntry)=>{
    if(!window.GameplayUI)return;
    GameplayUI.installRoom({
      sceneId,title,objective,onCompanion,highlightLogEntry,
      getHighlights:()=>true,setHighlights:()=>{}
    });
  };
  const transition=(label,next)=>{
    // Reuse the same door passage as Rooms 1-4; puzzle state is left untouched.
    showRoomTravel(next,{label,duration:1800});
  };

  // ---------- Room 5 ----------
  const R5_ITEMS=[
    ["mirror","鏡","面","姿見"],["fish","魚","尾","冷蔵庫"],["butterfly","蝶","頭","窓際"],
    ["flower","花","輪","花瓶"],["squid","イカ","杯","冷蔵庫"],["chair","椅子","脚","ダイニング"],
    ["cannon","大砲","門","テレビ台"]
  ];
  // Fixed visual order deliberately differs from inventory / answer order.
  // Only display positions change; counter keys, answer mapping and saved placements stay stable.
  const R5_COUNTERS=[
    ["feather","羽","うさぎ"],["leg","脚","椅子"],["head","頭","蝶"],["cup","杯","イカ"],
    ["gate","門","大砲"],["face","面","鏡"],["ring","輪","花"],["tail","尾","魚"]
  ];
  const R5_TARGET={mirror:"面",fish:"尾",butterfly:"頭",flower:"輪",squid:"杯",chair:"脚",cannon:"門"};
  const R5_ART_COUNTER={"面":"mask","尾":"tail","頭":"head","輪":"wheel","杯":"cup","脚":"legs","門":"gate"};
  const r5CombinedImage=(id,counter)=>"images/background/room05/combinations/"+(id==="rabbit"?"rabbit-feather":id+"-"+R5_ART_COUNTER[counter])+".png";
  const r5CounterSketch=slot=>'<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+({
    feather:'<path d="M14 52 Q8 18 49 10 Q61 39 14 52 Z M14 52 L47 15 M25 39 L23 26 M34 30 L49 31"/>',
    face:'<path d="M16 27 L17 8 L27 20 L38 20 L48 10 L49 33 Q45 49 32 57 Q19 49 16 27 Z M22 29 Q24 38 29 36 Z M42 29 Q40 38 35 36 Z"/><circle cx="32" cy="46" r="2" fill="currentColor"/>',
    tail:'<path d="M10 30 L48 11 Q42 31 49 52 L10 34 Z M15 32 L40 20 M16 32 L40 32 M16 33 L41 44"/>',
    head:'<circle cx="32" cy="31" r="23"/><path d="M9 27 Q2 23 3 32 Q3 39 9 36 M55 27 Q62 24 61 33 Q61 39 55 36 M23 39 Q32 48 41 39"/><circle cx="24" cy="29" r="1.5" fill="currentColor"/><circle cx="40" cy="29" r="1.5" fill="currentColor"/><circle cx="32" cy="35" r=".8" fill="currentColor"/>',
    ring:'<circle cx="32" cy="32" r="23"/><circle cx="32" cy="32" r="4"/><path d="M32 9 V28 M32 36 V55 M12 20 L29 30 M35 34 L52 44 M12 44 L29 34 M35 30 L52 20"/>',
    cup:'<ellipse cx="32" cy="17" rx="22" ry="6"/><path d="M10 17 Q10 35 28 38 L28 50 Q12 54 22 56 H42 Q52 54 36 50 L36 38 Q54 35 54 17"/>',
    leg:'<path d="M23 9 L38 9 L37 40 L45 49 Q52 56 43 56 H20 Q16 52 24 48 L25 38 Z"/>',
    gate:'<path d="M10 55 V29 Q10 6 32 6 Q54 6 54 29 V55 Z M18 55 V30 Q18 15 32 15 Q46 15 46 30 V55 M32 15 V55"/><path d="M26 36 V40 M38 36 V40"/>'
  }[slot]||'')+'</svg>';
  function r5WallTiles(){
    return R5_COUNTERS.map(([slot,counter])=>{
      const id=slot==="feather"?"rabbit":R5_ITEMS.find(([id])=>room5State.placed[id]===counter)?.[0];
      return '<span class="r5-wall-tile'+(id==='rabbit'?' fixed':id?' is-placed':'')+'">'+(id?'<img src="'+r5CombinedImage(id,counter)+'" alt="">':r5CounterSketch(slot))+'</span>';
    }).join('');
  }
  function r5RefreshWall(){
    const wall=game.querySelector('.r5-board-wall-grid');
    if(wall){wall.innerHTML=r5WallTiles();wall.classList.toggle('is-complete',room5State.codeRevealed);}
    window.GameplayUI?.updateObjective();
  }

  function normalizeR5(saved){
    const s=saved&&typeof saved==="object"?saved:{};
    const legacySkipped=(!!s.puzzleSkipped||"mirrorPlaced" in s||"mirrorCollected" in s)&&!s.codeRevealed&&!s.doorUnlocked;
    const placed=s.placed&&typeof s.placed==="object"&&!Array.isArray(s.placed)?{...s.placed}:{};
    return {
      collected:Array.isArray(s.collected)?[...new Set(s.collected.filter(id=>R5_ITEMS.some(x=>x[0]===id)))]:[],
      placed,
      boardIntroSeen:!!s.boardIntroSeen,
      // Existing saves that already opened the seven-panel conversation or
      // placed a tile have inspected the board; do not replay a first visit.
      boardClueSeen:!!s.boardClueSeen||!!s.boardIntroSeen||R5_ITEMS.some(([id])=>placed[id]===R5_TARGET[id])||(!legacySkipped&&(!!s.codeRevealed||!!s.doorUnlocked||!!s.completed)),
      butterflyHintSeen:!!s.butterflyHintSeen,
      codeRevealed:legacySkipped?false:!!s.codeRevealed,
      doorUnlocked:legacySkipped?false:!!s.doorUnlocked,
      memorySeen:legacySkipped?false:!!s.memorySeen,
      completed:legacySkipped?false:!!s.completed,
      introSeen:!!s.introSeen,
      view:["front","right","back","left"].includes(s.view)?s.view:"front",
      fridgeUpperOpen:!!s.fridgeUpperOpen,
      fridgeLowerOpen:!!s.fridgeLowerOpen
    };
  }

  function r5PlacedCount(){return Object.keys(room5State.placed||{}).length}
  function r5Objective(){
    if(room5State.completed)return "第六の部屋へ進む";
    if(room5State.doorUnlocked)return "中央パネルの羽の生えたウサギを調べる";
    if(room5State.codeRevealed)return "扉のテンキーに4桁の数字を入力する";
    if(!room5State.collected.length)return "部屋を調べる";
    if(!room5State.boardClueSeen)return "手に入れたパネルや部屋を調べる";
    if(room5State.collected.length===7){
      return room5State.boardIntroSeen?"7枚のパネルを正しい数え方へ配置する":"集めたパネルと中央パネルを調べる";
    }
    return "部屋からパネルを探す";
  }

  showFifthRoom=function(savedState){
    Dialogue.stop();currentScene="room05";GameAudio.syncSceneMusic?.(currentScene);room5State=normalizeR5(savedState);
    renderR5();saveGame();
    if(!room5State.introSeen){
      room5State.introSeen=true;saveGame();
      showRoomDialog([
        line("r5_intro_01","ト書き","白い光が引いていく。"),
        line("r5_intro_02","ト書き","目の前には、リビングが広がっていた。\nソファとテレビ。\nダイニングテーブル。\nその奥には、キッチンもある。"),
        line("r5_intro_name_01","主人公","あの人の名前が、まだ思い出せない。\n自分の名前さえ、抜け落ちたままだ。\nこの部屋にも、何か手がかりがあるのだろうか。",{thought:true}),
        line("r5_intro_03","主人公","……誰かの家、でしょうか"),
        line("r5_intro_04","ト書き","部屋を見渡す。\n初めて来たはずなのに、不思議と見覚えがあるような気がした。"),
        line("r5_intro_memory_01","主人公","……この感じ、どこかで……"),
        line("r5_intro_05","ハナ","どうしたの？"),
        line("r5_intro_06","主人公","いえ……少し、見覚えがある気がして"),
        line("r5_intro_hana_01","ハナ","そっか"),
        line("r5_intro_explore_01","主人公","……調べてみます。何か思い出せるかもしれません"),
        line("r5_intro_07","ト書き","壁には、大きなパネルが掛かっている。\n丸い枠が並び、そのうちの一つには絵がはまっていた。"),
        line("r5_intro_08","ト書き","丸い顔に、やけに長い耳のようなものが二つ。……何の生き物を描いたんだろう。")
      ]);
    }
  };

  function r5Notice(text,logId){
    showRoomDialog([{logId,logType:"investigation",speaker:"ト書き",text}]);
  }

  function renderR5(){
    // Retain the confirmed seven-object puzzle and the late-game dialogue flow.
    // Four scene directions share the same coordinate system as the approved 1672x941 artwork.
    const view=room5State.view||"front";
    const fridgeState=room5State.fridgeUpperOpen&&room5State.fridgeLowerOpen?"both-open":room5State.fridgeUpperOpen?"upper-open":room5State.fridgeLowerOpen?"lower-open":"closed";
    const got=id=>room5State.collected.includes(id);
    const hotspot=(id,name)=>'<button type="button" class="r5-scene-target r5-target-'+id+(got(id)?' is-gone':'')+'" data-item="'+id+'" aria-label="'+name+'" '+(got(id)?'disabled':'')+'><span class="r5-visually-hidden">'+name+'</span></button>';
    // The wall board is a miniature of the actual puzzle: collected and fitted
    // approved panel art must appear here too, not leave seven empty frames.
    const wallTiles=r5WallTiles();
    game.innerHTML='<main class="room late-room r5-full" aria-label="第五の部屋">'+
      '<div class="r5-room-wrap"><section class="r5-living-scene" id="r5Scene" data-view="'+view+'" data-fridge="'+fridgeState+'" aria-label="リビング">'+
      '<div class="r5-living-wall r5-wall-front" aria-hidden="true"></div>'+
      '<div class="r5-living-wall r5-wall-left" aria-hidden="true"></div>'+
      '<div class="r5-living-wall r5-wall-right" aria-hidden="true"></div>'+
      '<div class="r5-living-wall r5-wall-back" aria-hidden="true"></div>'+
      '<div class="r5-room-door" aria-hidden="true"></div>'+
      '<div class="r5-room-shelf" aria-hidden="true"></div>'+
      '<div class="r5-room-fridge" aria-hidden="true"></div>'+
      '<div class="r5-room-tv" aria-hidden="true"></div>'+
      '<div class="r5-wall-keypad-cover" aria-hidden="true"></div>'+
      (room5State.codeRevealed?'<div class="r5-door-keypad-art" aria-hidden="true"></div>':'')+
      '<div class="r5-decor r5-decor-mirror'+(got('mirror')?' is-gone':'')+'" aria-hidden="true"></div>'+
      '<div class="r5-decor r5-decor-dining" aria-hidden="true">'+
      '<div class="r5-furniture r5-chair-left'+(got('chair')?' is-gone':'')+'"></div>'+
      '<div class="r5-furniture r5-chair-right"></div>'+
      '<div class="r5-furniture r5-dining-table"></div></div>'+
      '<div class="r5-decor r5-decor-planter'+(got('flower')?(got('butterfly')?' is-empty':' is-flower-gone'):(got('butterfly')?' is-butterfly-gone':''))+'" aria-hidden="true"></div>'+
      '<div class="r5-decor r5-decor-fish'+(got('fish')?' is-gone':'')+'" aria-hidden="true"></div>'+
      '<div class="r5-decor r5-decor-squid'+(got('squid')?' is-gone':'')+'" aria-hidden="true"></div>'+
      '<div class="r5-decor r5-decor-cannon'+(got('cannon')?' is-gone':'')+'" aria-hidden="true"></div>'+
      '<button type="button" class="r5-scene-target r5-target-door" id="r5Door" aria-label="扉"></button>'+
      '<button type="button" class="r5-scene-target r5-target-hana hana-v2-world" id="r5Hana" aria-label="ハナ"></button>'+
      '<button type="button" class="r5-scene-target r5-target-board" id="r5Board" aria-label="壁の謎解きパネル"><span aria-hidden="true" class="r5-board-wall-grid'+(room5State.codeRevealed?' is-complete':'')+'">'+wallTiles+'</span></button>'+
      hotspot('mirror','鏡')+hotspot('chair','椅子')+hotspot('butterfly','青い蝶')+hotspot('flower','花')+
      '<button type="button" class="r5-scene-target r5-target-fridge-upper" id="r5FridgeUpper" aria-label="冷蔵庫の上段を開閉"></button>'+
      '<button type="button" class="r5-scene-target r5-target-fridge-lower" id="r5FridgeLower" aria-label="冷蔵庫の下段を開閉"></button>'+
      hotspot('fish','魚')+hotspot('squid','イカ')+hotspot('cannon','大砲の模型')+
      (room5State.codeRevealed&&!room5State.doorUnlocked?'<button type="button" class="r5-scene-target r5-target-keypad" id="r5Keypad" aria-label="扉の4桁テンキー"></button>':'')+
      (room5State.doorUnlocked&&!room5State.memorySeen?'<button type="button" class="r5-scene-target r5-target-rabbit" id="r5Rabbit" aria-label="羽の生えたウサギを調べる"></button>':'')+
      (room5State.completed?'<button type="button" class="r5-scene-target r5-target-next" id="r5Next" aria-label="第六の部屋へ進む"></button>':'')+
      '</section><nav class="r5-direction-nav" aria-label="部屋を見回す"><button type="button" id="r5TurnLeft" aria-label="左を向く">◀</button><button type="button" id="r5TurnRight" aria-label="右を向く">▶</button></nav></div>'+
      '<div class="r5-visually-hidden" id="r5Objects"></div><p class="r5-visually-hidden" id="r5Progress"></p></main>';
    // Use the authored fallback scenery only when the original approved background is absent.
    const backgrounds={
      front:"front.webp",left:"left-window.webp",back:"back.webp",
      right:"right-kitchen-"+fridgeState+".webp"
    };
    if(typeof Image!=="undefined"){
      const backgroundProbe=new Image();
      backgroundProbe.onload=()=>{
        const scene=game.querySelector("#r5Scene");
        if(scene&&scene.dataset.view===view&&scene.dataset.fridge===fridgeState)scene.classList.add("has-r5-background");
      };
      backgroundProbe.src="images/background/room05/"+backgrounds[view];
    }
    // Visually hidden inventory is not interactive: scene hotspots are the only item controls.
    const order=['front','right','back','left'];
    function turn(delta){const index=order.indexOf(room5State.view);room5State.view=order[(index+delta+4)%4];saveGame();renderR5();}
    document.getElementById("r5TurnLeft").onclick=()=>turn(-1);
    document.getElementById("r5TurnRight").onclick=()=>turn(1);
    game.querySelectorAll(".r5-living-scene [data-item]").forEach(button=>button.onclick=()=>r5Collect(button.dataset.item));
    document.getElementById("r5Board").onclick=r5Board;
    document.getElementById("r5Hana").onclick=r5Hana;
    document.getElementById("r5Door").onclick=()=>{
      if(room5State.completed){transition("第六の部屋へ",()=>showSixthRoom(roomStates.room06));return;}
      if(room5State.codeRevealed&&!room5State.doorUnlocked){r5Keypad();return;}
      r5Notice(room5State.doorUnlocked?"扉は開いた。パネルのウサギが気になる。":"扉はまだ開かない。","r5_door_status");
    };
    document.getElementById("r5FridgeUpper").onclick=()=>{room5State.fridgeUpperOpen=!room5State.fridgeUpperOpen;GameAudio.stop(room5State.fridgeUpperOpen?"fridgeClose":"fridgeOpen");GameAudio.play(room5State.fridgeUpperOpen?"fridgeOpen":"fridgeClose");saveGame();renderR5();};
    document.getElementById("r5FridgeLower").onclick=()=>{room5State.fridgeLowerOpen=!room5State.fridgeLowerOpen;GameAudio.stop(room5State.fridgeLowerOpen?"fridgeClose":"fridgeOpen");GameAudio.play(room5State.fridgeLowerOpen?"fridgeOpen":"fridgeClose");saveGame();renderR5();};
    document.getElementById("r5Keypad")?.addEventListener("click",r5Keypad);
    document.getElementById("r5Rabbit")?.addEventListener("click",r5RabbitMemoryStart);
    document.getElementById("r5Next")?.addEventListener("click",()=>transition("第六の部屋へ",()=>showSixthRoom(roomStates.room06)));
    document.getElementById("r5Progress").textContent=room5State.completed?"記憶を取り戻した":room5State.codeRevealed?"盤が完成した":room5State.collected.length+"枚入手";
    window.RoomExploration?.mount('room05',game.querySelector('#r5Scene'),view,room5State,{image:'images/background/room05/'+backgrounds[view],imageAspect:16/9});
    setHud("room05","第五の部屋",r5Objective,r5Hana);
  }

  function r5Hana(){
    if(room5State.doorUnlocked){r5Notice(room5State.memorySeen?'扉の先へ進もう。':'扉が開いた。中央パネルの、羽の生えたウサギを調べてみよう。','r5_hint_done');return;}
    const topic=room5State.codeRevealed?'r5_code':room5State.boardIntroSeen?'r5_counters':'r5_search';
    const hints={
      r5_search:['部屋にある絵のパネルを集めてみよう。向きを変えると、まだ見ていない場所もあるよ。','冷蔵庫は上と下を別々に調べられるよ。集めたパネルは、数え方が書かれた盤に置いてみよう。'],
      r5_counters:['盤に書かれている漢字は、ものを数えるときの言葉みたい。','絵のものを「一つ」以外でどう数えるか考えてみて。ウサギの「羽」が見本になるよ。','たとえば、鏡は「一面」、蝶は「一頭」と数えることがあるよ。他の絵も、普段の数え方と違うものがないか考えてみて。'],
      r5_code:['そろった絵の光が集まった、盤の中央を見てみよう。','盤に現れた四桁の数字を、左から順に扉の入力欄へ入れてみよう。']
    };
    PuzzleHints.show(topic,'r5Hana',hints[topic]);
  }
  function r5Collect(id){
    if((id==="fish"&&!room5State.fridgeUpperOpen)||(id==="squid"&&!room5State.fridgeLowerOpen)){
      showRoomNotice("冷蔵庫の扉を開けてから調べよう。","r5_fridge_closed_"+id);return;
    }
    if(room5State.collected.includes(id)){showRoomNotice("ここから回収できるものは、もうない。","r5_repeat_"+id);return}
    const item=R5_ITEMS.find(x=>x[0]===id);if(!item)return;
    const [,name]=item;
    let lines=[];
    if(id==="mirror"){
      lines=[
        line("r5_mirror_01","ト書き","部屋の隅に置かれた姿見を調べる。"),
        line("r5_mirror_02","主人公","……鏡ですね。"),
        line("r5_mirror_03","ト書き","姿見には、部屋の様子が映っている。ハナの姿も、自分の身体も映っている。"),
        line("r5_mirror_04","主人公","……え？"),
        line("r5_mirror_05","ト書き","鏡に近づく。けれど、自分の顔だけが白く滲んでいた。"),
        line("r5_mirror_06","主人公","……顔だけ、見えない？"),
        line("r5_mirror_07","ト書き","ハナが隣から鏡を覗き込む。"),
        line("r5_mirror_08","ハナ","……本当だね"),
        line("r5_mirror_09","主人公","……どうして……"),
        line("r5_mirror_10","ト書き","もう一度、鏡を見つめる。けれど、何も変わらなかった。"),
        line("r5_mirror_11","ト書き","鏡面へ手を伸ばす。"),
        line("r5_mirror_12","ト書き","指先が触れた瞬間――周囲の音が消えた。鏡面に、水面のような波紋が広がる。姿見の輪郭が淡く光る。厚みが失われていき――すうっと縮んでいく。"),
        line("r5_mirror_13","ト書き","やがて、手の中に一枚のパネルだけが残った。"),
        line("r5_mirror_14","主人公","……鏡が。"),
        line("r5_mirror_15","ハナ","パネルになったね。"),
        line("r5_get_mirror","システム","【鏡のパネルを手に入れた】"),
        line("r5_mirror_16","主人公","これを、あの壁のパネルにはめるんでしょうか。"),
        line("r5_mirror_17","ハナ","たぶんね。")
      ];
    }else if(id==="fish"){
      lines=[
        line("r5_fish_01","ト書き","冷蔵庫の上段を開ける。飲み物や調味料、いくつかの食材が入っている。棚の奥に、魚が置かれていた。"),
        line("r5_fish_02","主人公","……魚。"),
        line("r5_fish_03","ト書き","魚に触れる。輪郭が淡く光り、一枚のパネルへ変化した。"),
        line("r5_get_fish","システム","【魚のパネルを手に入れた】")
      ];
    }else if(id==="squid"){
      lines=[
        line("r5_squid_01","ト書き","冷蔵庫の下段を開ける。奥には、イカが置かれていた。手を伸ばして触れると、輪郭が淡く光り、一枚のパネルへ変化した。"),
        line("r5_get_squid","システム","【イカのパネルを手に入れた】")
      ];
    }else if(id==="butterfly"){
      lines=[
        line("r5_butterfly_01","ト書き","窓際を調べる。カーテンのそばに、一匹の蝶が止まっている。近づいても、逃げる様子はない。"),
        line("r5_butterfly_02","主人公","……蝶。"),
        line("r5_butterfly_03","ト書き","そっと触れる。蝶の輪郭が淡く光り、そのまま一枚のパネルへ変化した。"),
        line("r5_get_butterfly","システム","【蝶のパネルを手に入れた】")
      ];
    }else if(id==="flower"){
      lines=[
        line("r5_flower_01","ト書き","窓際の花瓶を調べる。一輪の花が生けられている。"),
        line("r5_final_flower","ト書き","花に触れる。一瞬だけ光を帯び、薄い一枚のパネルへ姿を変えた。"),
        line("r5_get_flower","システム","【花のパネルを手に入れた】"),
        line("r5_flower_02","ト書き","花瓶だけが、その場に残った。")
      ];
    }else if(id==="chair"){
      lines=[
        line("r5_chair_01","ト書き","ダイニングテーブルの椅子を調べる。"),
        line("r5_chair_02","主人公","これも……でしょうか。"),
        line("r5_chair_03","ト書き","背もたれに触れる。椅子全体の輪郭が光り、みるみる厚みを失っていく。大きかった椅子は、手の中に収まる一枚のパネルへ変わった。"),
        line("r5_get_chair","システム","【椅子のパネルを手に入れた】"),
        line("r5_chair_04","ト書き","椅子が一脚なくなり、テーブルの周りが少しだけ寂しくなった。")
      ];
    }else if(id==="cannon"){
      lines=[
        line("r5_cannon_01","ト書き","テレビ台の前を調べる。小さな大砲の模型が置かれている。"),
        line("r5_cannon_02","主人公","……大砲？"),
        line("r5_cannon_03","ト書き","リビングには少し似つかわしくない。模型に触れる。淡い光とともに、その姿が一枚のパネルへ変わった。"),
        line("r5_get_cannon","システム","【大砲のパネルを手に入れた】")
      ];
    }
    showRoomDialog(lines,()=>{
      room5State.collected.push(id);saveGame();renderR5();
      window.DesignUI?.pickup({id,name:item[1]+"のパネル",image:"images/background/room05/panels/"+id+".webp",imageAlt:item[1]+"が描かれたパネル",description:item[1]+"が描かれたパネル。"});
      if(room5State.collected.length===7)showRoomNotice("7枚すべてのパネルが集まった。中央パネルを確認しよう。","r5_all_collected","narration");
    });
  }

  function r5Board(){
    if(game.querySelector('.device-overlay,.room-dialog-overlay,.design-overlay'))return;
    if(!room5State.boardClueSeen){
      const boardState=room5State;
      showRoomDialog([
        line("r5_clue_01","ト書き","パネルには、短い文章が書かれている。"),
        line("r5_clue_02","ト書き","描かれたものを正しく数え、あるべき場所へ導け。"),
        line("r5_clue_03","主人公","数えて、あるべき場所へ……？"),
        line("r5_clue_04","ハナ","この丸い枠に、何かをはめるのかな"),
        line("r5_clue_05","主人公","部屋にも、手がかりがあるかもしれませんね。")
      ],()=>{
        if(currentScene!=='room05'||room5State!==boardState)return;
        boardState.boardClueSeen=true;saveGame();
        r5Board();
      });
      return;
    }
    if(!room5State.boardIntroSeen&&room5State.collected.length===7){
      room5State.boardIntroSeen=true;saveGame();
      showRoomDialog([
        line("r5_board_intro_01","主人公","これで、全部集まりましたね。"),
        line("r5_board_intro_02","ト書き","手に入れた七枚のパネルを並べる。鏡。魚。蝶。花。イカ。椅子。大砲。"),
        line("r5_board_intro_03","主人公","……この絵、ウサギ……でしょうか。"),
        line("r5_board_intro_04","ト書き","改めて、完成している絵を見る。"),
        line("r5_board_intro_05","主人公","ウサギなら、一羽……。"),
        line("r5_board_intro_06","ハナ","何か分かった？"),
        line("r5_board_intro_07","主人公","たぶん、この絵が見本なんだと思います。"),
        line("r5_board_intro_08","ト書き","残る七つの丸枠を見る。"),
        line("r5_board_intro_09","主人公","数え方を合わせればいいんですね。")
      ],r5Board);
      return;
    }
    const boardState=room5State;
    const o=document.createElement('div');o.className='device-overlay r5-board-overlay';
    o.innerHTML='<section class="r5-board-panel r5-handdrawn-panel" aria-label="助数詞のはめ込み盤">'+
      '<header class="r5-board-header"><p class="r5-problem">描かれたものを正しく数え、あるべき場所へ導け。</p><button type="button" class="r5-board-help" aria-label="パネルの操作方法" aria-expanded="false">？</button><button type="button" class="device-close" aria-label="盤を閉じる">閉じる</button></header>'+
      '<div class="r5-inlay-board" role="group" aria-label="丸枠が八つ並ぶ木の盤"><div class="r5-counter-grid"></div><output class="r5-inlay-code" aria-label="盤に現れた暗証番号" hidden>8194</output></div>'+
      '<div class="r5-inventory" role="group" aria-label="手元のパネル"></div>'+
      '<div class="r5-board-feedback" id="r5BoardFeedback" role="status" aria-live="polite" aria-atomic="true"></div>'+
      '<div class="r5-help-note" hidden>手元のパネルを選び、丸い枠を押してはめ込む。ドラッグでも動かせる。七枚そろったときだけ判定される。置いたパネルは枠を押して外せる。<br>キーボードでは Tab で移動、Enter または Space で選択・配置・取り外し。Esc で盤を閉じる。</div></section>';
    game.appendChild(o);
    const panel=o.querySelector('section'),grid=o.querySelector('.r5-counter-grid'),tray=o.querySelector('.r5-inventory'),feedback=o.querySelector('#r5BoardFeedback');
    let selected=null,completionTimer=null,completionPlaying=false,completionDigitVisible=false,completionLines=null,drag=null,ignoreClick=null,disposed=false;
    const valid=()=>!disposed&&o.isConnected&&currentScene==='room05'&&room5State===boardState;
    const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const stopDrag=()=>{drag?.ghost?.remove();drag?.button.classList.remove('is-dragging');drag=null;grid.querySelectorAll('.is-over').forEach(b=>b.classList.remove('is-over'));};
    const cleanup=()=>{disposed=true;clearTimeout(completionTimer);stopDrag();observer.disconnect();};
    const observer=new MutationObserver(()=>{if(!o.isConnected)cleanup();});
    observer.observe(game,{childList:true});
    function say(lines,log=true){
      feedback.replaceChildren();
      lines.forEach(entry=>{
        const p=document.createElement('p');
        if(entry.speaker!=='ト書き'&&entry.speaker!=='システム'){
          const displayedSpeaker=GameLog.displaySpeaker(entry.speaker,entry.thought);
          if(displayedSpeaker){const name=document.createElement('b');name.textContent=displayedSpeaker;p.append(name);}
        }
        p.append(document.createTextNode(entry.text));feedback.append(p);if(log)recordLog(entry);
      });
    }
    // Only the finished board gets a cinematic sequence; ordinary fit feedback is unchanged.
    // H02: register each completion line only when it becomes visible.
    function playBoardCompletion(lines){
      completionPlaying=true;completionDigitVisible=true;completionLines=null;
      panel.querySelector('.device-close').click();
      game.querySelector('#r5Scene')?.classList.add('is-r5-reveal-waiting');
      const revealIndex=lines.findIndex(item=>item.logId==='r5_board_complete_07');
      showRoomDialog(lines.slice(0,revealIndex>=0?revealIndex:lines.length),()=>r5PlayDoorReveal(lines,false));
    }
    function select(id){
      if(!valid())return;
      selected=selected===id?null:id;
      tray.querySelectorAll('[data-tile]').forEach(b=>{
        b.classList.toggle('selected',b.dataset.tile===selected);b.setAttribute('aria-pressed',String(b.dataset.tile===selected));
      });
      grid.classList.toggle('has-selection',!!selected);
      // Warm only this object's seven combinations, rather than loading all 49 on entry.
      if(selected&&typeof Image!=='undefined')Object.keys(R5_ART_COUNTER).forEach(counter=>{const image=new Image();image.src=r5CombinedImage(selected,counter);});
    }
    function drawSlots(){
      grid.innerHTML=R5_COUNTERS.map(([slot,counter])=>{
        const id=slot==='feather'?'rabbit':R5_ITEMS.find(([id])=>boardState.placed[id]===counter)?.[0];
        const name=id==='rabbit'?'ウサギ':R5_ITEMS.find(([item])=>item===id)?.[1];
        const locked=slot==='feather'||boardState.codeRevealed||completionPlaying;
        const label=id?(locked?name+'と'+counter+'の合体絵 配置済み':name+'と'+counter+'の合体絵 配置済み、押すと取り外す'):counter+'の絵の枠';
        return '<button type="button" class="r5-counter-slot '+(id?'filled':'available')+'" '+(slot==='feather'?'':'data-counter="'+counter+'"')+' aria-label="'+label+'" '+(locked?'disabled':'')+'>'+(id?'<img class="r5-combination-picture" src="'+r5CombinedImage(id,counter)+'" alt="" draggable="false">':r5CounterSketch(slot))+'</button>';
      }).join('');
      grid.classList.toggle('has-selection',!!selected);
      grid.querySelectorAll('[data-counter]').forEach(b=>b.onclick=()=>placedAt(b.dataset.counter)?removeFrom(b.dataset.counter):place(b.dataset.counter));
      o.querySelector('.r5-inlay-code').hidden=!boardState.codeRevealed||(completionPlaying&&!completionDigitVisible);
      panel.classList.toggle('is-complete',boardState.codeRevealed);
    }
    function drawTray(){
      tray.innerHTML=R5_ITEMS.map(([id,name])=>{
        if(!boardState.collected.includes(id))return '<span class="r5-tile-rest" aria-hidden="true"></span>';
        if(boardState.placed[id])return '<span class="r5-tile-rest is-used" aria-hidden="true"></span>';
        return '<button type="button" class="r5-inventory-tile" data-tile="'+id+'" aria-label="'+name+'のパネルを選ぶ" aria-pressed="false"><img class="r5-item-picture" src="images/background/room05/panels/'+id+'.webp" alt="" draggable="false"></button>';
      }).join('');
      tray.querySelectorAll('[data-tile]').forEach(b=>{
        const id=b.dataset.tile;
        b.onclick=()=>{if(ignoreClick===id){ignoreClick=null;return;}select(id);};
        b.onpointerdown=e=>{
          if(e.button!==0||drag)return;
          drag={button:b,id,pointerId:e.pointerId,x:e.clientX,y:e.clientY,moving:false,ghost:null};
          b.setPointerCapture?.(e.pointerId);
        };
        b.onpointermove=e=>{
          if(!drag||drag.pointerId!==e.pointerId)return;
          if(!drag.moving&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){
            drag.moving=true;
            if(selected!==id)select(id);
            drag.ghost=b.cloneNode(true);drag.ghost.removeAttribute('data-tile');drag.ghost.removeAttribute('aria-pressed');
            drag.ghost.setAttribute('aria-hidden','true');drag.ghost.tabIndex=-1;drag.ghost.className='r5-drag-ghost';panel.append(drag.ghost);b.classList.add('is-dragging');
          }
          if(drag.ghost){
            // Pointer coordinates are physical; the game's fixed 960x540 canvas is scaled.
            const bounds=panel.getBoundingClientRect(),scale=panel.offsetWidth/bounds.width;
            drag.ghost.style.left=(e.clientX-bounds.left)*scale+'px';drag.ghost.style.top=(e.clientY-bounds.top)*scale+'px';
            const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-counter]');
            grid.querySelectorAll('[data-counter]').forEach(s=>s.classList.toggle('is-over',s===target&&!s.disabled));
          }
        };
        b.onpointerup=e=>{
          if(!drag||drag.pointerId!==e.pointerId)return;
          const moved=drag.moving;stopDrag();
          if(!moved)return;
          ignoreClick=id;setTimeout(()=>{if(ignoreClick===id)ignoreClick=null;},0);
          const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-counter]');
          if(target&&grid.contains(target)&&!target.disabled)place(target.dataset.counter);
        };
        b.onpointercancel=()=>stopDrag();
        b.onlostpointercapture=()=>{if(drag?.button===b)stopDrag();};
      });
    }
    const placedAt=counter=>R5_ITEMS.find(([id])=>boardState.placed[id]===counter)?.[0];
    function removeFrom(counter){
      if(!valid()||completionPlaying||boardState.codeRevealed)return;
      const id=placedAt(counter);
      if(!id)return;
      delete boardState.placed[id];selected=null;saveGame();
      drawSlots();drawTray();r5RefreshWall();
      feedback.textContent='パネルを手元に戻した。配置を考え直そう。';
      tray.querySelector('[data-tile="'+id+'"]')?.focus({preventScroll:true});
    }
    function place(counter){
      if(!valid()||completionPlaying||boardState.codeRevealed||!R5_ART_COUNTER[counter]||placedAt(counter))return;
      if(!selected){
        feedback.textContent='手元のパネルを選んでください。';return;
      }
      const id=selected;
      if(!boardState.collected.includes(id)||boardState.placed[id])return;
      const before=r5PlacedCount(),butterflyLast=id==='butterfly'&&before===6;
      if(!reduced()){
        const tile=tray.querySelector('[data-tile="'+id+'"]'),slot=grid.querySelector('[data-counter="'+counter+'"]');
        if(tile&&slot&&tile.animate){
          const base=panel.getBoundingClientRect(),from=tile.getBoundingClientRect(),to=slot.getBoundingClientRect(),scale=panel.offsetWidth/base.width;
          const ghost=document.createElement('span');ghost.className='r5-drag-ghost';ghost.setAttribute('aria-hidden','true');ghost.append(tile.querySelector('img').cloneNode());panel.append(ghost);
          const animation=ghost.animate([
            {left:(from.x+from.width/2-base.x)*scale+'px',top:(from.y+from.height/2-base.y)*scale+'px',width:from.width*scale+'px',height:from.height*scale+'px'},
            {left:(to.x+to.width/2-base.x)*scale+'px',top:(to.y+to.height/2-base.y)*scale+'px',width:to.width*scale+'px',height:to.height*scale+'px',opacity:0}
          ],{duration:300,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
          animation.finished.then(()=>ghost.remove(),()=>ghost.remove());
        }
      }
      boardState.placed[id]=counter;selected=null;
      globalThis.GameAudio?.play?.("itemPlace");saveGame();
      drawSlots();drawTray();r5RefreshWall();
      const fitted=grid.querySelector('[data-counter="'+counter+'"]');
      if(!reduced())fitted?.animate?.([{filter:'brightness(1)',transform:'scale(.88)'},{filter:'brightness(1.25)',transform:'scale(1.03)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:380,easing:'ease-out'});
      if(r5PlacedCount()===7){
        const allCorrect=R5_ITEMS.every(([item])=>boardState.placed[item]===R5_TARGET[item]);
        if(allCorrect){
          if(butterflyLast)[line('r5_butterfly_hint_07','主人公','……本当に一頭なんですね。'),line('r5_butterfly_hint_08','ハナ','覚えたね。')].forEach(recordLog);
          r5CompleteBoard(playBoardCompletion);drawSlots();r5RefreshWall();
        }else{
          // Keep all seven guesses in place. A filled frame can be pressed to
          // return just that panel, so players only need to revise their choices.
          say([line('r5_board_retry_01','ト書き','七枚そろったが、盤に変化は起きなかった。パネルは配置したまま残っている。'),line('r5_board_retry_02','主人公','……どこか違うみたいですね。枠を押して外し、並べ直してみましょう。')]);
        }
      }else if(before===0){
        recordLog(line('r5_place_first_01','ト書き','パネルが淡く光る。丸枠へ吸い込まれるように重なり、二つの絵が一つの合体絵へ切り替わる。'));
        say([line('r5_place_first_02','主人公','……はまりましたね。'),line('r5_place_first_03','ハナ','うん。ほかのも置いてみよう。')]);
      }else{
        say([line('r5_fit_'+id,'ト書き','――コトッ。')]);
      }
      r5ButterflyHintIfNeeded(say);
      const next=tray.querySelector('[data-tile]')||grid.querySelector('.r5-counter-slot.filled:not(:disabled)')||panel.querySelector('.device-close');next?.focus({preventScroll:true});
    }
    const help=panel.querySelector('.r5-board-help'),note=panel.querySelector('.r5-help-note');
    help.onclick=()=>{note.hidden=!note.hidden;help.setAttribute('aria-expanded',String(!note.hidden));};
    drawSlots();drawTray();
    activateDeviceModal(o,'r5Board',tray.querySelector('[data-tile]')||panel.querySelector('.device-close'),()=>{
      const doorLines=completionPlaying?completionLines:null;
      const showMissedDigits=completionPlaying&&!completionDigitVisible;
      cleanup();if(currentScene==='room05'&&room5State===boardState){
        renderR5();
        if(doorLines)r5PlayDoorReveal(doorLines,showMissedDigits);
        else document.getElementById('r5Board')?.focus({preventScroll:true});
      }
    });
  }

  function r5PlayDoorReveal(lines,showMissedDigits){
    const scene=game.querySelector('#r5Scene'),state=room5State;
    if(!scene||!state.codeRevealed||state.doorUnlocked)return;
    const effect=document.createElement('div');effect.className='r5-door-reveal';
    effect.innerHTML='<svg class="r5-door-reveal-light" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M 310 260 Q 570 165 898 360" /></svg>';
    scene.classList.remove('is-r5-reveal-waiting');
    scene.append(effect);scene.classList.add('is-r5-revealing');
    // The dialogue can grow without shifting the door effect's entry point.
    // Starting early repeats the clue/digits; otherwise start at the keypad reveal.
    const entryId=showMissedDigits?'r5_board_complete_04':'r5_board_complete_07';
    const entryIndex=lines.findIndex(item=>item.logId===entryId);
    showRoomDialog(lines.slice(entryIndex>=0?entryIndex:0),()=>{
      effect.remove();scene.classList.remove('is-r5-revealing');
      if(scene.isConnected)document.getElementById('r5Keypad')?.focus({preventScroll:true});
    });
  }

  function r5ButterflyHintIfNeeded(inline){
    if(room5State.butterflyHintSeen||r5PlacedCount()!==6||room5State.placed.butterfly)return;
    const remaining=R5_ITEMS.filter(([id])=>room5State.collected.includes(id)&&!room5State.placed[id]);
    if(remaining.length!==1||remaining[0][0]!=="butterfly")return;
    room5State.butterflyHintSeen=true;saveGame();
    const lines=[
      line("r5_butterfly_hint_01","主人公","……残っているのは、これだけ。"),
      line("r5_butterfly_hint_02","ト書き","蝶のパネルを見る。"),
      line("r5_butterfly_hint_03","主人公","蝶って……一頭って数えるんでしょうか。"),
      line("r5_butterfly_hint_04","ト書き","少し迷う。"),
      line("r5_butterfly_hint_05","主人公","試してみます。")
    ];
    if(inline){lines.forEach(recordLog);inline([lines[2],lines[4]],false);}else showRoomDialog(lines);
  }

  function r5CompleteBoard(inline){
    room5State.codeRevealed=true;saveGame();GameAudio.play("answerCorrect");
    const lines=[
      line("r5_board_complete_01","ト書き","最後のパネルが丸枠にはまった。――カチッ。"),
      line("r5_board_complete_fitted","主人公","……全部、はまった"),
      line("r5_board_complete_02","ト書き","八つの絵が一斉に淡く光る。"),
      line("r5_board_complete_03","主人公","……あ"),
      line("r5_board_complete_04","ト書き","八つの絵を縁取る細い線が、中央へ集まっていく。"),
      line("r5_board_complete_05","ト書き","光の中に四つの数字が浮かび上がった。"),
      line("r5_board_complete_digits","システム","8194"),
      line("r5_board_complete_06","主人公","8194……"),
      line("r5_board_complete_realize","主人公","……なるほど、こういう仕組みだったんですね"),
      line("r5_board_complete_07","ト書き","正面の扉に、四桁のテンキーが現れる。"),
      line("r5_board_complete_08","主人公","これで、先に進めそうですね"),
      line("r5_board_complete_09","ハナ","うん、そうだね")
    ];
    if(inline)inline(lines);else showRoomDialog(lines,renderR5);
  }

  function r5Keypad(){
    if(!room5State.codeRevealed||room5State.doorUnlocked)return;
    const o=document.createElement("div");o.className="device-overlay late-overlay";
    o.innerHTML='<section class="late-panel r5-keypad-panel"><button class="device-close" aria-label="閉じる">×</button><h2>扉のテンキー</h2>'+
      '<div class="r5-keypad-display" id="r5KeypadDisplay" role="status" aria-label="入力した数字">----</div><div class="r5-keypad-grid" role="group" aria-label="数字を入力する">'+
      [1,2,3,4,5,6,7,8,9].map(n=>'<button type="button" data-digit="'+n+'">'+n+'</button>').join("")+
      '<button type="button" data-key="clear" aria-label="入力を消去する">C</button><button type="button" data-digit="0">0</button><button type="button" data-key="enter">決定</button></div><p id="r5KeypadFeedback" role="status" aria-live="polite"></p></section>';
    game.appendChild(o);activateDeviceModal(o,"r5Keypad",o.querySelector('[data-digit="1"]'));
    let value="";
    const display=o.querySelector("#r5KeypadDisplay"),fb=o.querySelector("#r5KeypadFeedback");
    const draw=()=>display.textContent=(value+"----").slice(0,4);
    o.querySelectorAll("[data-digit]").forEach(b=>b.onclick=()=>{if(value.length<4){value+=b.dataset.digit;draw()}});
    o.querySelector('[data-key="clear"]').onclick=()=>{value="";fb.textContent="";draw()};
    o.querySelector('[data-key="enter"]').onclick=()=>{
      if(value!=="8194"){if(value.length===4)globalThis.GameAudio?.play?.("answerIncorrect");fb.textContent="……違う。";value="";draw();return}
      globalThis.GameAudio?.play?.("answerCorrect");
      o.remove();room5State.doorUnlocked=true;saveGame();
      showRoomDialog([
        line("r5_keypad_ok_01","ト書き","――ピッ。"),
        line("r5_keypad_ok_02","ト書き","――カチッ。"),
        line("r5_keypad_ok_03","ト書き","扉のロックが外れる。")
      ],renderR5);
    };
    draw();
  }

  function r5RabbitMemoryStart(){
    if(!room5State.doorUnlocked||room5State.memorySeen)return;
    showRoomDialog([
      line("r5_rabbit_01","主人公","……まだ、気になる。"),
      line("r5_rabbit_02","ト書き","開いた扉へ向かいかけ、壁のパネルを振り返る。\nあの不格好な耳の形が、どうしても目に残った。"),
      line("r5_rabbit_03","主人公","この絵……どこかで見たような気がします。"),
      line("r5_rabbit_04","ト書き","思い出そうとしても、何も浮かんでこない。\n確かめるように近づき、絵へそっと指を伸ばす。"),
      line("r5_memory_paper","ト書き","触れた瞬間、指先に紙のざらついた感触が伝わった。\n目の前の絵が、白い紙の上の線と重なっていく。"),
      line("r5_memory_fridge","ト書き","遠くで冷蔵庫の低い音。――ブゥン……。"),
      line("r5_memory_dishes","ト書き","食器の触れ合う小さな音。"),
      line("r5_final_humming","ト書き","そして、聞き覚えのある女性の鼻歌。"),
      line("r5_memory_light","ト書き","視界がゆっくりと明るくなっていく。")
    ],r5Memory);
  }

  const R5_MEMORY_LINES=[
    line("r5m001","ト書き","気がつくと、僕はダイニングテーブルの前に座っていた。まだ段ボールの残る部屋。壁際には、開封されたばかりの家具。床には、片付け途中の荷物がいくつも置かれている。引っ越してきて、まだそれほど経っていない頃だ。"),
    line("r5m002","ト書き","僕の目の前には、一枚の紙が置かれていた。そこには――妙に耳の長い、謎の生き物が描かれている。"),
    line("r5m003","主人公","……これ、何？"),
    line("r5m004","ト書き","向かいに座っていた彼女が、きょとんとした顔をする。"),
    line("r5m005","彼女","ウサギ。"),
    line("r5m006","主人公","…………。"),
    line("r5m007","彼女","なに、その間。"),
    line("r5m008","主人公","いや……クマかと思った。"),
    line("r5m009","彼女","どう見てもウサギでしょ！"),
    line("r5m010","主人公","クマにしては耳が長いなって。"),
    line("r5m011","彼女","だからウサギだってば！"),
    line("r5m012","主人公","なるほど……。"),
    line("r5m013","彼女","その『なるほど』絶対納得してないでしょ。"),
    line("r5m014","ト書き","僕はもう一度、紙を見る。言われてみれば、ウサギに――"),
    line("r5m015","主人公","……見えなくもない、かな。"),
    line("r5m016","彼女","ほら！"),
    line("r5m017","主人公","ギリギリね。"),
    line("r5m018","彼女","もういい！"),
    line("r5m019","ト書き","彼女は紙を取り返そうと手を伸ばす。僕は少しだけ紙を持ち上げて、それを避けた。"),
    line("r5m020","主人公","で、なんで急にウサギ？"),
    line("r5m021","彼女","問題。"),
    line("r5m022","主人公","問題？"),
    line("r5m023","彼女","そう。"),
    line("r5m024","ト書き","彼女は楽しそうに笑う。"),
    line("r5m025","彼女","私が作った初めての謎解きなの！！"),
    line("r5m026","主人公","自分で作ったの？"),
    line("r5m027","彼女","そう！ ねえ、解いてみて。"),
    line("r5m028","主人公","……謎解きか。"),
    line("r5m029","彼女","自信作なんだ～"),
    line("r5m030","主人公","……これ一枚だけ？"),
    line("r5m031","彼女","そうだよ。ちゃんと問題文を読んでね！"),
    line("r5m032","主人公","解く方専門だと思ってた。"),
    line("r5m033","彼女","作る方も好きだよ！"),
    line("r5m034","ト書き","彼女はテーブルの横に置かれていたノートを取る。開かれたページには、数字、矢印、丸や四角。途中で消された文章。意味の分からない図。そして、その隅には別の謎の生き物が描かれていた。"),
    line("r5m035","主人公","……これは？"),
    line("r5m036","彼女","カニ。"),
    line("r5m037","主人公","…………。"),
    line("r5m038","彼女","その間やめて！"),
    line("r5m039","ト書き","僕は思わず笑った。"),
    line("r5m040","彼女","笑ったなー？"),
    line("r5m041","主人公","いや、だって……。"),
    line("r5m042","彼女","じゃあ自分で描いてみてよ！"),
    line("r5m043","主人公","……いいよ。"),
    line("r5m044","ト書き","僕は謎の生物の横にカニの絵を描いた。絵を描くのは好きだ。"),
    line("r5m045","彼女","ずるい。"),
    line("r5m046","ト書き","僕の描いたカニを見た彼女は、ほほを膨らませながらノートを閉じる。"),
    line("r5m047","主人公","でも、意外だな。"),
    line("r5m048","彼女","何が？"),
    line("r5m049","主人公","謎解きが好きなのは知ってたけど、作るのも好きだったんだ。"),
    line("r5m050","彼女","あー。"),
    line("r5m051","ト書き","少しだけ考えてから、彼女は言った。"),
    line("r5m052","彼女","作る方が楽しいかも。"),
    line("r5m053","主人公","そうだったの？"),
    line("r5m054","彼女","だって。"),
    line("r5m055","ト書き","彼女は、さっきまで怒っていたのが嘘みたいに笑う。"),
    line("r5m056","彼女","解いた人が「あっ！」ってなる瞬間見られるじゃん。"),
    line("r5m057","主人公","……それが楽しいの？"),
    line("r5m058","彼女","うん。"),
    line("r5m059","彼女","自分だけ分かってて、相手が悩んでるの見るのも楽しいし。"),
    line("r5m060","主人公","性格悪いな。"),
    line("r5m061","彼女","そこは言わなくていいの。"),
    line("r5m062","主人公","でも、作るの難しくなかった？"),
    line("r5m063","彼女","難しいよ。"),
    line("r5m064","主人公","頑張ったんだ。"),
    line("r5m065","彼女","楽しいから。"),
    line("r5m066","主人公","……先輩らしいな。"),
    line("r5m067","彼女","また先輩って言った。"),
    line("r5m068","主人公","あ。"),
    line("r5m069","彼女","もう一緒に住んでるんだからさ。"),
    line("r5m070","主人公","つい、癖でさ……。"),
    line("r5m071","彼女","やっと敬語も抜けてきたのに、いつまで先輩って呼ぶの？"),
    line("r5m072","主人公","……。"),
    line("r5m073","彼女","名前で呼んでくれてもいいのに。"),
    line("r5m074","主人公","それは……。"),
    line("r5m075","彼女","ほら、また困ってる。"),
    line("r5m076","主人公","急に言われても無理だよ。"),
    line("r5m077","彼女","別に急じゃないけど。"),
    line("r5m078","主人公","……そのうち。"),
    line("r5m079","彼女","はいはい。"),
    line("r5m080","ト書き","彼女は少し呆れたように笑う。それから、テーブルの上の紙を指で軽く叩いた。"),
    line("r5m081","彼女","じゃ、まずこれ。"),
    line("r5m082","主人公","今から？"),
    line("r5m083","彼女","当然。"),
    line("r5m084","主人公","お腹すいてない？"),
    line("r5m085","彼女","先に食べるね。"),
    line("r5m086","主人公","え。"),
    line("r5m087","彼女","冷める前に解いてね。"),
    line("r5m088","主人公","解けるまで食べられないの？"),
    line("r5m089","彼女","頑張れ。"),
    line("r5m090","主人公","怒らせたかな……。"),
    line("r5m091","ト書き","彼女は声を上げて笑った。その笑い声を聞きながら、僕はもう一度、紙を見る。下手なウサギ。意味の分からない数字。妙に楽しそうな彼女。"),
    line("r5m092","ト書き","――こんな人だったんだ。知っているつもりだった。長い間、一緒にいた。それでも。一緒に暮らして初めて知ることが、まだこんなにあった。"),

    line("r5m100","ト書き","一緒に暮らし始めてから、分かったことがある。まず――朝が弱い。"),
    line("r5m101","ト書き","目覚ましの音で目を覚ます。隣を見る。彼女はいない。リビングへ向かうと、ソファで彼女が丸くなって眠っていた。"),
    line("r5m102","主人公","何してるの？"),
    line("r5m103","彼女","……起きてる。"),
    line("r5m104","主人公","寝てるじゃん。"),
    line("r5m105","彼女","起きたよ……。"),
    line("r5m106","主人公","じゃあなんでソファで寝てるの？"),
    line("r5m107","彼女","ベッドからは……起きた。"),
    line("r5m108","主人公","そういう問題？"),
    line("r5m109","彼女","あと五分……。"),
    line("r5m110","主人公","それ、ベッドで言うやつだから。"),

    line("r5m120","ト書き","料理は、意外と得意だった。ただし――"),
    line("r5m121","主人公","今、何入れた？"),
    line("r5m122","彼女","醤油。"),
    line("r5m123","主人公","どのくらい？"),
    line("r5m124","彼女","これくらい。"),
    line("r5m125","主人公","“これくらい”って。"),
    line("r5m126","彼女","見たら分かるでしょ。"),
    line("r5m127","主人公","分からないから聞いてるんだけど。"),
    line("r5m128","ト書き","彼女は鍋を一度味見する。"),
    line("r5m129","彼女","……ちょっと薄い。"),
    line("r5m130","ト書き","さらに醤油を入れる。"),
    line("r5m131","主人公","量らないの？"),
    line("r5m132","彼女","料理なんて感覚だよ。"),
    line("r5m133","主人公","レシピは？"),
    line("r5m134","彼女","見た。"),
    line("r5m135","主人公","過去形なんだ。"),
    line("r5m136","彼女","大体覚えたから。"),
    line("r5m137","主人公","怖いな……。"),
    line("r5m138","彼女","でも美味しいでしょ？"),
    line("r5m139","主人公","……美味しい。"),
    line("r5m140","彼女","ほら。"),
    line("r5m141","ト書き","悔しいけど、美味しい。"),

    line("r5m150","ト書き","新しく買った家電が届いた日。箱を開けた彼女は、説明書を横に置いた。"),
    line("r5m151","主人公","読まないの？"),
    line("r5m152","彼女","大丈夫。"),
    line("r5m153","主人公","何が？"),
    line("r5m154","彼女","こういうのは触れば分かるから。"),
    line("r5m155","ト書き","数分後。"),
    line("r5m156","彼女","……ねえ。"),
    line("r5m157","主人公","何？"),
    line("r5m158","彼女","これ、どうやるの？"),
    line("r5m159","主人公","説明書。"),
    line("r5m160","彼女","どこ？"),
    line("r5m161","主人公","さっき自分で横に置いたでしょ。"),
    line("r5m162","彼女","あった。"),
    line("r5m163","主人公","最初から読めばいいのに。"),
    line("r5m164","彼女","説明書って長いじゃん。"),
    line("r5m165","主人公","必要だから長いんだよ。"),
    line("r5m166","彼女","じゃあ読んで。"),
    line("r5m167","主人公","僕が？"),
    line("r5m168","彼女","得意でしょ？"),
    line("r5m169","主人公","そういう問題じゃ……"),
    line("r5m170","ト書き","気がつけば、僕が設定をしていた。彼女は隣で楽しそうに画面を覗き込んでいる。"),
    line("r5m171","主人公","自分でも覚えてよ。"),
    line("r5m172","彼女","次から覚える。"),
    line("r5m173","主人公","絶対覚えないやつ。"),
    line("r5m174","彼女","失礼だなー。"),

    line("r5m180","ト書き","予定のない休日。昼過ぎ。僕はソファで本を読んでいた。"),
    line("r5m181","彼女","ねえ。"),
    line("r5m182","主人公","ん？"),
    line("r5m183","彼女","出かけよ。"),
    line("r5m184","主人公","どこに？"),
    line("r5m185","彼女","まだ決めてない。"),
    line("r5m186","主人公","じゃあなんで出かけるの。"),
    line("r5m187","彼女","天気いいから。"),
    line("r5m188","主人公","理由それだけ？"),
    line("r5m189","彼女","十分でしょ。"),
    line("r5m190","主人公","どこ行く？"),
    line("r5m191","彼女","外に出てから考える。"),
    line("r5m192","主人公","行き当たりばったりだな。"),
    line("r5m193","彼女","楽しいよ？"),
    line("r5m194","主人公","……まあ、いいけど。"),
    line("r5m195","彼女","やった。"),
    line("r5m196","ト書き","結局その日は、近所を歩いただけだった。入ったことのない店に寄って。知らない道を通って。公園で缶ジュースを飲んだ。"),
    line("r5m197","彼女","今日楽しかったね。"),
    line("r5m198","ト書き","何をしたわけでもない。それでも彼女は満足そうだった。"),

    line("r5m200","ト書き","彼女は、妙なところによく気がついた。ある日、仕事から帰った夜。"),
    line("r5m201","主人公","ただいま。"),
    line("r5m202","彼女","おかえり。"),
    line("r5m203","ト書き","いつも通りのつもりだった。靴を脱いで、鞄を置いて、部屋に入る。"),
    line("r5m204","彼女","今日さ。"),
    line("r5m205","主人公","ん？"),
    line("r5m206","彼女","ご飯食べたら散歩しよ。"),
    line("r5m207","主人公","今日？"),
    line("r5m208","彼女","うん。"),
    line("r5m209","主人公","なんで？"),
    line("r5m210","彼女","なんとなく。"),
    line("r5m211","主人公","昼も出かけたんじゃなかった？"),
    line("r5m212","彼女","いいじゃん。"),
    line("r5m213","主人公","まあ……いいけど。"),
    line("r5m214","ト書き","夕食を終えて、二人で外へ出た。彼女は何も聞かなかった。仕事で何があったのか。どうして疲れているのか。何も聞かずに、隣を歩いている。"),
    line("r5m215","主人公","……僕、そんなに分かりやすかった？"),
    line("r5m216","彼女","何が？"),
    line("r5m217","主人公","今日。"),
    line("r5m218","彼女","別に。"),
    line("r5m219","主人公","じゃあなんで散歩？"),
    line("r5m220","ト書き","彼女は少しだけ笑った。"),
    line("r5m221","彼女","毎日見てるから。"),
    line("r5m222","主人公","……それだけ？"),
    line("r5m223","彼女","それだけ。"),
    line("r5m224","ト書き","それ以上は何も言わなかった。でも、その日は少しだけ楽になっていた。"),
    line("r5m225","ト書き","一緒に暮らすまで知らなかった。朝が弱いこと。料理は全部感覚でやること。説明書を読まないこと。予定がなくても外へ出たがること。そして、僕が何も言わなくても気づくこと。"),
    line("r5m226","ト書き","知っているつもりだった。だけど――彼女のことを知るのは、まだ途中だった。"),

    line("r5m230","ト書き","それからしばらくして。彼女の作る謎は、少しずつ凝ったものになっていった。ある日の夜。夕食を終えると、彼女が棚から大きめの台紙を取り出した。"),
    line("r5m231","主人公","また作ったの？"),
    line("r5m232","彼女","新作！"),
    line("r5m233","主人公","今日はずいぶん本格的だな。"),
    line("r5m234","彼女","今回は頑張ったよ。"),
    line("r5m235","ト書き","テーブルの上には、八枚のカード。うさぎ、鏡、魚、蝶、花、イカ、椅子、大砲。どれも彼女が描いたものらしい。"),
    line("r5m236","主人公","……このウサギ、まだ使うんだ。"),
    line("r5m237","彼女","お気に入りだから。"),
    line("r5m238","主人公","そうなんだ……。"),
    line("r5m239","彼女","その顔やめて。"),
    line("r5m240","ト書き","台紙にも、いくつかの絵が描かれている。中央には短い問題文。"),
    line("r5m241","システム","描かれたものを正しく数え、あるべき場所へ導け。"),
    line("r5m242","主人公","数え方、か。"),
    line("r5m243","彼女","それ以上はノーヒント。"),
    line("r5m244","主人公","まだ聞いてないよ。"),
    line("r5m245","彼女","聞きそうだったから。"),
    line("r5m246","ト書き","カードを一枚ずつ眺める。数え方。描かれた絵。台紙にある別の絵。しばらく考えて――"),
    line("r5m247","主人公","……なるほど。"),
    line("r5m248","ト書き","一枚を置く。続けてもう一枚。少しずつ、置くべき場所が分かってくる。彼女は向かい側から、黙ってこちらを見ていた。"),
    line("r5m249","主人公","……その顔やめて。"),
    line("r5m250","彼女","何も言ってないよ。"),
    line("r5m251","主人公","僕が悩んでるの楽しんでるでしょ。"),
    line("r5m252","彼女","ちょっとだけ。"),
    line("r5m253","主人公","やっぱり。"),
    line("r5m254","ト書き","最後に残ったカードを見る。蝶。"),
    line("r5m255","主人公","……蝶って、こう数えるんだ。"),
    line("r5m256","彼女","私も作るまで知らなかった。"),
    line("r5m257","主人公","知らなかったんだ。"),
    line("r5m258","彼女","調べた。"),
    line("r5m259","主人公","そこまでして作ったの？"),
    line("r5m260","彼女","楽しいから。"),
    line("r5m261","ト書き","最後の一枚を置く。すると、今まで意味のなかった模様が一つにつながった。"),
    line("r5m262","主人公","……あ。"),
    line("r5m263","彼女","……！"),
    line("r5m264","主人公","これ、数字になってる。"),
    line("r5m265","彼女","正解！"),
    line("r5m266","主人公","結構すごいな、これ。"),
    line("r5m267","彼女","でしょ！"),
    line("r5m268","主人公","作るの大変だったんじゃない？"),
    line("r5m269","彼女","大変だったよ。"),
    line("r5m270","主人公","何回か失敗した？"),
    line("r5m271","彼女","……いっぱい。"),
    line("r5m272","主人公","だろうね。"),
    line("r5m273","彼女","でも。"),
    line("r5m274","ト書き","彼女は嬉しそうに笑う。"),
    line("r5m275","彼女","今、『あっ』ってなったでしょ？"),
    line("r5m276","主人公","なった。"),
    line("r5m277","彼女","じゃあ成功。"),
    line("r5m278","主人公","やっぱりそれが見たいんだ。"),
    line("r5m279","彼女","うん。"),
    line("r5m280","ト書き","しばらく完成した謎を眺めたあと、彼女は部屋を見回した。"),
    line("r5m281","彼女","次はさ。"),
    line("r5m282","主人公","まだ作るの？"),
    line("r5m283","彼女","紙だけじゃなくて、もっと大きいの作りたい。"),
    line("r5m284","主人公","大きいの？"),
    line("r5m285","彼女","この部屋全部使ったり。"),
    line("r5m286","主人公","部屋全部？"),
    line("r5m287","彼女","棚にヒント隠したり、物を調べたら問題が出たり。"),
    line("r5m288","主人公","脱出ゲームみたいな？"),
    line("r5m289","彼女","そう！"),
    line("r5m290","ト書き","目を輝かせる。"),
    line("r5m291","彼女","全部自分で作れたら絶対楽しいよ。"),
    line("r5m292","主人公","で、解くのは？"),
    line("r5m293","彼女","君。"),
    line("r5m294","主人公","やっぱり。"),
    line("r5m295","彼女","一番最初に解かせてあげる。"),
    line("r5m296","主人公","実験台じゃなくて？"),
    line("r5m297","彼女","テストプレイヤー。"),
    line("r5m298","主人公","言い方変えただけじゃん。"),
    line("r5m299","ト書き","彼女は楽しそうに笑った。彼女が謎を作る。僕がそれを解く。"),
    line("r5m300","ト書き","それが僕たちの日常だった。")
  ];

  function r5Memory(){
    showRoomDialog(R5_MEMORY_LINES,()=>{
      showRoomDialog([
        line("r5_after_01","ト書き","視界が、ゆっくりと元の部屋へ戻っていく。冷蔵庫の音も。食器の音も。彼女の笑い声も。少しずつ遠ざかっていく。"),
        line("r5_after_02","ト書き","気がつくと、僕はまたダイニングテーブルの前に立っていた。"),
        line("r5_after_03","ト書き","手元を見る。そこには――記憶の中で彼女が描いていたものと、まったく同じウサギの絵。妙に長い耳。少し崩れた輪郭。見間違えるはずがない。"),
        line("r5_after_04","主人公","……ハナさん。"),
        line("r5_after_05","ハナ","ん？"),
        line("r5_after_06","主人公","この絵って、ハナさんが描いたんですか？"),
        line("r5_after_reply_01","ト書き","ハナさんは、僕の手元を見た。"),
        line("r5_after_reply_02","ハナ","……その絵のこと、思い出したんだね。"),
        line("r5_after_reply_03","主人公","はい。記憶の中に、同じものが出てきたんです。"),
        line("r5_after_reply_04","ハナ","そっか。"),
        line("r5_after_reply_05","ト書き","ハナさんの口元が、少しだけ緩んだ。"),
        line("r5_after_reply_06","主人公","……ハナさん？"),
        line("r5_after_reply_07","ハナ","ごめんね。\n今は、まだ話せないの。"),
        line("r5_after_reply_08","ト書き","また、答えてはもらえなかった。"),
        line("r5_after_reply_09","ト書き","それでも、絵を見たときのハナさんの表情だけが、妙に心に残った。"),
        line("r5_after_reply_10","主人公","……わかりました。"),
        line("r5_after_reply_11","ト書き","もう一度、手元の絵を見る。"),
        line("r5_after_reply_12","ト書き","あの人が描いたものを、ハナさんも知っている。\nそう思うと、ほかにも確かめたいことが浮かんできた。")
      ],()=>{
        room5State.memorySeen=true;room5State.completed=true;saveGame();renderR5();
      });
    });
  }

  // ---------- Room 6 ----------
  window.room6State=window.room6State;
  const R6_INITIAL=[
    "WWGEWWWW","WGEEWGGE","WWGWGWEG","WWWWWWWE",
    "WWWWGWEW","WWWWGWEG","WGGGWWGW","WGEWWWWW"
  ].join("");
  const r6Valid=id=>typeof id==="string"&&/^[A-H][1-8]$/.test(id);
  const r6Index=id=>(Number(id[1])-1)*8+id.charCodeAt(0)-65;
  const r6Color=value=>({W:"white",G:"black",E:"green"})[value];
  function r6Place(board,id,color){
    if(!r6Valid(id)||board[r6Index(id)]!=="E")return null;
    const x=id.charCodeAt(0)-65,y=Number(id[1])-1,other=color==="W"?"G":"W",flips=[];
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      if(!dx&&!dy)continue;
      let xx=x+dx,yy=y+dy;const ray=[];
      while(xx>=0&&xx<8&&yy>=0&&yy<8&&board[yy*8+xx]===other){ray.push(yy*8+xx);xx+=dx;yy+=dy}
      if(ray.length&&xx>=0&&xx<8&&yy>=0&&yy<8&&board[yy*8+xx]===color)flips.push(...ray);
    }
    if(!flips.length)return null;
    const next=board.slice();next[r6Index(id)]=color;flips.forEach(i=>next[i]=color);return next;
  }
  function r6Replay(moves){
    let board=R6_INITIAL.split("");const accepted=[];
    for(const raw of moves.slice(0,9)){
      const id=typeof raw==="string"?raw:raw?.id,color=accepted.length%2===0?"W":"G";
      const next=r6Place(board,id,color);if(!next)break;
      board=next;accepted.push({id,color});
    }
    return {board,moves:accepted};
  }
  function r6WinningRoute(board,turn){
    if(turn===9)return board.every(c=>c==='W')?[]:null;
    for(let i=0;i<64;i++){
      if(board[i]!=='E')continue;
      const id=String.fromCharCode(65+i%8)+(Math.floor(i/8)+1),next=r6Place(board,id,turn%2===0?'W':'G');
      if(!next)continue;
      const rest=r6WinningRoute(next,turn+1);
      if(rest!==null)return [id,...rest];
    }
    return null;
  }
  // Collect every next move that belongs to at least one complete winning route.
  // Memoizing positions avoids repeatedly exploring equivalent branches.
  const r6CandidateCache=new Map();
  function r6WinningCandidates(board,turn){
    if(turn>=6)return [];
    const cacheKey=turn+'|'+board.join('');
    if(r6CandidateCache.has(cacheKey))return r6CandidateCache.get(cacheKey);
    const memo=new Map();
    function canWin(position,step){
      if(step===9)return position.every(value=>value==='W');
      const key=step+'|'+position.join('');
      if(memo.has(key))return memo.get(key);
      const color=step%2===0?'W':'G';
      for(let i=0;i<64;i++){
        if(position[i]!=='E')continue;
        const id=String.fromCharCode(65+i%8)+(Math.floor(i/8)+1);
        const next=r6Place(position,id,color);
        if(next&&canWin(next,step+1)){memo.set(key,true);return true}
      }
      memo.set(key,false);return false;
    }
    const color=turn%2===0?'W':'G',candidates=[];
    for(let i=0;i<64;i++){
      if(board[i]!=='E')continue;
      const id=String.fromCharCode(65+i%8)+(Math.floor(i/8)+1);
      const next=r6Place(board,id,color);
      if(next&&canWin(next,turn+1))candidates.push(id);
    }
    r6CandidateCache.set(cacheKey,candidates);
    return candidates;
  }
  function normalizeR6(saved){
    const s=saved&&typeof saved==="object"?saved:{},visited=[...new Set(["A8",...(Array.isArray(s.visited)?s.visited:[]).filter(r6Valid)])];
    const current=r6Valid(s.current)?s.current:"A8";if(!visited.includes(current))visited.push(current);
    const replay=r6Replay(Array.isArray(s.moves)?s.moves:[]);
    return {visited,current,board:replay.board,moves:replay.moves,
      edges:Array.isArray(s.edges)?s.edges.filter(e=>Array.isArray(e)&&e.length===2&&e.every(r6Valid)&&r6Neighbor(...e)):[],
      seenColors:[...new Set([...(Array.isArray(s.seenColors)?s.seenColors:[]).filter(c=>["W","G","E"].includes(c)),...visited.map(id=>R6_INITIAL[r6Index(id)])])],
      greenSeen:visited.some(id=>R6_INITIAL[r6Index(id)]==="E"),interview4:!!s.interview4,mapEvent:!!s.mapEvent,
      mapOpen:s.mapOpen!==false,mapExpanded:!!s.mapExpanded,mapComplete:!!s.mapComplete,othelloKnown:!!s.othelloKnown,
      hintLevel:Math.min(3,Math.max(0,Math.floor(Number(s.hintLevel)||0))),
      hintCandidatesVisible:s.hintCandidatesVisible===true,
      testGuide:!!s.testGuide,resetUsed:!!s.resetUsed,
      memorySeen:!!s.memorySeen,completed:!!s.completed,introSeen:!!s.introSeen};
  }
  let r6Moving=false,r6TravelGeneration=0,r6Flipping=false,r6FlipGeneration=0,r6ExitRevealed=false;
  const r6Busy=()=>r6Moving||r6Flipping||!!game.querySelector('.room-dialog-overlay,.device-overlay,.gameplay-panel-overlay');
  const r6Objective=()=>room6State.completed?"第七の部屋へ進む":room6State.othelloKnown?"9手で最後の黒を消す":"扉をたどって、部屋の手がかりを探す";
  function r6SpecificHint(){
    const count=room6State.moves.length;
    if(count===9)return room6State.board.every(c=>c==='W')?'黒は全部消えたね。開いた扉へ進もう。':'UNDOで戻って、置く順番を変えてみよう。';
    if(count>=6)return '最後の3手は、候補の印が消えるよ。白と黒の手番と、ひっくり返る列を見ながら、置く順番を自分で考えてみてね。';
    const candidates=r6WinningCandidates(room6State.board,count);
    if(candidates.length)return '次に置ける候補に印をつけたよ。残り3手になると印は消えるから、そこからは自分で置く順番を考えてみてね。';
    if(!room6State.board.includes('G'))return '黒は全部消えたね。開いた扉へ進もう。';
    for(let back=1;back<=count;back++){
      const replay=r6Replay(room6State.moves.slice(0,count-back));
      if(r6WinningRoute(replay.board,replay.moves.length)!==null)return '今の盤面からは、9手で全部白にできないみたい。UNDOで'+back+'手戻してから、もう一度聞いてみて。';
    }
    return 'RESETで最初の盤面に戻してから、もう一度考えてみよう。';
  }
  function r6Hana(){
    if(r6Busy())return;
    if(room6State.completed){showRoomDialog([line('r6_hana_done','ハナ','開いた扉へ進もう。')]);return}
    window.HanaChoiceUI?.ensureStyle();
    const hints=[
      '白と黒は交互だよ。まずは白から置いてみて。',
      '今すぐ白を増やすだけじゃなくて、次に黒を置く場所も考えてみて。',
      '途中で置けなくなったら、一手戻ってみよう。別の場所から挟めるかもしれないよ。'
    ];
    const choices=room6State.othelloKnown?hints.slice(0,Math.min(3,room6State.hintLevel+1)).map((text,i)=>({id:'hint-'+(i+1),label:'ヒント'+(i+1),text,level:i+1})):
      [{id:'exploration',label:'探索について',text:'まだ通っていない扉を進んでみよう。部屋の様子をよく確かめてみて。'}];
    if(room6State.othelloKnown&&room6State.hintLevel>=3)choices.push({id:'next-move',label:'もっとヒント（地図に候補を表示）',specific:true});
    if(room6State.mapEvent)choices.push({id:'why-help',label:'手伝ってくれる理由'});
    choices.push({id:'cancel',label:'なんでもない'});
    const overlay=document.createElement('div');overlay.className='device-overlay hana-choice-overlay';
    overlay.innerHTML='<section class="menu-panel hana-choice-menu" aria-label="ハナに話しかける"><button type="button" class="device-close" aria-label="閉じる">×</button><p class="hana-choice-speaker">ハナ</p><h2>どうしたの？</h2><div class="hana-choice-list"></div></section>';
    game.appendChild(overlay);
    const list=overlay.querySelector('.hana-choice-list');
    for(const choice of choices){const button=document.createElement('button');button.type='button';button.className='hana-choice-button';button.dataset.r6Hint=choice.id;button.textContent=choice.label;list.appendChild(button)}
    const close=activateDeviceModal(overlay,'r6Hana',list.querySelector('button'));
    list.addEventListener('click',event=>{
      const button=event.target.closest('[data-r6-hint]');if(!button)return;
      const choice=choices.find(c=>c.id===button.dataset.r6Hint);if(!choice)return;
      close();if(choice.id==='cancel')return;
      if(choice.id==='why-help'){
        showRoomDialog([
          line('r6_hana_why_01','主人公','……ハナさん'),
          line('r6_hana_why_02','ハナ','なに？'),
          line('r6_hana_why_03','主人公','どうして、僕をここまで手伝ってくれるんですか'),
          line('r6_hana_why_04','ハナ','……君に、ちゃんと思い出してほしいから'),
          line('r6_hana_why_05','主人公','……そうですか'),
          line('r6_hana_why_06','ハナ','うん。だから、もう少し一緒に探そう'),
          line('r6_hana_why_07','主人公','……はい')
        ]);
        return;
      }
      if(choice.specific&&room6State.moves.length<6){
        room6State.hintCandidatesVisible=true;saveGame();renderR6();
      }
      showRoomDialog([line('r6_hint_'+choice.id+(choice.specific?'_'+room6State.moves.map(m=>m.id).join('-'):''),'ハナ',choice.specific?r6SpecificHint():choice.text)],()=>{
        if(choice.level){room6State.hintLevel=Math.max(room6State.hintLevel,choice.level);saveGame()}
      });
    });
  }
  function r6ShowTestGuide(){
    if(r6Busy()||!room6State.testGuide)return;
    const route=['D1','H4','D2','G5','G6','G3','C8','C2','H2'];
    const overlay=document.createElement('div');overlay.className='device-overlay r6-test-guide-overlay';
    overlay.innerHTML='<section class="menu-panel r6-test-guide" aria-label="オセロの解き方（テスト用）"><button type="button" class="device-close" aria-label="閉じる">×</button><h2>オセロの解き方（テスト用）</h2><div class="r6-guide-scroll"><p>まず6部屋以上を訪れて地図を受け取り、A1・H1・H8まで探索します。白・黒・緑の床を見つけると、オセロだと分かり全体地図が開きます。</p><p>最初の盤面から、下の順番で各部屋のレバーを倒します。途中まで操作済みならRESETで戻してください。地図から部屋を選んで移動できます。</p><table><thead><tr><th>手</th><th>部屋</th><th>色</th><th>レバー</th></tr></thead><tbody>'+route.map((id,i)=>'<tr><td>'+(i+1)+'</td><td>'+id+'</td><td>'+(i%2===0?'白':'黒')+'</td><td>'+(i%2===0?'左':'右')+'</td></tr>').join('')+'</tbody></table><p>9手目で全て白になり、H2の右側に次の扉が現れます。</p></div></section>';
    game.appendChild(overlay);activateDeviceModal(overlay,'r6TestGuide',overlay.querySelector('.device-close'));
  }
  window.showSixthRoom=function(savedState){
    GameAudio.stop("footsteps");
    r6TravelGeneration++;r6Moving=false;r6FlipGeneration++;r6Flipping=false;game.classList.remove('r6-map-revealing');
    Dialogue.stop();currentScene="room06";GameAudio.syncSceneMusic?.(currentScene);room6State=normalizeR6(savedState);r6ExitRevealed=room6State.completed;renderR6();saveGame();
    if(!room6State.introSeen){room6State.introSeen=true;saveGame();showRoomDialog([
      line("r6_intro_entry_01","ト書き","白い光が薄れ、足元に床の輪郭が戻ってきた。"),
      line("r6_intro_entry_02","ト書き","小さな部屋だった。床も壁も明るい色で、正面と右側に扉がある。"),
      line("r6_intro_01","ト書き","足元の床は白い。並んだ扉は、どれもよく似た形をしている。"),
      line("r6_intro_thought_01","主人公・心の声","……さっきの絵。",{thought:true}),
      line("r6_intro_thought_02","主人公・心の声","ハナさんは、あの絵のことを知っていた。",{thought:true}),
      line("r6_intro_glance_01","ト書き","ハナの方を見る。"),
      line("r6_intro_hana_01","ハナ","……どうしたの？"),
      line("r6_intro_reply_01","主人公","いえ……何でもありません"),
      line("r6_intro_entry_03","ト書き","壁の一角に、短い言葉が刻まれていた。"),
      line("r6_intro_02","問題文","最後の影が消える時、閉ざされた道は開かれる。"),
      line("r6_intro_03","主人公","……まずは、この部屋から調べてみよう。",{thought:true})]);}
    else if(!room6State.memorySeen&&room6State.moves.length===9&&room6State.board.every(c=>c==='W'))r6Complete();
    else if(room6State.othelloKnown&&!room6State.mapComplete)r6RevealMap();
  };
  function r6MapMarkup(){
    if(!room6State.mapEvent)return "";
    if(!room6State.mapOpen)return '<button class="r6-map-toggle" id="r6MapToggle" aria-label="地図を開く">地図</button>';
    const displayed=room6State.mapComplete?Array.from({length:64},(_,i)=>String.fromCharCode(65+i%8)+(Math.floor(i/8)+1)):room6State.visited;
    const hintsOn=room6State.othelloKnown&&room6State.hintCandidatesVisible;
    const remaining=9-room6State.moves.length;
    const showCandidates=hintsOn&&remaining>3;
    const candidates=new Set(showCandidates?r6WinningCandidates(room6State.board,room6State.moves.length):[]);
    const points=displayed.map(id=>[id.charCodeAt(0)-65,Number(id[1])-1]);
    const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
    const cols=maxX-minX+1,rows=maxY-minY+1;
    let cells=displayed.map(id=>{
      const x=id.charCodeAt(0)-65-minX,y=Number(id[1])-1-minY;
      return '<button class="r6-cell '+r6Color(room6State.board[r6Index(id)])+(id===room6State.current?' current':'')+(candidates.has(id)?' r6-hint-candidate':'')+'" data-cell="'+id+'" style="grid-column:'+(x+1)+';grid-row:'+(y+1)+'" aria-label="'+(candidates.has(id)?'ヒント候補：':'')+(room6State.othelloKnown?id+'：':'')+r6Color(room6State.board[r6Index(id)])+'の部屋" '+(id===room6State.current?'aria-current="location"':'')+'>'+(id===room6State.current?'<span aria-hidden="true">▲</span>':'')+'</button>';
    }).join('');
    const connections=room6State.mapComplete?displayed.flatMap(id=>{const x=id.charCodeAt(0)-65,y=Number(id[1]);return [...(x<7?[[id,String.fromCharCode(66+x)+y]]:[]),...(y<8?[[id,id[0]+(y+1)]]:[])]}):room6State.edges;
    const paths=connections.map(([a,b])=>{
      const ax=a.charCodeAt(0)-65-minX+.5,ay=Number(a[1])-1-minY+.5,bx=b.charCodeAt(0)-65-minX+.5,by=Number(b[1])-1-minY+.5;
      return '<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'"/>';
    }).join('');
    const map='<div class="r6-map" style="--cols:'+cols+';--rows:'+rows+'"><svg class="r6-map-lines" viewBox="0 0 '+cols+' '+rows+'" preserveAspectRatio="none" aria-hidden="true">'+paths+'</svg>'+cells+'</div>';
    const coordinates=room6State.othelloKnown?
      '<div class="r6-map-coordinates" style="--cols:'+cols+';--rows:'+rows+'" aria-label="地図座標"><span class="r6-coordinate-corner" aria-hidden="true">↗</span><div class="r6-coordinate-columns" aria-hidden="true">'+Array.from({length:cols},(_,i)=>'<span>'+String.fromCharCode(65+minX+i)+'</span>').join('')+'</div><div class="r6-coordinate-rows" aria-hidden="true">'+Array.from({length:rows},(_,i)=>'<span>'+(minY+i+1)+'</span>').join('')+'</div>'+map+'</div>':map;
    const compass=room6State.othelloKnown?'<div class="r6-map-compass" aria-label="地図の方向：上は正面、右は右、下は手前、左は左"><span>↑ 正面</span><span>→ 右</span><span>↓ 手前</span><span>← 左</span></div>':'';
    const canToggle=room6State.othelloKnown&&room6State.hintLevel>=3&&remaining>3;
    const hintToggle=canToggle?'<button id="r6HintToggle" class="r6-hint-toggle" aria-pressed="'+showCandidates+'" aria-label="ヒント候補の強調表示を切り替える">候補'+(showCandidates?'ON':'OFF')+'</button>':'';
    let hintText='';
    if(showCandidates){
      hintText=candidates.size?'候補 '+candidates.size+'か所（次の一手）':'クリアへの候補なし。UNDOで戻ろう。';
    }else if(hintsOn&&remaining>0){
      hintText='<strong>最後の3手は候補を非表示</strong><br>置く順番を自分で考えよう';
    }
    const hintNote=hintText?'<p class="r6-hint-note" role="status">'+hintText+'</p>':'';
    return '<aside class="r6-map-paper'+(room6State.mapExpanded?' expanded':'')+'" aria-label="探索地図"><div class="r6-map-location">現在地'+(room6State.othelloKnown?' '+room6State.current:'')+'</div><div class="r6-map-tools"><button id="r6MapExpand" aria-label="地図を'+(room6State.mapExpanded?'縮小':'拡大')+'">'+(room6State.mapExpanded?'−':'＋')+'</button><button id="r6MapToggle" aria-label="地図を畳む">×</button></div><div class="r6-map-scroll">'+coordinates+'</div>'+compass+(canToggle?'<div class="r6-hint-actions">'+hintToggle+'</div>':'')+hintNote+'</aside>';
  }
  function renderR6(){
    const id=room6State.current,x=id.charCodeAt(0)-65,y=Number(id[1])-1,color=r6Color(room6State.board[r6Index(id)]);
    const lever=R6_INITIAL[r6Index(id)]==="E",placed=room6State.moves.find(m=>m.id===id),state=placed?(placed.color==="W"?"white":"black"):"neutral";
    const door=(dir,dest)=>'<button class="r6-door r6-door-'+dir+'" data-dest="'+dest+'" aria-label="'+({north:'正面',west:'左',east:'右',south:'手前'})[dir]+'の部屋へ"></button>';
    game.innerHTML='<main class="room late-room r6-full" aria-label="第六の部屋"><section class="r6-scene" data-color="'+color+'" data-current="'+id+'"><div class="r6-space"><div class="r6-floor" aria-hidden="true"></div><div class="r6-walls" aria-hidden="true"></div>'+
      (y>0?door('north',id[0]+y):'')+(x>0?door('west',String.fromCharCode(64+x)+(y+1)):'')+
      (x<7?door('east',String.fromCharCode(66+x)+(y+1)):(room6State.completed||r6ExitRevealed)&&id==='H2'?'<button class="r6-door r6-door-east r6-final-door" id="r6Next" aria-label="第七の部屋へ" '+(room6State.completed?'':'disabled')+'></button>':'')+
      (y<7?door('south',id[0]+(y+2)):'')+
      '<button class="r6-wall-text" id="r6WallText" aria-label="壁の問題文">最後の影が消える時、<br>閉ざされた道は開かれる</button>'+
      '<button class="r6-hana hana-v2-world" id="r6Hana" aria-label="ハナ"></button>'+
      (lever?'<div class="r6-lever" data-state="'+state+'"><img src="images/background/room06/lever-'+state+'.webp" alt=""><button id="r6White" aria-label="レバーを左へ倒して白にする"></button><button id="r6Black" aria-label="レバーを右へ倒して黒にする"></button></div>':'')+
      '</div>'+(room6State.testGuide?'<button class="r6-test-guide-button" id="r6TestGuide">解き方（テスト用）</button>':'')+
      (room6State.othelloKnown?'<nav class="r6-history"><span>'+room6State.moves.length+'/9 · '+(room6State.moves.length%2===0?'白':'黒')+'</span><button id="r6Undo" '+(!room6State.moves.length||room6State.completed?'disabled':'')+'>UNDO</button><button id="r6Reset" '+(room6State.completed?'disabled':'')+'>RESET</button></nav>':'')+
      r6MapMarkup()+'</section></main>';
    game.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>r6Visit(b.dataset.dest));
    game.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>r6Visit(b.dataset.cell,true));
    // Map redraws replace the scroll box; keep the current room visible in expanded mode.
    if(room6State.othelloKnown&&room6State.mapExpanded){
      const scroll=game.querySelector('.r6-map-scroll'),current=scroll?.querySelector('.r6-cell.current');
      if(scroll&&current){
        const rect=current.getBoundingClientRect(),box=scroll.getBoundingClientRect();
        // The fixed 960x540 viewport may be scaled on phones: scroll amounts use CSS pixels.
        const scaleX=scroll.clientWidth?box.width/scroll.clientWidth:1,scaleY=scroll.clientHeight?box.height/scroll.clientHeight:1;
        scroll.scrollLeft=Math.max(0,scroll.scrollLeft+(rect.left-box.left-(box.width-rect.width)/2)/(scaleX||1));
        scroll.scrollTop=Math.max(0,scroll.scrollTop+(rect.top-box.top-(box.height-rect.height)/2)/(scaleY||1));
      }
    }
    game.querySelector('#r6MapToggle')?.addEventListener('click',()=>{if(r6Busy())return;room6State.mapOpen=!room6State.mapOpen;globalThis.GameAudio?.play?.(room6State.mapOpen?"mapUnfold":"uiClick");saveGame();renderR6()});
    game.querySelector('#r6MapExpand')?.addEventListener('click',()=>{if(r6Busy())return;room6State.mapExpanded=!room6State.mapExpanded;saveGame();renderR6()});
    game.querySelector('#r6HintToggle')?.addEventListener('click',()=>{
      if(r6Busy()||room6State.moves.length>=6)return;
      room6State.hintCandidatesVisible=!room6State.hintCandidatesVisible;
      saveGame();renderR6();
    });
    game.querySelector('#r6White')?.addEventListener('click',()=>r6Move('W'));
    game.querySelector('#r6Black')?.addEventListener('click',()=>r6Move('G'));
    game.querySelector('#r6Undo')?.addEventListener('click',()=>r6History(false));
    game.querySelector('#r6Reset')?.addEventListener('click',()=>r6History(true));
    game.querySelector('#r6Hana').onclick=r6Hana;
    game.querySelector('#r6TestGuide')?.addEventListener('click',r6ShowTestGuide);
    game.querySelector('#r6WallText').onclick=()=>showRoomDialog([line('r6_wall','問題文','最後の影が消える時、閉ざされた道は開かれる。')]);
    game.querySelector('#r6Next')?.addEventListener('click',r6InspectExit);
    window.RoomExploration?.mount('room06',game.querySelector('.r6-space'),'front',room6State,{image:'images/background/room06/'+color+'.webp',imageAspect:16/9});
    setHud('room06','第六の部屋',r6Objective,r6Hana);
  }
  function r6Neighbor(a,b){return r6Valid(a)&&r6Valid(b)&&Math.abs(a.charCodeAt(0)-b.charCodeAt(0))+Math.abs(Number(a[1])-Number(b[1]))===1}
  function r6Arrival(trip){
    const scene=game.querySelector('.r6-scene');if(!scene)return;
    const cell=scene.querySelector('.r6-cell.current');cell?.classList.add('just-arrived');
    const notice=document.createElement('div');notice.className='r6-arrival';notice.setAttribute('role','status');
    notice.textContent=room6State.othelloKnown?trip.previous+' → '+trip.id:trip.label.replace(/へ$/,'に入った');
    scene.appendChild(notice);
    // Removing only these captured nodes cannot affect a later room/load.
    setTimeout(()=>{notice.remove();cell?.classList.remove('just-arrived')},1500);
  }
  function r6Travel(change,arrived,trip){
    GameAudio.play("footsteps");
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){change();arrived();r6Arrival(trip);return}
    r6Moving=true;const generation=++r6TravelGeneration;
    const valid=()=>generation===r6TravelGeneration&&currentScene==='room06';
    const space=game.querySelector('.r6-space');space.dataset.travel=trip.direction;space.classList.add('departing');
    game.querySelector('.r6-door-'+trip.direction)?.classList.add('is-travel-target');
    game.querySelector('[data-cell="'+trip.id+'"]')?.classList.add('is-travel-target');
    const shade=document.createElement('div');shade.className='r6-travel-shade';shade.setAttribute('role','status');
    const label=document.createElement('span');label.className='r6-travel-label';label.textContent=trip.label;shade.appendChild(label);
    game.appendChild(shade);game.querySelector('.r6-full').inert=true;
    requestAnimationFrame(()=>{if(valid())shade.classList.add('covered')});
    setTimeout(()=>{
      if(!valid())return;
      change();game.appendChild(shade);game.querySelector('.r6-full').inert=true;
      const nextSpace=game.querySelector('.r6-space');nextSpace.dataset.travel=trip.direction;nextSpace.classList.add('arriving');
      // Keep the selected doorway movement distinct from entering the next room.
      requestAnimationFrame(()=>requestAnimationFrame(()=>{if(valid()){shade.classList.remove('covered');nextSpace.classList.remove('arriving')}}));
      setTimeout(()=>{
        if(!valid())return;
        shade.remove();game.querySelector('.r6-full').inert=false;r6Moving=false;arrived();r6Arrival(trip);
      },660);
    },460);
  }
  function r6Visit(id,fromMap=false){
    if(r6Busy()||!r6Valid(id)||id===room6State.current)return;
    if(fromMap?(!room6State.mapEvent||(!room6State.mapComplete&&!room6State.visited.includes(id))):!r6Neighbor(room6State.current,id))return;
    const previous=room6State.current,fresh=!room6State.visited.includes(id);
    const arrivalColor=R6_INITIAL[r6Index(id)];
    const firstAdditionalWhite=fresh&&arrivalColor==='W'&&!room6State.visited.some(room=>room!=='A8'&&R6_INITIAL[r6Index(room)]==='W');
    const firstBlack=fresh&&arrivalColor==='G'&&!room6State.seenColors.includes('G');
    const firstGreen=fresh&&arrivalColor==='E'&&!room6State.seenColors.includes('E');
    const change=()=>{
      if(!fromMap&&!room6State.edges.some(e=>e.includes(previous)&&e.includes(id)))room6State.edges.push([previous,id]);
      room6State.current=id;if(fresh)room6State.visited.push(id);
      const value=room6State.board[r6Index(id)];if(!room6State.seenColors.includes(value))room6State.seenColors.push(value);
      if(value==='E')room6State.greenSeen=true;
      saveGame();renderR6();
    };
    const after=()=>{
      if(fresh&&room6State.visited.length>=4&&!room6State.interview4){room6State.interview4=true;saveGame();r6Interview4();return}
      if(fresh&&room6State.visited.length>=6&&!room6State.mapEvent){room6State.mapEvent=true;saveGame();r6MapEvent();return}
      r6CheckDiscovery();
    };
    const arrived=()=>{
      const lines=[];
      if(firstAdditionalWhite)lines.push(line('r6_a7','主人公','……最初に入った部屋と、似た造りですね。'),line('r6_a7_h','ハナ','うん。壁も扉も、ほとんど同じみたい。'));
      if(firstBlack)lines.push(line('r6_b8','主人公','……ここは、床が黒いんですね。'),line('r6_b8_h','ハナ','うん。白い部屋とは違うね。'));
      if(firstGreen)lines.push(line('r6_first_green','主人公','……この部屋は、床が緑色なんですね。'),line('r6_first_green_h','ハナ','そうだね。何かあるのかな？'));
      if(lines.length)showRoomDialog(lines,after);else after();
    };
    const direction=fromMap?'map':id[0]>previous[0]?'east':id[0]<previous[0]?'west':Number(id[1])<Number(previous[1])?'north':'south';
    const label=fromMap?(room6State.othelloKnown?id+'の部屋へ':'地図の部屋へ'):({north:'正面の部屋へ',east:'右の部屋へ',west:'左の部屋へ',south:'手前の部屋へ'})[direction];
    r6Travel(change,arrived,{previous,id,direction,label});
  }
  function r6Interview4(){
    showRoomDialog([
      line("r6_food_01","主人公","そういえば、ハナさん"),
      line("r6_food_02","ハナ","ん？"),
      line("r6_food_03","主人公","前に思い出した、あの人の好物って……アジの南蛮漬けでしたっけ？"),
      line("r6_food_04","ハナ","レンコンだよ"),
      line("r6_food_05","主人公","……"),
      line("r6_food_06","ハナ","……あ"),
      line("r6_food_07","ト書き","一瞬、沈黙する。"),
      line("r6_food_08","主人公","……レンコンでしたか"),
      line("r6_food_09","ハナ","…………うん"),
      line("r6_food_10","ト書き","僕はそれ以上何も聞かず、再び部屋を調べ始めた。")
    ],r6CheckDiscovery);
  }
  function r6MapEvent(){
    showRoomDialog([
      line("r6_map_01","ハナ","……そろそろ、これがあった方がいいかも"),
      line("r6_map_02","主人公","これ？"),
      line("r6_map_03","ト書き","ハナは一枚の地図を差し出す。"),
      line("r6_map_04","主人公","……地図？"),
      line("r6_map_05","ハナ","うん。今まで通った部屋、記録しといたよ"),
      line("r6_map_06","ト書き","これまで通った部屋が、扉のつながりと一緒に描かれている。"),
      line("r6_map_07","主人公","……ちゃんと繋がってる"),
      line("r6_map_08","ハナ","どの部屋から、どこに行けたか分からなくなりそうだったから"),
      line("r6_map_09","主人公","床の色まで書いてあるんですね"),
      line("r6_map_10","ハナ","うん。気づいたことは一緒に書いといた"),
      line("r6_map_11","主人公","……なるほど"),
      line("r6_map_12","主人公","……ハナさん"),
      line("r6_map_13","ハナ","ん？"),
      line("r6_map_14","主人公","この謎、ハナさんが作ったんですか？"),
      line("r6_map_15","ハナ","…………"),
      line("r6_map_16","ハナ","……その地図は、わたしが作ったよ"),
      line("r6_map_17","主人公","地図は？"),
      line("r6_map_18","ハナ","うん"),
      line("r6_map_19","主人公","……"),
      line("r6_map_20","ハナ","……ほら、まだ行ってない部屋もあるし。もう少し見てみよ？"),
      line("r6_map_21","主人公","……そうですね")
    ],r6CheckDiscovery);
  }
  function r6CheckDiscovery(){
    const extremes=["A1","H1","H8"].every(x=>room6State.visited.includes(x));
    const colors=["W","G","E"].every(c=>room6State.seenColors.includes(c));
    if(extremes&&colors&&!room6State.othelloKnown){
      room6State.othelloKnown=true;saveGame();
      r6RevealMap([
        line("r6_discover_01","主人公","……8×8"),
        line("r6_discover_02","主人公","白と黒……それに緑の床"),
        line("r6_discover_03","主人公","……これ、オセロか？")
      ]);return;
    }
    renderR6();
  }
  function r6RevealMap(before=[]){
    showRoomDialog([...before,
      line('r6_fullmap_01','主人公','ってことは、64部屋もあるのか……'),
      line('r6_fullmap_02','主人公','全部調べるのは大変だな'),
      line('r6_fullmap_03','ハナ','……はい！'),
      line('r6_fullmap_draw','ト書き','ハナが地図にスラスラと部屋を描いていく。'),
      line('r6_fullmap_done','ハナ','完成！'),
      line('r6_fullmap_04','ト書き','いつのまにか全ての部屋が描かれていた。'),
      line('r6_fullmap_05','主人公','最初から描いてくださいよ……'),
      line('r6_fullmap_06','ハナ','それじゃあ面白くないでしょ？')
    ],()=>{
      room6State.mapComplete=true;room6State.mapEvent=true;saveGame();game.classList.remove('r6-map-revealing');renderR6();
    },entry=>{
      if(entry.logId!=='r6_fullmap_draw')return;
      room6State.mapComplete=true;room6State.mapEvent=true;room6State.mapOpen=true;room6State.mapExpanded=false;saveGame();
      const scene=game.querySelector('.r6-scene');if(!scene)return;
      scene.querySelector('.r6-map-paper')?.remove();scene.querySelector('.r6-map-toggle')?.remove();
      scene.insertAdjacentHTML('beforeend',r6MapMarkup());game.classList.add('r6-map-revealing');
    });
  }
  function r6History(reset){
    if(r6Busy()||room6State.completed)return;
    if(reset)room6State.resetUsed=true;
    const moves=reset?[]:room6State.moves.slice(0,-1),replay=r6Replay(moves);
    room6State.moves=replay.moves;room6State.board=replay.board;saveGame();renderR6();
  }
  function r6Move(color){
    if(r6Busy()||room6State.completed)return;
    if(!room6State.othelloKnown){showRoomDialog([line('r6_lever_observe','ト書き','左右に白と黒の目印が付いたレバーがある。')]);return}
    if(room6State.moves.length>=9){showRoomDialog([line('r6_retry','システム','UNDOかRESETでやり直せる。')]);return}
    if(color!==(room6State.moves.length%2===0?'W':'G')){showRoomDialog([line('r6_turn','システム','現在の手番は'+(room6State.moves.length%2===0?'白':'黒')+'。')]);return}
    const previous=room6State.board,placed=room6State.current,next=r6Place(previous,placed,color);
    if(!next){showRoomDialog([line('r6_illegal','システム','この位置では石を返せない。')]);return}
    globalThis.GameAudio?.play?.("leverPull");
    room6State.moves.push({id:placed,color});room6State.board=next;saveGame();renderR6();
    const turn=room6State.moves.length;
    const afterFlip=()=>{
      if(turn===9){
        if(next.every(c=>c==='W')){r6Complete();return}
        showRoomDialog([line('r6_fail','システム','9手目。黒が残っている。UNDOかRESETでやり直せる。')]);return;
      }
      if(turn===1&&!room6State.resetUsed)showRoomDialog([
        line('r6_first_flip_01','ト書き','白を置く。直後、間にあった黒い床が白へ変わる。'),
        line('r6_first_flip_02','主人公','……ひっくり返った'),line('r6_first_flip_03','主人公','オセロと同じ……'),
        line('r6_first_flip_04','主人公','『最後の影が消える時、閉ざされた道は開かれる』……'),
        line('r6_first_flip_05','主人公','……影って、黒のことか'),line('r6_first_flip_06','主人公','じゃあ、この黒を全部消せば……')]);
    };
    // Reduced-motion users get the new board and dialogue immediately.
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){afterFlip();return}
    const changes=next.flatMap((value,i)=>previous[i]!==value?[{id:String.fromCharCode(65+i%8)+(Math.floor(i/8)+1),from:previous[i],kind:i===r6Index(placed)?'placed':'flipped'}]:[]);
    for(const change of changes){
      const cell=game.querySelector('[data-cell="'+change.id+'"]');
      if(!cell)continue;
      cell.dataset.flipFrom=r6Color(change.from);
      cell.classList.add('r6-'+change.kind);
    }
    game.querySelector('.r6-scene')?.classList.add('r6-flip-scene');
    r6Flipping=true;const generation=++r6FlipGeneration;
    setTimeout(()=>{
      if(generation!==r6FlipGeneration||currentScene!=='room06')return;
      r6Flipping=false;
      game.querySelector('.r6-scene')?.classList.remove('r6-flip-scene');
      game.querySelectorAll('.r6-placed,.r6-flipped').forEach(cell=>{cell.classList.remove('r6-placed','r6-flipped');delete cell.dataset.flipFrom});
      afterFlip();
    },600);
  }
  const R6_MEMORY_AND_AFTER=[
    line("r6_memory_full_001","ト書き","視界が、ゆっくりと色を取り戻していく。"),
    line("r6_memory_full_002","ト書き","夜。\n見慣れたリビング。"),
    line("r6_memory_full_003","ト書き","ダイニングテーブルに、マグカップが一つ。"),
    line("r6_memory_full_004","ト書き","玄関の扉を開け、部屋に入る。"),
    line("r6_memory_full_005","彼女","おかえりー。"),
    line("r6_memory_full_006","主人公","……ただいま。"),
    line("r6_memory_full_007","ト書き","鞄を置く。"),
    line("r6_memory_full_008","彼女","今日ね、新しいの思いついたんだけど――"),
    line("r6_memory_full_009","主人公","■■、ごめん。今日はちょっと……。"),
    line("r6_memory_full_010","彼女","……そっか。"),
    line("r6_memory_full_011","ト書き","僕はそのままソファに腰を下ろす。"),
    line("r6_memory_full_012","彼女","ご飯、温める？"),
    line("r6_memory_full_013","主人公","後でいい。"),
    line("r6_memory_full_014","彼女","分かった。"),
    line("r6_memory_full_015","ト書き","それ以上、彼女は何も聞かなかった。"),
    line("r6_memory_full_016","ト書き","似たような日が、何日か続いた。"),
    line("r6_memory_full_017","ト書き","帰ってきても会話は少なく、僕は仕事のことばかり考えていた。"),
    line("r6_memory_full_018","ト書き","ある夜。"),
    line("r6_memory_full_019","彼女","ねえ。"),
    line("r6_memory_full_020","主人公","ん？"),
    line("r6_memory_full_021","彼女","最近、私に怒ってる？"),
    line("r6_memory_full_022","主人公","……え？"),
    line("r6_memory_full_023","彼女","一緒にいるのに、なんだか遠くに感じるから。"),
    line("r6_memory_full_024","主人公","■■に怒ってるわけじゃないよ。"),
    line("r6_memory_full_025","彼女","じゃあ、何に怒ってるの？"),
    line("r6_memory_full_026","ト書き","答えが出ない。"),
    line("r6_memory_full_027","ト書き","仕事がうまくいかない。\n焦っている。\n自分でも、何に苛立っているのか分からなかった。"),
    line("r6_memory_full_028","主人公","……分かんない。"),
    line("r6_memory_full_029","彼女","そっか。"),
    line("r6_memory_full_030","ト書き","短い沈黙。"),
    line("r6_memory_full_031","ト書き","彼女はそれ以上追及せず、テーブルへ戻る。\nそして、一枚の紙を僕の前へ置いた。"),
    line("r6_memory_full_032","主人公","……なに、これ。"),
    line("r6_memory_full_033","彼女","謎。"),
    line("r6_memory_full_034","主人公","今？"),
    line("r6_memory_full_035","彼女","今。"),
    line("r6_memory_full_036","主人公","今日は解く気力ないんだけど。"),
    line("r6_memory_full_037","彼女","じゃあ、解かなくていいよ。"),
    line("r6_memory_full_038","主人公","……？"),
    line("r6_memory_full_039","彼女","置いとくだけ。"),
    line("r6_memory_full_040","ト書き","僕は紙を見る。\nいつもの謎より、ずっと簡単だった。"),
    line("r6_memory_full_041","ト書き","少しだけ考える。"),
    line("r6_memory_full_042","主人公","これ……答え、「散歩」？"),
    line("r6_memory_full_043","ト書き","彼女の表情が明るくなる。"),
    line("r6_memory_full_044","彼女","正解。"),
    line("r6_memory_full_045","主人公","……まさか。"),
    line("r6_memory_full_046","彼女","ということで、散歩行こ。"),
    line("r6_memory_full_047","主人公","最初からそれが目的だったでしょ。"),
    line("r6_memory_full_048","彼女","バレた？"),
    line("r6_memory_full_049","主人公","分かるよ。"),
    line("r6_memory_full_050","彼女","じゃ、行こ。"),
    line("r6_memory_full_051","ト書き","夜道。\n二人で並んで歩く。\n特に目的地はない。"),
    line("r6_final_signal","ト書き","交差点から、信号の音が聞こえてくる。"),
    line("r6_memory_full_052","ト書き","しばらく、どちらも話さなかった。"),
    line("r6_memory_full_053","主人公","……仕事、最近うまくいってなくて。"),
    line("r6_memory_full_054","彼女","うん。"),
    line("r6_memory_full_055","主人公","なんか、焦ってて。"),
    line("r6_memory_full_056","彼女","うん。"),
    line("r6_memory_full_057","主人公","家に帰ってきても、ずっとそればっかり考えてた。"),
    line("r6_memory_full_058","ト書き","彼女は何も言わず、隣を歩いている。"),
    line("r6_memory_full_059","主人公","……■■にも、嫌な感じだったと思う。"),
    line("r6_memory_full_060","彼女","ちょっとね。"),
    line("r6_memory_full_061","主人公","そこは否定してよ。"),
    line("r6_memory_full_062","彼女","嘘ついてもしょうがないじゃん。"),
    line("r6_memory_full_063","主人公","……そっか。"),
    line("r6_memory_full_064","ト書き","少しだけ笑う。"),
    line("r6_memory_01","主人公","……ごめん。"),
    line("r6_memory_02","彼女","それは違う。"),
    line("r6_memory_03","ト書き","彼女が僕を見る。"),
    line("r6_memory_04","彼女","謝ってほしかったんじゃないよ。"),
    line("r6_memory_05","主人公","……ありがとう。"),
    line("r6_memory_06","ト書き","彼女は少し笑った。"),
    line("r6_memory_07","彼女","うん、いいよ。"),
    line("r6_memory_full_072","ト書き","また二人で歩き出す。"),
    line("r6_memory_full_073","主人公","でも、あの謎はちょっと簡単すぎない？"),
    line("r6_memory_full_074","彼女","今日はいいの。"),
    line("r6_memory_full_075","主人公","なんで？"),
    line("r6_memory_full_076","彼女","解かせるのが目的じゃなかったから。"),
    line("r6_memory_full_077","主人公","……なるほど。"),
    line("r6_memory_full_078","彼女","たまには、そういう謎があってもいいでしょ。"),
    line("r6_memory_full_079","主人公","まあ……悪くないかも。"),
    line("r6_memory_full_080","彼女","でしょ？"),
    line("r6_memory_full_081","ト書き","夜道の景色が、ゆっくりと遠ざかっていく。"),
    line("r6_memory_full_082","主人公・心の声","あの頃の僕は、何でも一人で解かなければいけないと思っていた。",{thought:true}),
    line("r6_memory_full_083","主人公・心の声","でも。",{thought:true}),
    line("r6_memory_full_084","主人公・心の声","答えが出ない時に、隣にいてくれる人がいた。",{thought:true}),
    line("r6_memory_full_085","主人公・心の声","そして彼女は――そんな僕を、何度も少しだけ前へ進ませてくれた。",{thought:true}),
    line("r6_memory_full_086","ト書き","視界が白く染まっていく。"),
    line("r6_after_return_01","ト書き","視界が、元の部屋に戻る。"),
    line("r6_after_001","ト書き","さっきまで何もなかった壁に、もう何度も見てきた扉が現れていた。"),
    line("r6_after_002","主人公・心の声","……あの頃の僕は、何でも一人で解決しようとしていた。",{thought:true}),
    line("r6_after_003","主人公・心の声","でも、隣にいてくれる人がいた。",{thought:true}),
    line("r6_after_004","主人公・心の声","そのぬくもりが、まだ胸に残っていた。",{thought:true}),
    line("r6_after_005","ト書き","隣に立つハナさんを見る。"),
    line("r6_after_hana_tired_01","ト書き","どこか疲れているように見えた。でも、目が合うといつものように笑った。"),
    line("r6_after_006","主人公","……ハナさん"),
    line("r6_after_007","ハナ","ん？"),
    line("r6_after_008","主人公","……ここまで、ありがとうございました"),
    line("r6_after_009","ハナ","……うん"),
    line("r6_after_010","ハナ","どういたしまして"),
    line("r6_after_011","ト書き","少しだけ間が空く。"),
    line("r6_after_012","主人公・心の声","聞きたいことは、まだある。",{thought:true}),
    line("r6_after_013","主人公・心の声","でも、今は……。",{thought:true}),
    line("r6_after_014","主人公・心の声","その答えを、もう少し先で確かめたい。",{thought:true}),
    line("r6_after_015","ト書き","僕は小さく頷いた。"),
    line("r6_after_016","ト書き","一度だけ、扉を見る。"),
    line("r6_after_017","主人公","……次に行きましょう"),
    line("r6_after_018","ハナ","うん"),
    line("r6_after_019","ト書き","僕はハナさんと一緒に、次の扉へ向かった。")
  ];
  function r6RevealExit(){
    if(currentScene!=='room06'||room6State.current!=='H2')return;
    r6ExitRevealed=true;
    const space=game.querySelector('.r6-space');
    if(!space||space.querySelector('#r6Next'))return;
    const door=document.createElement('button');
    door.type='button';door.id='r6Next';door.className='r6-door r6-door-east r6-final-door r6-final-door-appearing';
    door.setAttribute('aria-label','第七の部屋へ');door.disabled=true;
    space.appendChild(door);
  }
  function r6ConfirmExit(){
    if(!room6State.completed||currentScene!=='room06')return;
    const overlay=document.createElement('div');
    overlay.className='device-overlay r6-exit-overlay';
    overlay.innerHTML='<section class="menu-panel r6-exit-menu" aria-label="第七の部屋へ進むか選択"><button type="button" class="device-close" aria-label="閉じる">×</button><h2>この扉を進みますか？</h2><div class="r6-exit-actions"><button type="button" data-r6-exit="proceed">第七の部屋へ進む</button><button type="button" data-r6-exit="stay">もう少し調べる</button></div></section>';
    game.appendChild(overlay);
    const close=activateDeviceModal(overlay,'r6Exit',overlay.querySelector('[data-r6-exit="proceed"]'));
    overlay.querySelector('[data-r6-exit="stay"]').onclick=close;
    overlay.querySelector('[data-r6-exit="proceed"]').onclick=()=>{
      close();transition('第七の部屋へ',()=>showSeventhRoom(roomStates.room07));
    };
  }
  function r6InspectExit(){
    if(r6Busy()||!room6State.completed||room6State.current!=='H2')return;
    showRoomDialog([
      line('r6_exit_inspect_01','ト書き','右側の壁に、先ほどまでなかった扉がある。'),
      line('r6_exit_inspect_02','主人公','……ここから、先へ進めそうだ。')
    ],r6ConfirmExit);
  }
  function r6Complete(){
    // Reopen even a folded map for the final move, then hide it before the memory.
    room6State.mapOpen=true;
    room6State.mapExpanded=false;
    renderR6();
    const scene=game.querySelector('.r6-scene');
    showRoomDialog([
      line("r6_complete_01","ト書き","H2に白を置く。最後に残っていた黒い床が、白へと変わる。"),
      line("r6_complete_02","主人公","……消えた"),
      line("r6_complete_03","ト書き","地図の上でも、最後の黒が白へと変わっていく。"),
      line("r6_complete_achieve_01","主人公","……全部、白になった"),
      line("r6_complete_achieve_02","主人公","……よし、これで"),
      line("r6_complete_04","ト書き","その瞬間、地図の中心から淡い光が広がる。"),
      line("r6_complete_05","主人公","……っ"),
      line("r6_final_lavender","ト書き","光に包まれる中、ほのかにラベンダーの香りがした。"),
      ...R6_MEMORY_AND_AFTER
    ],()=>{room6State.memorySeen=true;room6State.completed=true;r6ExitRevealed=true;saveGame();renderR6();},entry=>{
      const id=entry.logId||'';
      scene?.classList.toggle('r6-show-result',id.startsWith('r6_complete_')||id.startsWith('r6_final_lavender'));
      if(id.startsWith('r6_complete_04'))scene?.classList.add('r6-map-light');
      if(entry.logId?.startsWith('r6_after_001_'))r6RevealExit();
    });
  }

  // ---------- Room 7 ----------
  // The 2026-10-16 library replaces the old twelve-door scene. Memory dialogue below is unchanged.
  const R7_BOOKS=[
    {id:'ikkyu',title:'一休さん',animals:'とら',zodiac:'寅',slot:1,source:'drawer',view:'left',
      body:'びょうぶには、いまにも とびだしてきそうな とらが えがかれていました。\n\n「この とらを そとへ おいだしてください。わたしが つかまえてみせましょう」\n\nいっきゅうさんは なわを かまえ、にっこり わらいました。'},
    {id:'rabbit',title:'ウサギとカメ',animals:'うさぎ',zodiac:'卯',slot:2,source:'curtain',view:'left',
      body:'「まだまだ よゆうが あるさ」\n\nうさぎは みちの さきを ながめると、おおきな きの したに ねころびました。\n\nきもちの よい かぜに ふかれ、いつしか ふかい ねむりに おちていました。'},
    {id:'wolf',title:'オオカミ少年',animals:'ひつじ',zodiac:'未',slot:3,source:'diary',view:'left',
      body:'ひつじたちは、おかの うえで くさを たべていました。\n\nその そばで、しょうねんが また おおごえを あげます。\n\nかけつけた むらびとを みて、しょうねんは おなかを かかえて わらいました。'},
    {id:'monkey',title:'さるかに合戦',animals:'さる',zodiac:'申',slot:5,source:'stack',view:'right',
      body:'さるは かきの きに するすると のぼりました。\n\nえだには、よく じゅくした みが たくさん なっています。\n\n「うまい、うまい」\n\nさるは あまい みを ほおばり、いつまでも おりてきませんでした。'},
    {id:'mitten',title:'てぶくろ',animals:'いのしし',zodiac:'亥',slot:7,source:'box',view:'right',
      body:'ゆきみちを あるいてきた いのししが、おちていた てぶくろの まえで あしを とめました。\n\n「これは あたたかそうだ。わたしも なかに いれてくれないか」\n\nそう いって、いりぐちから そっと はなさきを さしこみました。'},
    {id:'bremen',title:'ブレーメンの音楽隊',animals:'にわとり',zodiac:'酉',slot:8,source:'cabinet',view:'front',
      body:'にわとりは まどの むこうを のぞきこみました。\n\nへやの なかでは、どろぼうたちが ごちそうを かこんでいます。\n\nあいずと ともに、にわとりは ちからいっぱい なきました。\n\n「こけこっこお！」'}
  ];
  const R7_FIXED=[{id:'redhood',title:'赤ずきん',slot:0},{id:'kaguya',title:'かぐや姫',slot:4},{id:'crane',title:'鶴の恩返し',slot:6},{id:'rapunzel',title:'ラプンツェル',slot:9}];
  const R7_ZODIAC=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
  const R7_DOORS=['寅','卯','未','申','亥','酉'];
  // Only approved recollections are populated; other answers retain their door response.
  const R7_SHORT_MEMORIES={
    寅:[
      line('r7_mem_tiger_01','ト書き','先輩が高校を卒業してから、久しぶりに一緒に帰る夕方。'),
      line('r7_mem_tiger_02','先輩','なんだか懐かしいね、この道'),
      line('r7_mem_tiger_03','主人公','そうですね。先輩と歩くのも久しぶりですし'),
      line('r7_mem_tiger_04','先輩','私がいなくなって、寂しかった？'),
      line('r7_mem_tiger_05','主人公','いえ、別に。いつも通りでしたよ'),
      line('r7_mem_tiger_06','先輩','ふーん。本当に？'),
      line('r7_mem_tiger_07','主人公','……本当です'),
      line('r7_mem_tiger_08','ト書き','先輩は、少しだけいたずらっぽく笑った。'),
      line('r7_mem_tiger_09','主人公・心の声','一人で歩く帰り道は、前より少し長く感じていた。',{thought:true}),
      line('r7_mem_tiger_10','主人公','それより、大学はどうですか？'),
      line('r7_mem_tiger_11','先輩','うん。知らなかったことがいっぱいで、毎日あっという間だよ'),
      line('r7_mem_tiger_12','先輩','君は？　高校を卒業したら、何かやりたいことある？'),
      line('r7_mem_tiger_13','主人公','まだはっきりとは。でも、パソコンで何か作れたら、面白そうだなって思ってます'),
      line('r7_mem_tiger_14','先輩','いいね。できたら、私にも見せてよ'),
      line('r7_mem_tiger_15','主人公','まだ、何を作るかも決まってないですよ'),
      line('r7_mem_tiger_16','先輩','ふふ。じゃあ、そのときのお楽しみ'),
      line('r7_mem_tiger_17','ト書き','少し先の分かれ道が見えてくる。僕は、隣を歩く先輩を見た。'),
      line('r7_mem_tiger_18','主人公','……先輩。また、こうして一緒に帰れますか？'),
      line('r7_mem_tiger_19','先輩','うん。時間が合うときは、一緒に帰ろう'),
      line('r7_mem_tiger_20','ト書き','その約束が嬉しくて、僕は分かれ道までの時間を、いつもより長く感じていた。')
    ],
    卯:[
      line('r7_mem_rabbit_01','ト書き','放課後。僕は机の上に進路希望の紙を広げたまま、先輩と電話をしていた。'),
      line('r7_mem_rabbit_02','先輩','そういえば、進路はもう決まった？'),
      line('r7_mem_rabbit_03','主人公','大学は決めました。先輩と同じところを受けようと思ってます'),
      line('r7_mem_rabbit_04','先輩','えっ、本当？　じゃあ来年、大学で会えるかもしれないんだ'),
      line('r7_mem_rabbit_05','主人公','まだ受かるか分かりませんけど'),
      line('r7_mem_rabbit_06','先輩','そっか。でも、そうなったら嬉しいな'),
      line('r7_mem_rabbit_07','ト書き','電話越しの声に、僕は少しだけ笑った。'),
      line('r7_mem_rabbit_08','先輩','学部は？　何を勉強するかも決めたの？'),
      line('r7_mem_rabbit_09','主人公','それが、まだ悩んでいて。前に話したみたいに、パソコンで何かを作ることを勉強したいなとは思ってるんですけど'),
      line('r7_mem_rabbit_10','先輩','うん。いつか私に見せてくれるんだよね'),
      line('r7_mem_rabbit_11','主人公','……覚えてたんですか？'),
      line('r7_mem_rabbit_12','先輩','もちろん。楽しみにしてるんだから'),
      line('r7_mem_rabbit_13','ト書き','僕は、進路希望の紙に目を落とす。大学名の下にある学部の欄は、まだ空いたままだ。'),
      line('r7_mem_rabbit_14','主人公','先輩と違う学部になったら、あまり会えないかもしれませんね'),
      line('r7_mem_rabbit_15','先輩','学部が違っても、会おうと思えば会えるよ。それより、君が勉強したいことを選びなよ'),
      line('r7_mem_rabbit_16','主人公','……そうですね。僕、自分で何かを形にできるようになりたいです'),
      line('r7_mem_rabbit_17','主人公・心の声','先輩と同じ大学に行きたかった。でも、そこで何を学ぶのかは、自分のために決めたかった。',{thought:true}),
      line('r7_mem_rabbit_18','ト書き','僕はペンを持ち直し、情報系の学部を進路希望の欄に書き込んだ。')
    ],
    未:[
      line('r7_mem_sheep_01','ト書き','引っ越してきたばかりの夕方。部屋には、まだ開けていない段ボール箱がいくつも残っていた。'),
      line('r7_mem_sheep_02','彼女','ねえ、マグカップどこ？'),
      line('r7_mem_sheep_03','主人公','『食器』って書いた箱の中だよ'),
      line('r7_mem_sheep_04','彼女','三つあるけど'),
      line('r7_mem_sheep_05','主人公','……あれ、そんなにあった？'),
      line('r7_mem_sheep_06','彼女','自分で書いたんでしょ'),
      line('r7_mem_sheep_07','主人公','とりあえず食器って書いておけば、分かると思って'),
      line('r7_mem_sheep_08','彼女','分かってないじゃん'),
      line('r7_mem_sheep_09','ト書き','二人で箱を開けていくと、二つ目の箱から、それぞれのマグカップが出てきた。'),
      line('r7_mem_sheep_10','彼女','見つけた。これ、君のだよね'),
      line('r7_mem_sheep_11','主人公','うん。そっちは？'),
      line('r7_mem_sheep_12','彼女','私の。一緒に並べようか'),
      line('r7_mem_sheep_13','ト書き','彼女は食器棚を開けて、二つのマグカップを隣同士に置いた。'),
      line('r7_mem_sheep_14','彼女','なんか不思議'),
      line('r7_mem_sheep_15','主人公','何が？'),
      line('r7_mem_sheep_16','彼女','今まで別々の部屋にあったものが、同じ場所に並んでるの'),
      line('r7_mem_sheep_17','主人公','……ああ、確かに'),
      line('r7_mem_sheep_18','彼女','一緒に暮らしてるんだなって思わない？'),
      line('r7_mem_sheep_19','主人公','思う。まだ箱だらけだけど'),
      line('r7_mem_sheep_20','彼女','それはこれから片づけるの'),
      line('r7_mem_sheep_21','主人公','……休憩してからでもいい？'),
      line('r7_mem_sheep_22','彼女','いいよ。じゃあ、何か飲もう'),
      line('r7_mem_sheep_23','主人公','コーヒーあったよね'),
      line('r7_mem_sheep_24','彼女','うん。どの箱に入れたっけ？'),
      line('r7_mem_sheep_25','ト書き','二人は顔を見合わせて、同じように段ボール箱を振り返った。'),
      line('r7_mem_sheep_26','主人公・心の声','なんでもない棚が、少しだけ自分たちの場所に見えた。',{thought:true})
    ],
    申:[
      line('r7_mem_monkey_01','ト書き','あの散歩から、数日後の夜。僕が帰ると、テーブルの上に彼女のノートが開かれていた。'),
      line('r7_mem_monkey_02','彼女','おかえり。今日はどうだった？'),
      line('r7_mem_monkey_03','主人公','ただいま。……忙しかった。ちょっと疲れた'),
      line('r7_mem_monkey_04','彼女','そっか。ご飯、もう少しでできるよ'),
      line('r7_mem_monkey_05','主人公','ありがとう。お皿、出しておくね'),
      line('r7_mem_monkey_06','ト書き','二人分の皿を並べてから、僕はテーブルのノートを覗き込んだ。'),
      line('r7_mem_monkey_07','主人公','それ、新しい謎？'),
      line('r7_mem_monkey_08','彼女','うん。でも、答えが二つ出ちゃって'),
      line('r7_mem_monkey_09','主人公','二つ？'),
      line('r7_mem_monkey_10','彼女','こっちの言葉でも読めちゃうんだよね'),
      line('r7_mem_monkey_11','ト書き','僕はノートに書かれた文字を目で追った。'),
      line('r7_mem_monkey_12','主人公','……あ、本当だ'),
      line('r7_mem_monkey_13','彼女','でしょ？　どうしようかなって'),
      line('r7_mem_monkey_14','主人公','少し考えてみようか'),
      line('r7_mem_monkey_15','彼女','いいの？　疲れてるんでしょ'),
      line('r7_mem_monkey_16','主人公','うん。だから、今はご飯を食べてからにしようかな'),
      line('r7_mem_monkey_17','彼女','じゃあ、食べ終わったら一緒に考えてくれる？'),
      line('r7_mem_monkey_18','主人公','いいよ。僕もすぐ分かるかは分からないけど'),
      line('r7_mem_monkey_19','彼女','大丈夫。私もまだ分かってないから'),
      line('r7_mem_monkey_20','主人公','作った本人なのに？'),
      line('r7_mem_monkey_21','彼女','作った本人だから困ってるの'),
      line('r7_mem_monkey_22','ト書き','僕たちは顔を見合わせて笑った。彼女はノートを閉じ、台所から料理を運んでくる。'),
      line('r7_mem_monkey_23','彼女','あ、箸もお願い'),
      line('r7_mem_monkey_24','主人公','はいはい'),
      line('r7_mem_monkey_25','主人公・心の声','あの日から、仕事が急にうまくいくようになったわけではない。それでも、家に帰って言葉を交わせることが、少しずつ増えていった。',{thought:true})
    ],
    亥:[
      line('r7_mem_boar_01','ト書き','中学二年の夏。部活に顔を出してくれた先輩と、僕は帰り道を歩いていた。バス停までは、もう少し。'),
      line('r7_mem_boar_02','先輩','久しぶりに中学校に来たら、なんだか懐かしかったな'),
      line('r7_mem_boar_03','主人公','まだ去年までいたじゃないですか'),
      line('r7_mem_boar_04','先輩','それでもだよ。君にも後輩ができてたし'),
      line('r7_mem_boar_05','主人公','そうですね。トランペットにも一年生が入りました'),
      line('r7_mem_boar_06','先輩','もう先輩なんだね'),
      line('r7_mem_boar_07','主人公','まだ、教えられるほどじゃないですけど'),
      line('r7_mem_boar_08','先輩','でも、さっき一緒に練習してたでしょ？'),
      line('r7_mem_boar_09','主人公','はい。でも、教えるのって難しいですね。自分では分かってるつもりでも、うまく言葉にできなくて'),
      line('r7_mem_boar_10','先輩','あー、分かる'),
      line('r7_mem_boar_11','主人公','先輩も、そうだったんですか？'),
      line('r7_mem_boar_12','先輩','うん。君に聞かれて、どう説明しようって考えたこともあったよ'),
      line('r7_mem_boar_13','主人公','えっ、そうだったんですか？'),
      line('r7_mem_boar_14','先輩','それはもう、いっぱい'),
      line('r7_mem_boar_15','主人公','そんなに……？'),
      line('r7_mem_boar_16','先輩','うそ。ちょっとだけ'),
      line('r7_mem_boar_17','ト書き','先輩が笑って、僕もつられて笑った。'),
      line('r7_mem_boar_18','主人公','高校の部活はどうですか？'),
      line('r7_mem_boar_19','先輩','うん。パーカッションの子たちと合わせるのも新鮮だし、新しいことがいっぱいで面白いよ'),
      line('r7_mem_boar_20','先輩','もう少しうまくなったら、君にも聴いてほしいな'),
      line('r7_mem_boar_21','主人公','はい。楽しみにしてます'),
      line('r7_mem_boar_22','ト書き','話しているうちに、バス停が見えてきた。'),
      line('r7_mem_boar_23','主人公','先輩、また部活に来てくれますか？'),
      line('r7_mem_boar_24','先輩','また時間があるときに来ようかな'),
      line('r7_mem_boar_25','主人公','そのときは、僕ももう少し上手に教えられるようになっておきます'),
      line('r7_mem_boar_26','先輩','ふふ、楽しみにしてる'),
      line('r7_mem_boar_27','ト書き','バスが来て、先輩は振り返って手を振った。僕も手を振り返した。'),
      line('r7_mem_boar_28','主人公・心の声','同じ部活で過ごす時間はなくなったけれど、先輩と話したいことは、まだたくさんあった。',{thought:true})
    ],
    酉:[
      line('r7_mem_rooster_01','ト書き','休日の午後。出かける前に、リビングでスマホを開き、イベントの案内を確認していた。'),
      line('r7_mem_rooster_02','彼女','ねえ、今日の謎解き、制限時間あるんだって'),
      line('r7_mem_rooster_03','主人公','そうなの？　時間内に解けるかな'),
      line('r7_mem_rooster_04','彼女','大丈夫でしょ。二人で挑戦するんだから'),
      line('r7_mem_rooster_05','主人公','前みたいに、途中で詰まらなければいいけど'),
      line('r7_mem_rooster_06','彼女','あのとき、最後の問題を解いたのは君だったじゃん'),
      line('r7_mem_rooster_07','主人公','あれはたまたまだよ'),
      line('r7_mem_rooster_08','彼女','ふふ。じゃあ、今日もたまたま解いてよ'),
      line('r7_mem_rooster_09','ト書き','彼女は楽しそうに笑いながら、バッグを肩にかけた。'),
      line('r7_mem_rooster_10','主人公','でも、先に分かっても全部答えを言わないでね'),
      line('r7_mem_rooster_11','彼女','えー、どうしようかな'),
      line('r7_mem_rooster_12','主人公','そこは約束してよ'),
      line('r7_mem_rooster_13','彼女','分かった。じゃあ、ヒントだけにする'),
      line('r7_mem_rooster_14','主人公','それなら助かる'),
      line('r7_mem_rooster_15','彼女','でもさ、解けなかったとしても、きっと楽しいと思うんだ'),
      line('r7_mem_rooster_16','主人公','どうして？'),
      line('r7_mem_rooster_17','彼女','君と一緒に考えるの、好きだから'),
      line('r7_mem_rooster_18','ト書き','不意にそんなことを言われて、僕は靴紐を結ぶ手を止めた。'),
      line('r7_mem_rooster_19','主人公','……僕も、好きだよ'),
      line('r7_mem_rooster_20','彼女','ふふ。じゃあ、行こっか！'),
      line('r7_mem_rooster_21','主人公','うん。行こう'),
      line('r7_mem_rooster_22','ト書き','先に玄関を出た彼女が、こちらを振り返る。僕は鍵をかけて、その隣に並んだ。')
    ]
  };
  // The flashbacks themselves remain unchanged; these two lines return the
  // player to the library before the next zodiac choice. They share the same
  // resumable dialogue so a save during the return scene resumes correctly.
  const R7_RETURN_LINES={
    '寅':['tiger','……こんな約束もしてたんだ'],
    '卯':['rabbit','……あの時、そんな話をしてたな'],
    '未':['sheep','……あのマグカップ、懐かしいな'],
    '申':['monkey','……少しずつ、元に戻っていったんだ'],
    '亥':['boar','……こんなことも、覚えてなかったんだな']
  };
  function r7ShortMemoryWithReturn(zodiac){
    const original=R7_SHORT_MEMORIES[zodiac];
    if(!original)return null;
    const reaction=R7_RETURN_LINES[zodiac];
    return reaction?[
      ...original,
      line('r7_return_'+reaction[0]+'_01','ト書き','視界が、図書室に戻る。'),
      line('r7_return_'+reaction[0]+'_02','主人公',reaction[1])
    ]:original;
  }
  let r7DoorBusy=false,r7DoorTimer=null,r7WrongDoorTimer=null;
  const r7Book=id=>R7_BOOKS.find(b=>b.id===id);
  const r7Asset=(id,part)=>'images/items/room07/'+id+'-'+part+'.webp';
  const r7Escape=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const r7PlacedAt=slot=>r7Book(room7State.slots[slot]);
  function r7Placement(slots){
    const placed=Object.keys(slots).map(Number).sort((a,b)=>a-b).map(slot=>slots[slot]);
    return {placed,order:[...placed],booksSolved:placed.length===6&&R7_BOOKS.every(b=>slots[b.slot]===b.id)};
  }
  function normalizeR7(saved){
    const s=saved&&typeof saved==='object'?saved:{},legacy=![1,2].includes(s.libraryVersion);
    const clean=value=>Array.isArray(value)?[...new Set(value.map(id=>id==='pigs'?'mitten':id).filter(id=>r7Book(id)))]:[];
    const restored=legacy&&(s.booksSolved||s.completed);
    const collected=restored?R7_BOOKS.map(b=>b.id):clean(legacy?s.order:s.collected);
    const slots={};
    if(s.libraryVersion===2){
      if(s.slots&&typeof s.slots==='object'&&!Array.isArray(s.slots)){
        for(const [key,id]of Object.entries(s.slots)){
          const slot=Number(key);
          if(!R7_BOOKS.some(b=>b.slot===slot)||!collected.includes(id)||Object.values(slots).includes(id))continue;
          slots[slot]=id;
        }
      }
    }else{
      for(const id of restored?collected:clean(s.placed).filter(id=>collected.includes(id)))slots[r7Book(id).slot]=id;
    }
    const placement=r7Placement(slots);
    const read=placement.booksSolved?(restored?[...placement.placed]:clean(s.read).filter(id=>placement.placed.includes(id))):[];
    const index=Number.isInteger(s.doorIndex)?Math.min(6,Math.max(0,s.doorIndex)):0;
    const zodiac=s.shortMemory?.zodiac;
    let shortMemory=null;
    if(placement.booksSolved&&!s.completed&&R7_DOORS[index-1]===zodiac&&R7_SHORT_MEMORIES[zodiac]){
      const progress=s.shortMemory.progress;
      const ids=new Set(expandScenario(r7ShortMemoryWithReturn(zodiac)).map(entry=>entry.logId));
      shortMemory={zodiac,progress:progress&&ids.has(progress.logId)?{
        logId:progress.logId,uiPage:Number.isInteger(progress.uiPage)&&progress.uiPage>=0?progress.uiPage:0
      }:null};
    }
    return {libraryVersion:2,collected,slots,...placement,read,
      doorIndex:placement.booksSolved?index:0,completed:placement.booksSolved&&!!s.completed,
      shortMemory,
      introSeen:!!s.introSeen,doorExamined:!!s.doorExamined,shelfExamined:!!s.shelfExamined,view:['front','right','back','left'].includes(s.view)?s.view:'front',
      selectedZodiac:R7_ZODIAC.includes(s.selectedZodiac)?s.selectedZodiac:'子',
      searched:Object.fromEntries(R7_BOOKS.map(b=>[b.source,!!s.searched?.[b.source]])),
      firstBookOpened:!!s.firstBookOpened||read.length>0,
      arrangedSeen:placement.booksSolved&&(!!s.arrangedSeen||!!restored)};
  }
  const R7_TEXT={
  "intro": [
    ["ト書き","扉を抜け、白く染まった視界が戻るのを待つ。"],
    ["ト書き","もう何度も繰り返した感覚だ。"],
    ["ト書き","初めは戸惑うばかりだったけれど、いつの間にか慣れてきていた。"],
    ["ト書き","白い光が薄れ、壁に沿って並ぶ本棚が見えてくる。"],
    ["ト書き","その中に、たくさんの本が収まっている。"],
    ["主人公","……図書室、でしょうか"],
    ["ト書き","隣を見ると、これまでと同じようにハナさんがいる。"],
    ["ハナ","本がたくさんあるね"],
    ["主人公・心の声","……さっきは、ありがとうと言えた"],
    ["主人公・心の声","でも、まだ聞けていないことがある"],
    ["主人公","……調べてみましょう"],
    ["ト書き","ハナは小さく頷いた。"],
    ["主人公・心の声","この部屋の謎を解けば、きっと一番大事なことを思い出せる――。"],
    ["主人公・心の声","でも、なぜ大事なことを忘れてしまったのか。それが、一向にわからないままだった。"]
  ],
  "door": [
    [
      "ト書き",
      "見慣れた扉に、丸い金色の操作盤が取り付けられている。"
    ],
    [
      "ト書き",
      "縁に沿って並んでいるのは、十二支の文字だ。"
    ],
    [
      "ト書き",
      "一番上には、文字盤を指す矢印がある。"
    ],
    [
      "主人公",
      "……時計？"
    ],
    [
      "ト書き",
      "よく見ると、文字盤は手で回せるようになっていた。"
    ],
    [
      "ト書き",
      "その下に、文字が刻まれている。"
    ],
    [
      "問題文",
      "散らばった記憶を辿り、忘れてはならないものを見つけ出せ"
    ],
    [
      "主人公",
      "忘れてはならないもの……。"
    ],
    [
      "ト書き",
      "文字を読み終え、ドアノブに手をかける。"
    ],
    [
      "ト書き",
      "……開かない。"
    ],
    [
      "主人公",
      "この文字盤も、謎に関係しているんでしょうか。"
    ],
    [
      "ハナ",
      "……うん。そうだね。"
    ]
  ],
  "hana": [
    [
      "主人公",
      "ハナさん。"
    ],
    [
      "ハナ",
      "……ん？"
    ],
    [
      "ト書き",
      "少し遅れて、ハナさんがこちらを向いた。"
    ],
    [
      "主人公",
      "疲れていませんか？"
    ],
    [
      "ハナ",
      "ちょっと、ぼんやりしてただけ。"
    ],
    [
      "主人公",
      "少し休みましょうか。"
    ],
    [
      "ハナ",
      "大丈夫だよ。心配してくれてありがとう。"
    ],
    [
      "主人公",
      "……無理はしないでくださいね。"
    ],
    [
      "ハナ",
      "うん。"
    ],
    [
      "ト書き",
      "聞きたいことは、ほかにもあった。"
    ],
    [
      "ト書き",
      "でも、ハナさんの顔を見ていると、やっぱり言葉にはできなかった。"
    ]
  ],
  "pickup_first": [
    [
      "ト書き",
      "本を一冊、手に取った。"
    ],
    [
      "ト書き",
      "見覚えのある題名だ。"
    ],
    [
      "ト書き",
      "本を開こうとしたが、表紙が動かない。"
    ],
    [
      "主人公",
      "……開かない？"
    ],
    [
      "ト書き",
      "無理に力を入れると、傷めてしまいそうだ。"
    ],
    [
      "ト書き",
      "少し気になったので、ひとまず持っておくことにした。"
    ]
  ],
  "pickup_second": [
    [
      "ト書き",
      "本を一冊、手に取った。"
    ],
    [
      "ト書き",
      "本を開こうとしたが、やはり開かない。"
    ],
    [
      "主人公",
      "……さっきの本と同じだ。"
    ],
    [
      "ト書き",
      "謎に関係しているのかもしれない。"
    ],
    [
      "ト書き",
      "この本も持っておくことにした。"
    ]
  ],
  "pickup_later": [
    [
      "ト書き",
      "本を開こうとしたが、開かない。"
    ],
    [
      "ト書き",
      "この本も持っておくことにした。"
    ]
  ],
  "shelf_first": [
    [
      "ト書き",
      "本棚の一段に、ところどころ空きがある。"
    ],
    [
      "ト書き",
      "残っている本の背表紙には、見覚えのある物語の題名が並んでいた。"
    ],
    [
      "主人公",
      "……何冊か、抜けているみたいだ。"
    ],
    [
      "ト書き",
      "本が収まっていたらしい隙間に、目を向けた。"
    ]
  ],
  "shelf_empty": [
    [
      "ト書き",
      "本棚の一段に、ところどころ空きがある。"
    ]
  ],
  "shelf_held": [
    [
      "ト書き",
      "本棚の一段に、ところどころ空きがある。"
    ],
    [
      "主人公",
      "持っている本も、ここに並んでいたのかな。"
    ]
  ]
};
  const r7Lines=(key,suffix="")=>R7_TEXT[key].map(([speaker,text],i)=>line("r7_"+key+suffix+"_"+(i+1),speaker,text,speaker==="主人公・心の声"?{thought:true}:{}));
  function r7Objective(){return room7State.completed?'第八の部屋へ':room7State.booksSolved?'物語が導く道を調べる':'部屋を調べる'}
  function r7Notice(text,id){showRoomDialog(text.split('\n').map((text,i)=>line((id||'r7_notice')+'_'+i,'ト書き',text)))}
  function r7Hana(){
    if(!GameLog.list().some(entry=>entry.id.startsWith('r7_hana_'))){showRoomDialog(r7Lines('hana'));return;}
    if(room7State.completed){showRoomDialog(r7Lines('hana'));return;}
    const id=room7State.booksSolved?'r7_animals':'r7_books';
    PuzzleHints.show(id,'r7Hana',id==='r7_books'?[
      '部屋の中にある本を集めてみよう。本棚の動かない本も、並べ方の手がかりになるよ。',
      '題名の読み方に注目してみて。動かない四冊も合わせて、五十音順に並べられないかな？',
      '「一休さん」は「いっきゅうさん」だから、「赤ずきん」と「ウサギとカメ」の間だよ。残りの本も、題名の読みで場所を決めよう。'
    ]:[
      '並んだ六冊を開いて、栞のページを読んでみよう。そこに描かれている動物と、扉の文字を見比べてみて。',
      '扉の文字は十二支だよ。題名にいる動物とは限らないから、開いたページに登場する動物を確かめよう。',
      '本棚の左から、栞のある六冊の動物を順に十二支へ置き換えるんだ。「一休さん」のとらなら「寅」。文字盤を合わせて、その順に扉を調べてみよう。'
    ]);
  }
  window.showSeventhRoom=function(savedState){
    if(r7DoorTimer!==null)clearTimeout(r7DoorTimer);
    r7DoorTimer=null;r7DoorBusy=false;
    clearTimeout(r7WrongDoorTimer);r7WrongDoorTimer=null;
    Dialogue.stop();currentScene='room07';GameAudio.syncSceneMusic?.(currentScene);room7State=normalizeR7(savedState);
    // Completed legacy saves also continue directly into the living room.
    if(room7State.completed){showEighthRoom(roomStates.room08);return;}
    renderR7();saveGame();
    if(room7State.shortMemory){r7PlayShortMemory();return;}
    if(room7State.doorIndex===6&&!room7State.completed){r7Memory();return;}
    if(!room7State.introSeen){room7State.introSeen=true;saveGame();showRoomDialog(r7Lines('intro'));}
  };
  function r7Hotspot(id,label,rect){return '<button type="button" id="'+id+'" class="r7-target" style="left:'+rect[0]+'%;top:'+rect[1]+'%;width:'+rect[2]+'%;height:'+rect[3]+'%" aria-label="'+label+'"></button>'}
  function renderR7(){
    const view=room7State.view;
    let objects='';
    if(view==='front')objects=r7Hotspot('r7Door','扉',[35.4,4.1,28.5,75.2])+r7Hotspot('r7Cabinet','収納棚を開ける',[1,52,22,22])+r7Hotspot('r7FrontRecords','収納棚の記録',[79,44,20,27]);
    if(view==='left')objects=r7Hotspot('r7Drawer','机の引き出しを開ける',[35,52,15,25])+r7Hotspot('r7Curtain','窓辺とカーテン',[3,8,29,53])+r7Hotspot('r7Diary','机の日記',[47,42,18,10])+r7Hotspot('r7Photo','写真立て',[74,34,12,14])+r7Hotspot('r7Letters','手紙',[66,42,8,8]);
    if(view==='right')objects=r7Hotspot('r7Stack','床に積まれた本',[38.4,62,7.5,15])+r7Hotspot('r7Box','本棚の収納箱',[28.7,62,9.5,10])+r7Hotspot('r7Cups','二つのコップと一脚の椅子',[54,41,30,10])+r7Hotspot('r7Clock','時計',[78,7,12,18])+r7Hotspot('r7Lamp','ランプ',[88,20,9,12])+r7Hotspot('r7Frame','壁の四角い跡',[59,14,18,20]);
    if(view==='back')objects=r7Hotspot('r7Shelf','本棚の中央段',[35,22,30,22]);
    game.innerHTML='<main class="room late-room r7-full" aria-label="図書室"><div class="r7-room-wrap"><section class="r7-scene" data-view="'+view+'" aria-label="'+({front:'正面の扉',left:'記録のある書斎',right:'右側の書斎',back:'大きな本棚'})[view]+'">'+objects+
      (view==='front'?'<div class="r7-door-reveal" aria-hidden="true"></div><p class="r7-door-feedback" role="status" aria-live="polite"></p><button type="button" class="r7-dial-target" id="r7Dial" aria-label="十二支操作盤を拡大">'+r7DialMarkup(false)+'</button>':'')+
      (view==='back'?'<div class="r7-shelf-row" aria-hidden="true">'+r7ShelfArt()+'</div>':'')+
      '<button type="button" class="r7-hana hana-v2-world" id="r7Hana" aria-label="ハナに話しかける"></button></section></div><nav class="r7-nav" aria-label="部屋を見回す"><button type="button" id="r7TurnLeft" aria-label="左を向く">◀</button><button type="button" id="r7TurnRight" aria-label="右を向く">▶</button></nav></main>';
    const bind=(id,fn)=>game.querySelector('#'+id)?.addEventListener('click',fn);
    bind('r7TurnLeft',()=>r7Turn(-1));bind('r7TurnRight',()=>r7Turn(1));bind('r7Hana',r7Hana);
    bind('r7Dial',r7Dial);bind('r7Door',()=>room7State.completed?transition('第八の部屋へ',()=>showEighthRoom(roomStates.room08)):r7Door(room7State.selectedZodiac));
    const sources={r7Drawer:'drawer',r7Curtain:'curtain',r7Diary:'diary',r7Stack:'stack',r7Box:'box',r7Cabinet:'cabinet'};
    Object.entries(sources).forEach(([id,source])=>bind(id,()=>r7Search(source)));
    bind('r7Shelf',r7InspectShelf);
    const notices={"r7Photo": ["写真立てが置かれている。\n風景ははっきり写っているのに、人物の部分だけが白く抜け落ちていた。\n誰が写っていたのか、わからない。", "photo"], "r7Letters": ["手紙が置かれている。\n宛名も差出人の名前も、文字がにじんで読めない。\n誰から誰へ送られたものなのだろう。", "letters"], "r7Cups": ["テーブルに、コップが二つ置かれている。\nけれど、椅子は一脚しかない。\nもう一脚は、どこへいったのだろう。", "cups"], "r7Clock": ["壁に時計が掛かっている。\n文字盤はあるのに、針がない。\nこれでは、止まっているのかさえわからない。", "clock"], "r7Lamp": ["ランプのスイッチを入れてみたが、明かりはつかない。\n覗き込むと、電球が入っていなかった。", "lamp"], "r7Frame": ["壁に、四角い跡が残っている。\n何かが掛かっていたらしく、そこだけ壁の色が少し違う。\n絵だろうか。それとも、写真だろうか。", "frame"], "r7FrontRecords": ["本や箱が並んでいる。\n箱にはラベルが貼られているが、文字がかすれて読めない。", "records"]};
    Object.entries(notices).forEach(([id,[text,log]])=>bind(id,()=>r7Notice(text,'r7_'+log)));
    if(room7State.completed&&view==='front'){const door=game.querySelector('#r7Door');door.id='r7Next';door.setAttribute('aria-label','第八の部屋へ進む');}
    window.RoomExploration?.mount('room07',game.querySelector('.r7-scene'),view,room7State,{image:'images/background/room07/'+view+'.webp'});
    setHud('room07','第七の部屋',r7Objective,r7Hana);
  }
  function r7Turn(delta){if(r7DoorBusy)return;const order=['front','right','back','left'];room7State.view=order[(order.indexOf(room7State.view)+delta+4)%4];saveGame();renderR7()}
  function r7Modal(name,content,openerId){
    const overlay=document.createElement('div');overlay.className='device-overlay r7-overlay';
    overlay.innerHTML='<section class="r7-panel" aria-label="'+r7Escape(name)+'"><button type="button" class="device-close" aria-label="閉じる">閉じる</button>'+content+'</section>';
    game.appendChild(overlay);const close=activateDeviceModal(overlay,openerId,overlay.querySelector('.device-close'));
    return {overlay,panel:overlay.querySelector('section'),close};
  }
  const R7_SEARCH={
    drawer:{name:'机の引き出し',action:'引き出しを開ける',before:"机の引き出しを開けた。",after:"奥に、一冊の本が入っている。",opener:'r7Drawer'},
    curtain:{name:'窓辺',action:'カーテンを動かす',before:"窓は曇りガラスになっていて、外の景色は見えない。",after:"カーテンを少し動かすと、窓辺に一冊の本が置かれていた。",opener:'r7Curtain'},
    diary:{name:'机上の日記',action:'日記を閉じる',before:"開いた日記が置かれている。\n文章は途中で途切れ、その先は白紙だった。",after:"日記を閉じると、下に別の本が重なっていた。",opener:'r7Diary'},
    stack:{name:'床に積まれた本',action:'積まれた本を調べる',before:"床に、何冊もの本が積まれている。",after:"背表紙を見ていくと、一冊だけ逆さまに重なっていた。",opener:'r7Stack'},
    box:{name:'本棚の収納箱',action:'収納箱を開ける',before:"棚の下段に、収納箱がある。",after:"ふたを開けると、中に一冊の本が入っていた。",opener:'r7Box'},
    cabinet:{name:'正面の収納棚',action:'棚の扉を開ける',before:"低い収納棚がある。",after:"扉を開けると、中に一冊の本がしまわれていた。",opener:'r7Cabinet'}
  };
  function r7Search(source){
    const data=R7_SEARCH[source],book=R7_BOOKS.find(b=>b.source===source);if(!book)return;
    const got=room7State.collected.includes(book.id),opened=room7State.searched[source];
    if(source==='drawer'&&!got&&!opened){room7State.searched[source]=true;saveGame();r7Search(source);return;}
    const m=r7Modal(data.name,'<div class="r7-search"><h2>'+data.name+'</h2><p>'+r7Escape(got?'ここにあった本は、すでに手に取った。':opened?data.before+'\n'+data.after:data.before).replace(/\n/g,'<br>')+'</p>'+(!got?(opened?'<img class="r7-cover" src="'+r7Asset(book.id,'cover')+'" alt="'+book.title+'の表紙"><p>'+book.title+'</p><button type="button" id="r7Take">本を手に取る</button>':'<button type="button" id="r7SearchAction">'+data.action+'</button>'):'')+'</div>',data.opener);
    m.panel.querySelector('#r7SearchAction')?.addEventListener('click',()=>{room7State.searched[source]=true;saveGame();recordLog({logId:'r7_search_'+source,logType:'investigation',speaker:'ト書き',text:data.after});m.close();r7Search(source)});
    m.panel.querySelector('#r7Take')?.addEventListener('click',()=>{
      if(room7State.collected.includes(book.id))return;
      const count=room7State.collected.length;
      room7State.collected.push(book.id);saveGame();m.close();renderR7();
      showRoomDialog(r7Lines(count===0?'pickup_first':count===1?'pickup_second':'pickup_later','_'+book.id));
    });
  }
  function r7Cover(id){
    const book=r7Book(id);if(!book||!room7State.collected.includes(id))return;
    const placed=room7State.placed.includes(id);
    const m=r7Modal(book.title,'<div class="r7-cover-view"><img class="r7-cover" src="'+r7Asset(id,'cover')+'" alt="'+book.title+'の表紙"><div><h2>'+book.title+'</h2><p>上端に赤い栞のリボンが見える。</p><button type="button" id="r7UseBook">'+(placed?'栞のページを開く':'本棚に戻す')+'</button></div></div>','r7Shelf');
    m.panel.querySelector('#r7UseBook').onclick=()=>{m.close();if(placed)r7Read(id);else{room7State.view='back';saveGame();renderR7();r7Shelf(id)}};
  }
  function r7ShelfArt(){
    return Array.from({length:10},(_,slot)=>{const fixed=R7_FIXED.find(b=>b.slot===slot),placed=r7PlacedAt(slot),book=fixed||placed;
      return '<span class="r7-spine-slot">'+(book?'<img src="'+r7Asset(book.id,'spine')+'" alt="">'+(placed?'<span class="r7-red-ribbon"></span>':''):'')+'</span>';
    }).join('');
  }
  function r7InspectShelf(){
    if(room7State.booksSolved){r7Shelf();return;}
    const held=room7State.collected.some(id=>!room7State.placed.includes(id));
    const key=held?'shelf_held':room7State.shelfExamined?'shelf_empty':'shelf_first';
    room7State.shelfExamined=true;saveGame();
    showRoomDialog(r7Lines(key),()=>r7Shelf());
  }
  function r7Shelf(selectedId){
    let selected=r7Book(selectedId)&&room7State.collected.includes(selectedId)&&!room7State.placed.includes(selectedId)?selectedId:null;
    const m=r7Modal('本棚の中央段','<div class="r7-shelf-inspection"><div class="r7-shelf-zoom" aria-label="十冊分の本棚"></div><p class="r7-shelf-status" role="status" aria-live="polite"></p><div class="r7-held-books" aria-label="手元の本"></div></div>','r7Shelf');
    const row=m.panel.querySelector('.r7-shelf-zoom'),held=m.panel.querySelector('.r7-held-books'),status=m.panel.querySelector('.r7-shelf-status');
    function draw(){
      row.innerHTML=Array.from({length:10},(_,slot)=>{
        const fixed=R7_FIXED.find(b=>b.slot===slot),placed=r7PlacedAt(slot),book=fixed||placed;
        return '<button type="button" class="r7-slot'+(book?' is-filled':'')+'" data-slot="'+slot+'" aria-label="'+(book?r7Escape(book.title)+(placed?(room7State.booksSolved?'を手に取る':'を取り出す'):'の背表紙'):(slot+1)+'番目の空きに本を戻す')+'">'+(book?'<img src="'+r7Asset(book.id,'spine')+'" alt="'+book.title+'">'+(placed?'<span class="r7-red-ribbon" aria-hidden="true"></span>':''):'<span class="r7-empty-slot" aria-hidden="true"></span>')+'</button>';
      }).join('');
      const available=['wolf','bremen','ikkyu','monkey','mitten','rabbit'].map(r7Book).filter(b=>b&&room7State.collected.includes(b.id)&&!room7State.placed.includes(b.id));
      held.innerHTML=available.map(b=>'<button type="button" data-held="'+b.id+'" aria-pressed="'+(selected===b.id)+'">'+b.title+'</button>').join('');
      status.textContent=selected?'『'+r7Book(selected).title+'』を戻す場所を選ぶ。':room7State.booksSolved?'本が並んでいる。':room7State.placed.length===6?'本は開かない。':available.length?'手元の本を選んで、棚の空きに戻そう。':'棚には、本が抜けた隙間がある。';
      row.querySelectorAll('[data-slot]').forEach(button=>button.onclick=()=>{
        const slot=Number(button.dataset.slot),fixed=R7_FIXED.find(b=>b.slot===slot),placed=r7PlacedAt(slot);
        if(fixed){status.textContent='背表紙に『'+fixed.title+'』と書かれている。';return}
        if(placed){
          if(room7State.booksSolved){m.close();r7Read(placed.id);return}
          delete room7State.slots[slot];Object.assign(room7State,r7Placement(room7State.slots));
          selected=placed.id;saveGame();draw();return;
        }
        if(!selected){status.textContent='まず、戻す本を手元から選ぼう。';return}
        const book=r7Book(selected);
        room7State.slots[slot]=book.id;Object.assign(room7State,r7Placement(room7State.slots));
        selected=null;
        recordLog({logId:'r7_return_'+book.id,logType:'investigation',speaker:'ト書き',text:'『'+book.title+'』を棚に戻した。'});
        const justSolved=room7State.booksSolved&&!room7State.arrangedSeen;
        if(justSolved)room7State.arrangedSeen=true;
        saveGame();
        if(justSolved){m.close();renderR7();r7BooksGlow();return}
        // Keep the inspection panel open; no position feedback is given before all six are present.
        draw();
      });
      held.querySelectorAll('[data-held]').forEach(b=>b.onclick=()=>{selected=b.dataset.held;draw()});
      const worldShelf=game.querySelector('.r7-shelf-row');if(worldShelf)worldShelf.innerHTML=r7ShelfArt();
    }
    draw();
  }
  function r7BooksGlow(){
    const shelf=game.querySelector('.r7-shelf-row');
    shelf?.classList.add('r7-books-glow');
    setTimeout(()=>shelf?.classList.remove('r7-books-glow'),950);
    showRoomDialog([
      line('r7_books_glow_01','ト書き','棚に並んだ本が、一瞬、淡く光った。'),
      line('r7_books_glow_02','主人公','……あ、光った'),
      line('r7_books_glow_success','主人公','……よし、並びは合ってたみたいですね'),
      line('r7_books_glow_hana','ハナ','……うん、そうみたい'),
      line('r7_books_glow_03','ト書き','見た目は、さっきと変わらない。'),
      line('r7_books_glow_flower','ト書き','一冊のページの端から、押し花の栞が少しだけのぞいている。'),
      line('r7_books_glow_04','ト書き','でも、何か変わったところがあるのかもしれない。'),
      line('r7_books_glow_try_open','主人公','……さっきの本も、開けるかもしれない')
    ]);
  }
  function r7Read(id,playTurn=true){
    const book=r7Book(id);if(!book||!room7State.booksSolved||!room7State.placed.includes(id))return;
    if(!room7State.firstBookOpened){
      room7State.firstBookOpened=true;saveGame();
      showRoomDialog([
        line('r7_first_open_01','ト書き','本を一冊、手に取った。'),
        line('r7_first_open_02','ト書き','さっきは動かなかった表紙が、今度はすんなりと開いた。'),
        line('r7_first_open_03','主人公','……開いた。')
      ],()=>r7Read(id,false),entry=>{
        if(entry.logId==='r7_first_open_02')globalThis.GameAudio?.play?.("bookPageTurn");
      });return;
    }
    if(!room7State.read.includes(id))room7State.read.push(id);
    recordLog({logId:id==='bremen'?'r7_final_bremen':'r7_read_'+id,logType:'investigation',speaker:'ト書き',text:id==='bremen'?'『ブレーメンの音楽隊』\n\n'+book.body:book.body});
    recordLog({logId:'r7_final_pressed_flower',logType:'investigation',speaker:'ト書き',text:'左のページに、赤いリボンの付いた押し花の栞が挟まっている。'});saveGame();
    const m=r7Modal('栞のページ','<div class="r7-reader"><div class="r7-reading-viewport"><img class="r7-open-book" src="'+r7Asset(id,'open')+'" alt="左ページに'+book.animals+'の挿絵と押し花の栞。右ページにひらがなの本文。"><p class="r7-sr-only">'+r7Escape(book.body)+'</p></div><button type="button" id="r7BackShelf">本棚に戻る</button></div>','r7Shelf');
    m.panel.classList.add('r7-reader-panel');
    if(playTurn)globalThis.GameAudio?.play?.("bookPageTurn");
    m.panel.querySelector('#r7BackShelf').onclick=()=>{m.close();r7Shelf()};
  }
  function r7DialMarkup(interactive){
    const angle=-R7_ZODIAC.indexOf(room7State.selectedZodiac)*30;
    const labels=R7_ZODIAC.map((z,i)=>'<text x="500" y="190" text-anchor="middle" dominant-baseline="middle" transform="rotate('+i*30+' 500 500)">'+z+'</text>').join('');
    return '<div class="r7-dial-art"><div class="r7-dial-wheel" style="transform:rotate('+angle+'deg)"><img src="images/items/room07/zodiac-disc.webp" alt=""><svg viewBox="0 0 1000 1000" aria-hidden="true">'+labels+'</svg></div><img class="r7-fixed-pointer" src="images/items/room07/zodiac-pointer.webp" alt="固定された金色の矢印"></div>'+(interactive?'<p class="r7-dial-selection" aria-live="polite">12時：<strong>'+room7State.selectedZodiac+'</strong></p>':'');
  }
  function r7InspectDoor(onComplete){
    room7State.doorExamined=true;saveGame();
    showRoomDialog(r7Lines('door'),onComplete);
  }
  function r7Dial(){
    if(r7DoorBusy)return;
    if(!room7State.doorExamined){r7InspectDoor(r7Dial);return;}
    const m=r7Modal('十二支操作盤','<div class="r7-dial-inspection">'+r7DialMarkup(true)+'<p class="r7-dial-instruction">干支を合わせたら、扉を調べよう。</p><div class="r7-dial-actions"><button type="button" id="r7RotateLeft" aria-label="文字盤を左へ30度回す">↶</button><button type="button" id="r7DialDone">この干支に合わせる</button><button type="button" id="r7RotateRight" aria-label="文字盤を右へ30度回す">↷</button></div></div>','r7Dial');
    const wheel=m.panel.querySelector('.r7-dial-wheel'),value=m.panel.querySelector('.r7-dial-selection strong');
    let steps=-R7_ZODIAC.indexOf(room7State.selectedZodiac);
    const set=()=>{room7State.selectedZodiac=R7_ZODIAC[((-steps%12)+12)%12];wheel.style.transform='rotate('+steps*30+'deg)';value.textContent=room7State.selectedZodiac;saveGame()};
    m.panel.querySelector('#r7RotateLeft').onclick=()=>{steps--;set()};m.panel.querySelector('#r7RotateRight').onclick=()=>{steps++;set()};
    m.panel.querySelector('#r7DialDone').onclick=()=>{m.close();renderR7()};
    // Native buttons provide keyboard/touch operation; dragging snaps at each 30-degree sector.
    const art=m.panel.querySelector('.r7-dial-art');let drag=null;
    const angle=e=>{const r=wheel.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
    art.addEventListener('pointerdown',e=>{drag={last:angle(e),total:steps*30};art.setPointerCapture(e.pointerId)});
    art.addEventListener('pointermove',e=>{if(!drag)return;const a=angle(e);let delta=a-drag.last;if(delta>180)delta-=360;if(delta< -180)delta+=360;drag.total+=delta;drag.last=a;const next=Math.round(drag.total/30);if(next!==steps){steps=next;set()}});
    art.addEventListener('pointerup',()=>{drag=null});art.addEventListener('pointercancel',()=>{drag=null});
  }
  window.Room7LibraryUI={items:()=>currentScene==='room07'&&room7State?['wolf','bremen','ikkyu','monkey','mitten','rabbit'].map(r7Book).filter(b=>b&&room7State.collected.includes(b.id)&&!room7State.placed.includes(b.id)).map(b=>({id:b.id,name:b.title,art:'本',description:'赤い栞の挟まれた本。',target:'r7Shelf'})):[],use:id=>r7Cover(id)};
  function r7PlayShortMemory(){
    const pending=room7State.shortMemory,lines=pending&&r7ShortMemoryWithReturn(pending.zodiac);
    if(!lines)return;
    const activeState=room7State;
    showRoomDialog(lines,()=>{
      if(room7State!==activeState)return;
      room7State.shortMemory=null;saveGame();
      if(pending.zodiac==='酉')r7LastTransition();
    },undefined,{
      resume:pending.progress,
      onProgress:position=>{
        if(room7State===activeState&&room7State.shortMemory)room7State.shortMemory.progress={...position};
      }
    });
  }
  function r7Door(z){
    if(r7DoorBusy)return;
    if(!room7State.doorExamined||!room7State.booksSolved){r7InspectDoor();return;}
    if(room7State.completed)return;
    const scene=game.querySelector('.r7-scene'),status=scene?.querySelector('.r7-door-feedback');
    clearTimeout(r7WrongDoorTimer);r7WrongDoorTimer=null;
    if(z!==R7_DOORS[room7State.doorIndex]){
      globalThis.GameAudio?.play?.("answerIncorrect");
      if(status){
        status.textContent='扉は開かない。';
        r7WrongDoorTimer=setTimeout(()=>{
          r7WrongDoorTimer=null;
          if(status.isConnected)status.textContent='';
        },1500);
      }
      return; // Keep the selected zodiac and the door sequence unchanged.
    }
    if(status)status.textContent='';
    // The last door keeps its authored door sound and memory transition.
    if(room7State.doorIndex<R7_DOORS.length-1)globalThis.GameAudio?.play?.("answerCorrect");
    const isLast=room7State.doorIndex===R7_DOORS.length-1;
    room7State.doorIndex++;
    if(R7_SHORT_MEMORIES[z])room7State.shortMemory={zodiac:z,progress:null};
    saveGame();
    if(!isLast){
      // Each correct door visibly opens and closes. A dial setting alone is never an answer.
      const activeState=room7State;r7DoorBusy=true;
      scene?.classList.add('is-door-opening');
      if(status)status.textContent='扉が静かに開いていく。';
      r7DoorTimer=setTimeout(()=>{
        r7DoorTimer=null;r7DoorBusy=false;
        scene?.classList.remove('is-door-opening');
        if(status)status.textContent='';
        if(currentScene==='room07'&&room7State===activeState&&room7State.shortMemory)r7PlayShortMemory();
      },1150);
      return;
    }
    // The last correct door first shows a peaceful memory of the day they left home.
    // Its completion triggers the existing accident recollection and Room 8.
    showRoomDialog([
      line('r7_last_dial_ready','ト書き','操作盤を「酉」に合わせる。'),
      line('r7_last_touch','ト書き','扉に手をかける。'),
      line('r7_last_resolve','主人公','……これで、最後だ'),
      line('r7_last_01','ト書き','酉に合わせた扉が静かに開く。'),
      line('r7_last_before_memory','ト書き','その向こうに、見覚えのある景色が広がっていく。'),
      line('r7_last_recognize','主人公','……この景色は……'),
      line('r7_last_enter','ト書き','視界が、記憶の中へ移っていく。')
    ],r7PlayShortMemory);
  }
  function r7LastTransition(){
    showRoomDialog([
      line('r7_last_return','ト書き','気がつくと、またあの扉の前に立っていた。'),
      line('r7_last_02','主人公','……'),
      line('r7_last_03','ト書き','扉の向こうを確かめようとした、その瞬間。'),
      line('r7_last_04','主人公','え――'),
      line('r7_last_05','ト書き','身体が扉の向こうへ引かれる。'),
      line('r7_last_06','ハナ','……！'),
      line('r7_last_07','ト書き','視界が大きく揺れ、そのまま部屋の中へ吸い込まれていく。')
    ],r7Memory);
  }
  function r7Memory(){
    showRoomDialog([
      line("r7_mem_01","ト書き","リアル脱出ゲームに参加した帰り道。"),
      line("r7_mem_02","主人公","今日の最後の謎、面白かったな"),
      line("r7_mem_03","彼女","どれ？"),
      line("r7_mem_04","主人公","最初は関係なさそうだったヒントが、最後に全部つながるやつ"),
      line("r7_mem_05","彼女","ああ、あれね"),
      line("r7_mem_06","主人公","気づいた瞬間、ちょっと鳥肌立った"),
      line("r7_mem_07","彼女","分かる。でも、私ならもう少し前から仕込むかな"),
      line("r7_mem_08","主人公","仕込む？"),
      line("r7_mem_09","彼女","うん。最後に急に答えが出るんじゃなくて、最初から見えてたものが、最後になって意味を変える感じ"),
      line("r7_mem_10","主人公","……作る側の感想なんだ"),
      line("r7_mem_11","彼女","だって、作る方も面白そうじゃない？"),
      line("r7_mem_12","主人公","解く方が楽しいけどな"),
      line("r7_mem_13","彼女","私は両方やりたい"),
      line("r7_mem_14","ト書き","帰り道、二人でドーナツを食べながら歩く。"),
      line("r7_mem_15","彼女","次の休み、どうする？"),
      line("r7_mem_16","主人公","水族館とか？"),
      line("r7_mem_17","彼女","いいね。久しぶりに行きたい"),
      line("r7_mem_18","主人公","そのあと寿司食べたいな"),
      line("r7_mem_19","彼女","水族館のあとに？"),
      line("r7_mem_20","主人公","魚見てると食べたくなる"),
      line("r7_mem_21","彼女","なんかかわいそう"),
      line("r7_mem_22","主人公","食べないの？"),
      line("r7_mem_23","彼女","食べるけど"),
      line("r7_mem_24","主人公","食べるんじゃん"),
      line("r7_mem_25","彼女","それとこれは別"),
      line("r7_mem_26","ト書き","彼女は少し先を歩いている。ふいに振り返った。"),
      line("r7_mem_27","彼女","ねえ、次の休みさ――"),
      line("r7_mem_28","ト書き","その瞬間。視線が、彼女のさらに後ろへ向く。トラックが近づいてくる。速度が落ちない。"),
      line("r7_mem_29","主人公","……え"),
      line("r7_mem_30","彼女","？"),
      line("r7_mem_31","主人公","■■！"),
      line("r7_mem_32","ト書き","彼女の名前を叫び、走り出す。"),
      line("r7_mem_33","彼女","え――"),
      line("r7_mem_34","ト書き","必死に手を伸ばす。彼女を庇うように、その身体を押し出そうとする。"),
      line("r7_mem_35","ト書き","次の瞬間。視界が、赤く染まる。"),
      line("r7_mem_36","ト書き","音が遠のく。彼女の姿も、街の景色も、すべて赤の向こうに滲んでいく。"),
      line("r7_mem_37","ト書き","――そこで、記憶が途切れる。")
    ],()=>{
      room7State.completed=true;saveGame();
      // Keep the Room 8 entry synchronous for save/restore and dialogue,
      // but fade the whole new scene from black after the accident.
      showEighthRoom(roomStates.room08);
      game.classList.add("room-entry-from-dark");
      window.setTimeout(()=>game.classList.remove("room-entry-from-dark"),850);
    });
  }

  // ---------- Room 8 ----------
  const R8_CLUES=[
    ["第1","世界に一つだけの花","ピアノ"],
    ["第2","トランペット","花丸"],
    ["第3","着信音","桜並木"],
    ["第4","12星座の花","アナウンス音"],
    ["第5","鼻歌","花"],
    ["第6","ラベンダーのアロマ","信号の音"],
    ["第7","ブレーメンの音楽隊","押し花の栞"]
  ];
  function normalizeR8(saved){
    const s=saved&&typeof saved==="object"?saved:{};
    return {introSeen:!!s.introSeen,introLogId:typeof s.introLogId==="string"?s.introLogId:null,puzzleReady:!!s.puzzleReady,backSeen:!!s.backSeen,finalHintLevel:Math.max(0,Math.min(3,Math.floor(Number(s.finalHintLevel)||0))),solved:!!s.solved,finalTalkSeen:!!s.finalTalkSeen,finalTalkLogId:typeof s.finalTalkLogId==="string"?s.finalTalkLogId:null,finalEndLogId:typeof s.finalEndLogId==="string"?s.finalEndLogId:null,ended:!!s.ended,epilogueSeen:!!s.epilogueSeen,epilogueLogId:typeof s.epilogueLogId==="string"?s.epilogueLogId:null};
  }
  function r8AuthoredIndex(lines,expandedId){
    // Sentence splitting adds exactly one numeric suffix. Do not use a prefix
    // match: r8_end_02_light and r8_solve_39_player have shorter sibling IDs.
    const authored=String(expandedId||'').replace(/_\d+$/,'');
    return lines.findIndex(source=>source.logId===authored);
  }
  window.showEighthRoom=function(savedState){
    Dialogue.stop();currentScene="room08";GameAudio.syncSceneMusic?.(currentScene);room8State=normalizeR8(savedState);saveGame();
    if(room8State.ended){if(room8State.epilogueSeen)r8EndScreen();else r8Epilogue();return}
    if(room8State.solved&&room8State.finalTalkSeen){r8AfterSolved();return}
    if(room8State.solved&&!room8State.finalTalkSeen){
      r8PuzzleRoom();
      // H01: another slot or title can replace this room during the 80ms delay.
      const resumeState=room8State;
      const resumeScreen=game.querySelector(".r8-empty");
      setTimeout(()=>{
        if(currentScene!=="room08"||room8State!==resumeState||!resumeScreen?.isConnected)return;
        r8SolvedDialogue();
      },80);
      return;
    }
    if(room8State.puzzleReady){r8PuzzleRoom();return}
    r8Living();
    setHud("room08","第八の部屋",()=>"ハナとの最後の時間",()=>{});
    // introSeen was written before completion in older saves. Replay unfinished
    // dialogue (or resume its saved source line) instead of leaving an inert room.
    r8Intro();
  };
  // Four approved Room 8 background frames, all with an identical camera angle.
  // The last frame has no residual particles and only the desk and paper remain.
  const R8_DISSOLVE_IMAGES=[
    "images/background/room08/room08_dissolve_01_full.png",
    "images/background/room08/room08_dissolve_02_start.png",
    "images/background/room08/room08_dissolve_03_mid.png",
    "images/background/room08/room08_dissolve_04_final.png"
  ];
  function r8SetDissolveStage(step,immediate=false){
    const stage=game.querySelector(".r8-dissolve-stage");
    if(!stage)return;
    const next=Math.max(0,Math.min(R8_DISSOLVE_IMAGES.length-1,step));
    if(stage.dataset.dissolveStep===String(next))return;
    stage.dataset.dissolveStep=String(next);
    const img=document.createElement("img");
    img.className="r8-dissolve-frame";
    img.alt="";
    img.decoding="async";
    img.onload=()=>{
      if(!stage.isConnected||stage.dataset.dissolveStep!==String(next))return;
      const previous=[...stage.querySelectorAll(".r8-dissolve-frame")];
      stage.appendChild(img);
      stage.classList.add("has-r8-image");
      if(immediate||previous.length===0)img.classList.add("visible");
      else requestAnimationFrame(()=>requestAnimationFrame(()=>img.classList.add("visible")));
      if(previous.length)setTimeout(()=>previous.forEach(old=>old.remove()),immediate?0:950);
    };
    img.onerror=()=>{ /* Keep the existing frame or CSS fallback if a file is missing. */ };
    img.src=R8_DISSOLVE_IMAGES[next];
  }
  function r8DissolveStepForLog(index,lines){
    const at=id=>lines.findIndex(entry=>entry.logId===id);
    if(index>=at("r8_047"))return 3;
    if(index>=at("r8_039"))return 2;
    if(index>=at("r8_037"))return 1;
    return 0;
  }
  function r8Living(){
    game.innerHTML='<main class="room late-room r8-living" data-hana-pose="seated"><header class="room-header"><p class="room-label">第八の部屋</p><p class="room-color-status">リビング</p></header><section class="late-stage living final-living r8-dissolve-stage"><div class="r8-dissolve-fallback" aria-hidden="true"></div></section></main>';
    r8SetDissolveStage(0,true);
  }
  function r8Intro(){
    const lines=[
        line("r8_entry_01","主人公","……っ。"),
        line("r8_entry_02","ト書き","全身に汗をかいていた。"),
        line("r8_entry_03","ト書き","息を整えようとしても、うまくいかない。"),
        line("r8_entry_04","ト書き","顔を上げると、ハナさんが不安そうな顔でこちらを見つめていた。\nダイニングテーブルの向こうの椅子に、座っている。"),
        line("r8_entry_05","ト書き","見覚えのあるリビングだった。\nさっきまでいた、本棚に囲まれた部屋ではない。"),
        line("r8_entry_06","主人公","……ここは……。"),
        line("r8_entry_07","ト書き","思い出したことを整理しようとする。\nけれど、あの光景と目の前の部屋が、うまく結びつかない。"),
        line("r8_entry_08","主人公","僕たちは……事故に……？"),
        line("r8_entry_09","ト書き","ここが現実ではないことは、最初からわかっていた。\nそれなのに、現実の僕たちが今どうなっているのか、考えたことがなかった。"),
        line("r8_reunion_01","主人公","……ハナさん。"),
        line("r8_reunion_02","主人公","僕たちは、今……どうなっているんですか？"),
        line("r8_reunion_03","ト書き","声に出すと、急に怖くなった。"),
        line("r8_reunion_04","ト書き","さっきまで見えていた光景が、何度も頭をよぎる。\n近づいてくるトラック。\n彼女に向かって伸ばした手。\nその先だけが、どうしても思い出せない。"),
        line("r8_reunion_05","ハナ","……君は、まだ戻れるよ。",{expression:"concern"}),
        line("r8_reunion_06","主人公","戻れる……んですか？"),
        line("r8_reunion_07","ハナ","うん。元の世界に。"),
        line("r8_reunion_08","ト書き","少しだけ、息ができた。"),
        line("r8_reunion_09","ト書き","けれど、聞きたかったのは、それだけじゃなかった。"),
        line("r8_reunion_10","主人公","……彼女は？"),
        line("r8_reunion_11","ト書き","ハナさんは、テーブルに置いた自分の手へ目を落とした。"),
        line("r8_reunion_12","ト書き","重ねていた指を、ゆっくりとほどく。\nそれから、僕を見た。"),
        line("r8_reunion_13","ハナ","……わたしのことも、ちゃんと話すね。",{expression:"concern"}),
        line("r8_reunion_14","ト書き","息が、止まった。"),
        line("r8_reunion_15","主人公","ハナさん……。"),
        line("r8_reunion_16","ト書き","ハナさんは、向かいの椅子を指した。"),
        line("r8_reunion_17","ハナ","ねえ、座って？"),
        line("r8_reunion_18","ト書き","椅子の背に手をかける。\nうまく力が入らなくて、両手で支えながら腰を下ろした。"),
        line("r8_reunion_19","ト書き","テーブルを挟んで、彼女と向かい合う。"),
        line("r8_reunion_20","ト書き","何度も、こうして座っていた。\n食事をして。\n彼女が持ってきた紙を広げて。\nどうでもいいことを話していた。"),
        line("r8_reunion_21","ト書き","目の前にいる人を、もう一度見る。"),
        line("r8_reunion_22","主人公","……やっぱり、君だったんだ。"),
        line("r8_reunion_23","ハナ","うん。"),
        line("r8_reunion_24","ハナ","ずっと、そばにいたよ。"),
        line("r8_recognition_walk","ト書き","何度も隣を歩いた。"),
        line("r8_recognition_voice","ト書き","何度も声を聞いた。"),
        line("r8_recognition_reason","ト書き","ずっと懐かしいと感じていた理由が、ようやくわかった。"),
        line("r8_recognition_answer","主人公","……そうだったんだ"),
        line("r8_recognition_together","主人公","ずっと、一緒にいてくれたんだね"),
        line("r8_reunion_25","ト書き","聞きたいことは、まだたくさんあった。"),
        line("r8_reunion_26","ト書き","どうして、ここにいるのか。\n現実に戻ったら、彼女はどこにいるのか。"),
        line("r8_reunion_27","ト書き","それなのに、次の言葉が出てこない。"),
        line("r8_reunion_28","ト書き","彼女も、すぐには話さなかった。\n僕が顔を上げるまで、向かいの席で待っていた。"),
      line("r8_005","ハナ","ねえ"),
      line("r8_006","主人公","……うん"),
      line("r8_007","ハナ","ここまでの謎解き、どうだった？"),
      line("r8_008","主人公","難しかった、かな。全部忘れてたから"),
      line("r8_009","主人公","でも、思い出したよ"),
      line("r8_010","主人公","……あの謎は全部、君が作ったものだった"),
      line("r8_011","ト書き","ハナは微笑んだ。"),
      line("r8_012","ハナ","うん、そうだよ"),
      line("r8_013","ハナ","私が作った謎"),
      line("r8_014","ハナ","楽しかったでしょ？"),
      line("r8_015","主人公","……"),
      line("r8_016","ハナ","私は楽しかったよ？"),
      line("r8_017","ハナ","やっぱり、君が謎を解けた時の顔、好きだなあ"),
        line("r8_memories_01","ハナ","……あのウサギも、覚えてた？"),
        line("r8_memories_02","主人公","覚えてるよ。"),
        line("r8_memories_03","主人公","クマかと思ったやつ。"),
        line("r8_memories_04","ハナ","だから、ウサギだってば。"),
        line("r8_memories_05","ト書き","少しだけ、彼女の声にいつもの調子が戻った。"),
        line("r8_memories_06","主人公","でも、すぐわかった。"),
        line("r8_memories_07","ハナ","ウサギだって？"),
        line("r8_memories_08","主人公","君が描いた絵だって。"),
        line("r8_memories_09","ハナ","……そこは、ウサギって言ってよ。"),
        line("r8_memories_10","ト書き","彼女が小さく笑った。\n僕も、少しだけ口元が緩む。"),
        line("r8_memories_11","ハナ","散歩に連れ出すのにも、謎を使ったよね。"),
        line("r8_memories_12","主人公","あれは、簡単すぎたよ。"),
        line("r8_memories_13","ハナ","あの日は、あれでよかったの。"),
        line("r8_memories_14","主人公","……うん。"),
        line("r8_memories_15","主人公","外に出て、よかった。"),
        line("r8_memories_16","ト書き","仕事のことばかり考えていた夜。\n何も言わずに、隣を歩いてくれた彼女。"),
        line("r8_memories_17","ト書き","問題の答えより、そのあとのことをよく覚えていた。"),
        line("r8_memories_18","ハナ","……よかった。"),
        line("r8_memories_19","ト書き","同じテーブルで、同じように笑っている。"),
        line("r8_memories_20","ト書き","手を伸ばせば、元の暮らしに戻れそうだった。\nでも、さっきの問いに、まだ答えはもらっていない。"),
      line("r8_018","主人公","……ねえ"),
      line("r8_019","ハナ","ん？"),
      line("r8_020","主人公","聞きたいことがある"),
      line("r8_021","主人公","……あの日のこと"),
      line("r8_022","主人公","事故のこと、ちゃんと話してほしい"),
      line("r8_023","ハナ","……そうだね"),
      line("r8_024","ハナ","ちゃんと話さないとね"),
      line("r8_025","ハナ","……あの日からね"),
      line("r8_026","ハナ","もう、君と一緒に過ごすことはできないの"),
      line("r8_027","ハナ","一緒に散歩に行くことも"),
      line("r8_028","ハナ","くだらないことで喧嘩して、また仲直りすることも"),
      line("r8_029","ハナ","一緒に謎を解くことも"),
      line("r8_030","ト書き","ハナは少し笑おうとする。でも、うまく笑えない。"),
      line("r8_031","ハナ","……君が謎を解けた時の顔を、見ることもできない"),
      line("r8_memory_truth_01","主人公","……僕は、君を助けようとして……。"),
      line("r8_memory_truth_02","ハナ","うん。でも、間に合わなかった。"),
      line("r8_memory_truth_03","ハナ","あの日、私たち、二人とも事故に遭ったんだよ。"),
      line("r8_memory_truth_04","ト書き","赤く染まった視界。その向こうに、倒れた彼女がいた。"),
      line("r8_memory_truth_05","ト書き","あのとき、ほんの少しだけ意識があった。彼女の姿を見て、僕はわかってしまった。"),
      line("r8_memory_truth_06","主人公","……僕、知ってたんだ。"),
      line("r8_memory_truth_07","主人公","君が、もう戻ってこないって。"),
      line("r8_memory_truth_08","主人公","……助けられなかった。"),
      line("r8_memory_truth_09","ハナ","……君は、助けようとしてくれたよ。"),
      line("r8_memory_truth_10","主人公","でも……僕だけが。"),
      line("r8_memory_truth_11","主人公","なのに、思い出せなくなって……。"),
      line("r8_memory_truth_12","ハナ","きっと、思い出すのがつらかったんだね。"),
      line("r8_memory_truth_13","主人公","……だから、最初から君だって言わなかったの？"),
      line("r8_memory_truth_14","ハナ","うん。いきなり全部思い出したら、また君が心を閉ざしちゃいそうで。"),
      line("r8_memory_truth_15","ハナ","だから、一緒に、少しずつ思い出してほしかった。"),
      line("r8_032","ト書き","彼女の名前を呼ぼうとする。けれど、出てこない。"),
      line("r8_033","主人公","……っ"),
      line("r8_034","ト書き","喉まで出かかっているのに。確かに知っているはずなのに。どうしても、その名前だけが思い出せない。"),
      line("r8_035","ト書き","その時。ふと違和感に気づく。彼女の後ろにある棚が、どこかおかしい。"),
      line("r8_036","主人公","……あれ"),
      line("r8_037","ト書き","棚の端が、淡く光っている。目を凝らすと、向こうの壁が透けて見えた。"),
      line("r8_038","主人公","……部屋が……"),
      line("r8_039","ト書き","光の粒が、音もなく宙にほどけていく。"),
      line("r8_040","主人公","……これ、どういうこと？"),
      line("r8_041","ト書き","彼女は消えていく部屋を見回す。少しだけ寂しそうに笑う。"),
      line("r8_042","ハナ","……もう、時間がないみたい"),
        line("r8_time_01","主人公","時間って……。"),
        line("r8_time_02","ハナ","わたしが、こうして君と話していられる時間。"),
        line("r8_time_03","ト書き","テーブルの向こうで、彼女は僕を見ていた。"),
        line("r8_time_04","主人公","……待ってよ。"),
        line("r8_time_05","主人公","まだ、話したいことがある。"),
        line("r8_time_06","ハナ","うん。"),
        line("r8_time_07","ハナ","わたしも、いっぱいあるよ。"),
        line("r8_time_08","ト書き","返ってきた声は、思っていたよりも小さかった。"),
        line("r8_time_09","ト書き","彼女は一度だけ息を吸う。\nそれから、顔を上げた。"),
      line("r8_043","ハナ","だから、最後のお願い！"),
      line("r8_044","主人公","……"),
      line("r8_045","ハナ","最後の謎を解いて"),
        line("r8_stand_01","ト書き","彼女がゆっくりと席を立った。"),
        line("r8_stand_02","ト書き","僕も立ち上がり、テーブルの向こうへ手を伸ばす。"),
        line("r8_stand_03","ト書き","その時、彼女の姿に白い光が重なった。"),
      line("r8_046","ト書き","部屋の景色が、一気に消えていく。"),
      line("r8_047","ト書き","残っていた家具も、椅子も。最後に残ったのは、一つの机だけ。"),
      line("r8_048","主人公","……待って"),
      line("r8_049","ト書き","手を伸ばした先には、もう誰もいなかった。"),
      line("r8_disappear_resolve","主人公","……まだ、終わってない"),
      line("r8_last_paper","ト書き","机の上に、一枚の紙が置かれている。"),
      line("r8_last_reach","ト書き","その紙へ、ゆっくりと手を伸ばした。")
    ];
    const found=lines.findIndex(entry=>entry.logId===room8State.introLogId);
    const start=found<0?0:found;
    const standIndex=lines.findIndex(entry=>entry.logId==='r8_stand_01');
    const goneIndex=lines.findIndex(entry=>entry.logId==='r8_049');
    // Resume directly at the saved visual frame without briefly showing earlier furniture.
    r8SetDissolveStage(r8DissolveStepForLog(start,lines),true);
    Room8Visuals.apply(game.querySelector('.r8-dissolve-stage'),Room8Visuals.intro(lines,start),true);
    showRoomDialog(lines.slice(start),()=>{
      room8State.introSeen=true;room8State.introLogId=null;room8State.puzzleReady=true;
      saveGame();r8PuzzleRoom();
    },entry=>{
      // expandScenario adds sentence suffixes. Store the stable authored ID so
      // page wrapping on another screen cannot shift the saved position.
      const index=r8AuthoredIndex(lines,entry.logId);
      if(index<0)return;
      room8State.introLogId=lines[index].logId;
      const living=game.querySelector('.r8-living');
      if(living){
        const pose=index>=goneIndex?'gone':index>=standIndex?'standing':'seated';
        living.dataset.hanaPose=pose;
        r8SetDissolveStage(r8DissolveStepForLog(index,lines));
        Room8Visuals.apply(living.querySelector('.r8-dissolve-stage'),Room8Visuals.intro(lines,index),index===start);
        const poseLabel=living.querySelector('.r8-table span:last-child');
        if(poseLabel)poseLabel.textContent=pose==='seated'?'ハナが椅子に座っている':pose==='standing'?'ハナが立っている':'一枚の紙';
      }
      saveGame();
    });
  }
  function r8PuzzleRoom(){
    game.innerHTML='<main class="room late-room r8-empty"><header class="room-header"><p class="room-label">第八の部屋</p><p class="room-color-status">静かな部屋</p></header><section class="late-stage empty r8-final-stage"><div class="r8-puzzle-art"><button class="r8-paper-hit" id="r8PaperImage" aria-label="机の上の紙を調べる" title="机の上の紙を調べる"></button></div><div class="r8-last-desk" aria-label="最後に残った机"><div class="r8-last-desk-legs" aria-hidden="true"></div><div class="r8-last-desk-top"><button class="r8-paper" id="r8Paper">一枚の紙</button></div></div></section><p class="explore-status" id="exploreStatus">机の上の紙を調べる。</p></main>';
    document.getElementById("r8Paper").onclick=r8Paper;
    document.getElementById("r8PaperImage").onclick=r8Paper;
    const finalArt=game.querySelector(".r8-puzzle-art");
    const finalImage=document.createElement("img");
    finalImage.className="r8-puzzle-image";
    finalImage.alt="";
    finalImage.onload=()=>{if(finalArt.isConnected){finalArt.prepend(finalImage);finalArt.parentElement.classList.add("has-r8-final-image");}};
    finalImage.onerror=()=>{ /* Retain the interactive CSS desk as a fallback. */ };
    finalImage.src=R8_DISSOLVE_IMAGES[3];
    setHud("room08","最後の謎",()=>"机の上の紙を調べる",()=>{},r8IsFinalClue);
    if(room8State.backSeen)queueMicrotask(r8ArmLogHint);
  }
  function r8Paper(event){
    if(game.querySelector(".r8-letter-overlay"))return;
    const o=document.createElement("div");o.className="device-overlay late-overlay r8-letter-overlay";
    o.innerHTML=`<section class="r8-puzzle r8-letter-dialog" aria-label="最後の謎">
      <button type="button" class="device-close" aria-label="閉じる">×</button>
      <div id="r8PuzzleView" class="r8-letter-layout">
        <div class="r8-letter-desk">
          <div class="r8-letter-sheet" aria-live="polite">
            <div id="r8FrontText"><p>私はだーれだ？</p><p>……わかったら、<br>名前を呼んでね。</p></div>
            <div id="r8BackText" hidden><p>ヒント！</p><p>君のことが<br>一番好きな人だよ。</p></div>
          </div>
          <button type="button" id="r8Back" class="late-sub-action" aria-controls="r8FrontText r8BackText" aria-pressed="false">手紙を裏返す</button>
        </div>
        <div class="r8-system-window">
          <h2 id="r8SystemTitle">解答</h2>
          <div id="r8UnlockedTools" hidden>
            <button type="button" class="late-sub-action" id="r8MarkedRecords">印のついた記録を見る</button>
            <button type="button" class="late-sub-action" id="r8MoreHints" aria-expanded="false" aria-controls="r8AdditionalHint">追加ヒントを見る ＋</button>
            <div id="r8AdditionalHint" hidden>
              <p id="r8MoreHintText" aria-live="polite"></p>
              <button type="button" id="r8NextHint" class="late-sub-action">さらにヒントを見る</button>
            </div>
          </div>
          <label class="r8-answer">答え<input id="r8Answer" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="12"></label>
          <button type="button" class="late-main-action" id="r8Submit">解答</button><p id="r8Feedback" role="status"></p>
        </div>
      </div>
      <div class="r8-record-window" id="r8RecordsView" hidden>
        <header><h2 id="r8RecordsTitle">印のついた記録</h2><button type="button" class="late-sub-action" id="r8BackToPuzzle">謎に戻る</button></header>
        <div id="r8RecordsBody" class="r8-record-scroll"></div>
      </div>
    </section>`;
    const $=sel=>o.querySelector(sel),puzzleView=$("#r8PuzzleView"),recordView=$("#r8RecordsView");
    const flip=$("#r8Back"),recordButton=$("#r8MarkedRecords"),more=$("#r8MoreHints"),next=$("#r8NextHint");
    game.appendChild(o);
    activateDeviceModal(o,event?.currentTarget?.id||"r8Paper",flip);
    const revealTools=()=>{
      $("#r8UnlockedTools").hidden=!room8State.backSeen;
      $("#r8SystemTitle").textContent=room8State.backSeen?"ヒント・解答":"解答";
    };
    revealTools();
    flip.onclick=()=>{
      const back=$("#r8BackText").hidden;
      $("#r8BackText").hidden=!back;$("#r8FrontText").hidden=back;
      flip.textContent=back?"表に戻す":"手紙を裏返す";
      flip.setAttribute("aria-pressed",String(back));
      $(".r8-letter-sheet").classList.toggle("is-reversed",back);
      if(back&&!room8State.backSeen){room8State.backSeen=true;saveGame();r8ArmLogHint();revealTools()}
    };
    const finalHintSteps=[
      "二つの共通点を、漢字一文字ずつで。七つの部屋と、そこで思い出した出来事を振り返ってみよう。",
      "共通点は二つある。一つは目にしてきたもの、もう一つは耳に残っているものだ。",
      "それぞれの共通点を漢字一文字にしてみよう。『ハナ』という呼び名は、本当の名前の最初の漢字から取ったものだよ。その文字を先頭にして、もう一文字を続けてみて。"
    ];
    const hint=$("#r8AdditionalHint");
    const paintHint=()=>{
      $("#r8MoreHintText").textContent=finalHintSteps[room8State.finalHintLevel-1]||"";
      next.hidden=room8State.finalHintLevel>=finalHintSteps.length;
      next.textContent="さらにヒントを見る（"+(room8State.finalHintLevel+1)+"/"+finalHintSteps.length+"）";
    };
    more.onclick=()=>{
      const opening=hint.hidden;hint.hidden=!opening;
      more.setAttribute("aria-expanded",String(opening));
      more.textContent=opening?"追加ヒントを閉じる −":"追加ヒントを見る ＋";
      if(opening&&!room8State.finalHintLevel){room8State.finalHintLevel=1;saveGame()}
      if(opening)paintHint();
    };
    next.onclick=()=>{
      if(room8State.finalHintLevel>=finalHintSteps.length)return;
      room8State.finalHintLevel++;saveGame();paintHint();
      if(next.hidden)more.focus();
    };
    recordButton.onclick=()=>{
      if(!room8State.backSeen)return;
      puzzleView.hidden=true;recordView.hidden=false;
      r8MarkedRecords($("#r8RecordsBody"),$("#r8RecordsTitle"));
      $("#r8BackToPuzzle").focus();
    };
    $("#r8BackToPuzzle").onclick=()=>{recordView.hidden=true;puzzleView.hidden=false;recordButton.focus()};
    const submit=()=>{
      const value=$("#r8Answer").value.trim();
      if(!value){$("#r8Feedback").textContent="……名前を、思い出そう。";return}
      if(!["花音","かのん","カノン"].includes(value)){
        globalThis.GameAudio?.play?.("answerIncorrect");
        $("#r8Feedback").textContent="……違う。僕が呼びたいのは、この名前じゃない。\nもう一度、ここまでの出来事を思い返そう。";return
      }
      o.remove();room8State.solved=true;saveGame();r8SolvedDialogue();
    };
    $("#r8Answer").addEventListener("input",()=>{$("#r8Feedback").textContent=""});
    $("#r8Submit").onclick=submit;
    $("#r8Answer").addEventListener("keydown",e=>{
      if(e.key==="Enter"&&!e.isComposing&&e.keyCode!==229){e.preventDefault();submit()}
    });
  }
  function r8MarkedRecords(body,title){
    const roomLabels=["第一の部屋","第二の部屋","第三の部屋","第四の部屋","第五の部屋","第六の部屋","第七の部屋"];
    const entries=GameLog.list(),seen=new Set();
    const roomOf=e=>Number((e.room||"").match(/^room0([1-7])$/)?.[1]||e.id.match(/^(?:room|r)([1-7])/i)?.[1]||0);
    const make=(tag,value,cls)=>{
      const el=document.createElement(tag);el.textContent=value||"";if(cls)el.className=cls;return el;
    };
    const button=(value,fn,cls)=>{
      const el=make("button",value,cls);el.type="button";el.onclick=fn;return el;
    };
    const rows=entries.filter(e=>r8IsFinalClue(e)&&roomOf(e)&&!seen.has(e.id)&&seen.add(e.id));
    const list=()=>{
      title.textContent="印のついた記録";body.replaceChildren();
      if(!rows.length)body.append(make("p","まだ印のついた記録がありません。"));
      for(let room=1;room<=7;room++){
        const roomRows=rows.filter(e=>roomOf(e)===room);
        if(!roomRows.length)continue;
        body.append(make("h3",roomLabels[room-1]));
        for(const entry of roomRows)body.append(button(entry.text,()=>{
          const offset=body.scrollTop;
          title.textContent=roomLabels[room-1]+"の記録";body.replaceChildren();
          const back=button("一覧に戻る",()=>{list();body.scrollTop=offset;[...body.querySelectorAll(".r8-record-entry")].find(el=>el.dataset.logId===entry.id)?.focus()},"late-sub-action");
          body.append(back);
          const nearby=entries.filter(e=>roomOf(e)===room),i=nearby.indexOf(entry);
          for(const row of nearby.slice(Math.max(0,i-2),i+3)){
            const line=make("p",((row.speaker&&row.speaker!=="ト書き")?row.speaker+"：":"")+row.text,"r8-record-context");
            if(row===entry)line.classList.add("is-marked");
            body.append(line);
          }
          body.scrollTop=0;back.focus();
        },"r8-record-entry"));
        // Retain the focused row when returning from its surrounding context.
        const rendered=[...body.querySelectorAll(".r8-record-entry")].slice(-roomRows.length);
        rendered.forEach((el,i)=>el.dataset.logId=roomRows[i].id);
      }
      body.scrollTop=0;
    };
    list();
  }
  // G01: Each pair is a memory already encountered before the final puzzle.
  // Use exact log IDs (or sentence-split descendants), never broad scene prefixes.
  // Neither the clues nor their order are displayed as the final answer.
  const R8_FINAL_LOG_IDS=[
    // Room 1: pencilled flower mark and music, with optional poster and piano clues.
    "room1_memory_music_room_22","room1_piano_correct_04","room1_poster_03","room1_piano_introduction_02",
    // Room 2: a flower-shaped compliment -> the sound of the trumpet
    "room2_memory_053_flower_01","room2_final_hanamaru","room2_memory_003",
    // Room 3: cherry blossoms -> a ringing phone
    "room3_flashback_34","room3_final_ringtone",
    // Room 4: mandatory completion-view flower narration; optional exhibit and planetarium sound.
    "r4ok3","r4_final_zodiac_flowers","r4f01",
    // Room 5: a flower in the vase -> her humming
    "r5_final_flower","r5_final_humming",
    // Room 6: lavender -> an audible crossing signal
    "r6_final_lavender","r6_final_signal",
    // Room 7: mandatory shelf-completion flower and Bremen title; optional book reading.
    "r7_books_glow_flower","r7_return_bremen","r7_final_pressed_flower","r7_final_bremen"
  ];
  function r8IsFinalClue(entry){
    // Do not draw attention to the answer before the player reads the paper's back.
    if(!room8State.backSeen)return false;
    const id=entry?.id||"";
    return R8_FINAL_LOG_IDS.some(clue=>id===clue||id.startsWith(clue+"_"));
  }
  function r8ArmLogHint(){
    const btn=document.getElementById("gameplayLogButton")||[...game.querySelectorAll(".gameplay-hud-actions button")].find(button=>button.textContent==="記録");
    if(!btn)return;
    btn.classList.add("late-log-pulse");
    btn.title="過去の記録に変化がある";
  }
  function r8SolvedDialogue(){
    const lines=[
      line("r8_solve_01","主人公","……花音(かのん)"),
      line("r8_solve_02","ト書き","少しの沈黙。そして――"),
      line("r8_solve_03","花音","正解！",{logKind:"heroine"}),
      line("r8_return_01","ト書き","聞き慣れた声に、思わず顔を上げた。"),
      line("r8_return_02","ト書き","机の向こうに、彼女が立っていた。"),
      line("r8_return_03","ト書き","いつものように、少し得意そうに笑っている。"),
      line("r8_solve_04","花音","ちゃんと解けたね？",{logKind:"heroine"}),
      line("r8_return_04","ト書き","机を回り込み、彼女のそばへ行く。"),
      line("r8_return_05","ト書き","確かめるように、もう一度その名前を呼んだ。"),
      line("r8_solve_05","主人公","花音……"),
      line("r8_solve_06","主人公","……花音、僕――"),
      line("r8_solve_07","花音","そんなに呼ばなくても、聞こえてるよ",{logKind:"heroine"}),
      line("r8_solve_08","主人公","……思い出した"),
      line("r8_solve_09","主人公","君とのことは、全部思い出したよ"),
      line("r8_solve_10","主人公","花音と出会ったことも、一緒に過ごしたことも"),
      line("r8_solve_11","主人公","喧嘩したことも、仲直りしたことも"),
      line("r8_solve_12","主人公","一緒に謎を解いたことも……全部"),
      line("r8_solve_12_bridge","ト書き","言いたいことは、まだ山ほどあった。でも、いちばん先に伝えたいことは決まっていた。"),
      line("r8_solve_13","主人公","……ずっと、ありがとう"),
      line("r8_solve_14","主人公","僕、花音と一緒にいられてよかった"),
      line("r8_solve_15","主人公","本当に……大好きだよ"),
      line("r8_solve_16","花音","……うん",{logKind:"heroine"}),
      line("r8_solve_17","花音","私もだよ",{logKind:"heroine"}),
      line("r8_solve_18","花音","君と一緒にいられて、すっごく楽しかった",{logKind:"heroine"}),
      line("r8_solve_19","花音","何でもない日も、喧嘩した日も、謎を解いてた時も",{logKind:"heroine"}),
      line("r8_solve_20","花音","全部、大事な思い出",{logKind:"heroine"}),
      line("r8_solve_21","花音","……君のこと、大好きだよ",{logKind:"heroine"}),
      line("r8_solve_22","ト書き","花音は今にも泣き出しそうな顔で、それでも必死に笑顔を作る。"),
      line("r8_solve_23","花音","じゃあ！",{logKind:"heroine"}),
      line("r8_solve_24","花音","最後の謎も解けたし、出口に行かないとね！",{logKind:"heroine"}),
      line("r8_solve_25","花音","脱出成功、おめでとう！",{logKind:"heroine"}),
      line("r8_solve_25_voice","ト書き","最後の一言だけ、少し声が震えていた。"),
      line("r8_solve_26","主人公","……行けない"),
      line("r8_solve_27","花音","え？",{logKind:"heroine"}),
      line("r8_solve_28","主人公","花音を置いて、僕一人でなんて行けない"),
      line("r8_solve_29","主人公","やっと思い出したのに"),
      line("r8_solve_30","主人公","やっと、また名前を呼べたのに……"),
      line("r8_solve_31","ト書き","僕は花音の手を強く握った。"),
      line("r8_solve_32","花音","……一緒には行けないよ",{logKind:"heroine"}),
      line("r8_solve_33","主人公","……"),
      line("r8_solve_34","花音","でも、ずっと一緒にいるよ",{logKind:"heroine"}),
      line("r8_solve_35","花音","……君がそんな顔してたら、私も安心できないよ",{logKind:"heroine"}),
      line("r8_solve_36","花音","笑ってよ",{logKind:"heroine"}),
      line("r8_solve_37","主人公","……花音だって、泣いてるじゃん"),
      line("r8_solve_38","花音","……ほんとだ",{logKind:"heroine"}),
      line("r8_solve_39","ト書き","花音の頬を、涙が静かに伝っていた。"),
      line("r8_solve_39_player","ト書き","僕の頬も、濡れていた。"),
      line("r8_solve_40","主人公","……僕、行くよ"),
      line("r8_solve_41","花音","……うん",{logKind:"heroine"}),
      line("r8_solve_42","主人公","でも、これで終わりにはしない"),
      line("r8_solve_43","主人公","最後の謎が解けても、僕たちの謎解きは終わらない"),
      line("r8_solve_44","主人公","花音が作った謎を、今度は僕がみんなに届ける"),
      line("r8_solve_46","主人公","だから、これからも一緒に謎解きを続けよう"),
      line("r8_solve_47","花音","……うん",{logKind:"heroine"}),
      line("r8_solve_48","花音","楽しみだね",{logKind:"heroine"})
    ];
    const found=lines.findIndex(entry=>entry.logId===room8State.finalTalkLogId);
    const start=found<0?0:found;
    Room8Visuals.apply(game.querySelector('.r8-final-stage'),Room8Visuals.solved(lines,start),true);
    showRoomDialog(lines.slice(start),()=>{
      room8State.finalTalkSeen=true;room8State.finalTalkLogId=null;saveGame();r8AfterSolved();
    },entry=>{
      const index=r8AuthoredIndex(lines,entry.logId);
      if(index<0)return;
      room8State.finalTalkLogId=lines[index].logId;
      Room8Visuals.apply(game.querySelector('.r8-final-stage'),Room8Visuals.solved(lines,index),index===start);
      saveGame();
    });
  }
  function r8Farewell(){
    const lines=[
        line("r8_end_01","ト書き","僕は最後の扉を開いた。"),
        line("r8_end_02","ト書き","扉の向こうへ一歩踏み出し、振り返った。"),
        line("r8_end_02_light","ト書き","花音の姿が、光に包まれていく。"),
        line("r8_end_03","花音",playerName&&playerName!=="主人公"?"じゃあね、"+playerName:"じゃあね",{logKind:"heroine"}),
        line("r8_end_name_01","ト書き","あのとき聞こえなかった名前が、今度ははっきり聞こえた。"),
        line("r8_end_name_02","主人公・心の声","……そうだ。僕の名前だ。",{thought:true}),
        line("r8_end_04","主人公","……花音"),
        line("r8_end_05","ト書き","花音の姿は、光の中へ消えていった。")
    ];
    const found=lines.findIndex(entry=>entry.logId===room8State.finalEndLogId);
    const start=found<0?0:found;
    Room8Visuals.apply(game.querySelector('.r8-exit .late-stage'),Room8Visuals.ending(lines,start),true);
    showRoomDialog(lines.slice(start),()=>{
      room8State.ended=true;room8State.finalEndLogId=null;saveGame();r8EpilogueFade();
    },entry=>{
      const index=r8AuthoredIndex(lines,entry.logId);
      if(index<0)return;
      room8State.finalEndLogId=lines[index].logId;
      Room8Visuals.apply(game.querySelector('.r8-exit .late-stage'),Room8Visuals.ending(lines,index),index===start);
      saveGame();
    });
  }
  function r8AfterSolved(){
    game.innerHTML='<main class="room late-room r8-exit"><header class="room-header"><p class="room-label">第八の部屋</p><p class="room-color-status">出口</p></header><section class="late-stage empty"><button class="r8-final-door" id="r8FinalDoor">最後の扉を開く</button></section></main>';
    document.getElementById("r8FinalDoor").onclick=r8Farewell;
    setHud("room08","第八の部屋",()=>"最後の扉を開く",()=>{});
    if(room8State.finalEndLogId)queueMicrotask(()=>{
      if(currentScene==='room08'&&game.querySelector('.r8-exit')&&!game.querySelector('.room-dialog-overlay'))r8Farewell();
    });
  }
  // The epilogue begins only after the farewell has finished. Save the
  // stage before fading so resuming during the transition cannot skip it.
  function r8EpilogueFade(){
    Dialogue.stop();
    game.innerHTML='<div class="r8-epilogue-fade" aria-label="暗転"></div>';
    // H01: finish this fade only if its own scene and saved state still exist.
    const fadeState=room8State;
    const fadeScreen=game.querySelector(".r8-epilogue-fade");
    setTimeout(()=>{
      if(currentScene!=="room08"||room8State!==fadeState||!fadeScreen?.isConnected)return;
      r8Epilogue();
    },650);
  }
  function r8Epilogue(){
    Dialogue.stop();
    const lines=[
      line("r8_epilogue_01","ト書き","規則的な機械の音が、耳に届く。"),
      line("r8_epilogue_02","ト書き","重いまぶたを、ゆっくりと開いた。"),
      line("r8_epilogue_02_ceiling","ト書き","白い天井が見えた。"),
      line("r8_epilogue_03","主人公・心の声","……戻って、きたんだ。",{thought:true}),
      line("r8_epilogue_04","ト書き","まだ、身体は思うように動かない。それでも、覚えていた。あの部屋のことも、最後に聞いた声も。"),
      line("r8_epilogue_05","ト書き","――それから、しばらくして。"),
      line("r8_epilogue_06","ト書き","退院した僕は、二人で暮らしていた部屋に戻った。"),
      line("r8_epilogue_home_notebook","ト書き","机の上には、彼女が書きためたノートがあった。"),
      line("r8_epilogue_07","ト書き","作りかけの謎。何度も引き直した線。小さな書き込み。ページをめくるたびに、彼女の姿が浮かんだ。"),
      line("r8_epilogue_08","ト書き","パソコンの前に座り、ノートを広げた。"),
      line("r8_epilogue_create_01","ト書き","彼女の書いた謎を、一つずつゲームにしていく。"),
      line("r8_epilogue_create_02","ト書き","思うように動かない仕掛けを、何度も作り直す。"),
      line("r8_epilogue_create_03","ト書き","ノートの見開きに、大きなウサギの絵が描かれていた。"),
      line("r8_epilogue_create_04","主人公","……ウサギの絵も上手くなったな、まだ変だけど"),
      line("r8_epilogue_create_05","ト書き","思わず、小さく笑ってしまった。"),
      line("r8_epilogue_create_06","ト書き","また画面に向き直る。"),
      line("r8_epilogue_09","主人公・心の声","彼女が作った謎を、今度は僕が届けていく。",{thought:true})
    ];
    const found=lines.findIndex(entry=>entry.logId===room8State.epilogueLogId);
    const start=found<0?0:found;
    const placeFor=index=>index>=5?"home":"hospital";
    game.innerHTML='<main class="r8-epilogue-stage" data-place="'+placeFor(start)+'"><p class="r8-epilogue-place">'+(start>=5?"二人の部屋":"病室")+'</p></main>';
    showRoomDialog(lines.slice(start),()=>{
      room8State.epilogueSeen=true;
      room8State.epilogueLogId=null;
      saveGame();
      r8EndScreen();
    },entry=>{
      const index=lines.findIndex(source=>entry.logId===source.logId||entry.logId.startsWith(source.logId+"_"));
      if(index<0)return;
      room8State.epilogueLogId=lines[index].logId;
      const stage=game.querySelector(".r8-epilogue-stage");
      if(stage){
        stage.dataset.place=placeFor(index);
        stage.querySelector(".r8-epilogue-place").textContent=index>=5?"二人の部屋":"病室";
      }
      saveGame();
    });
  }
  function r8EndScreen(){
    Dialogue.stop();
    // Preserve the postgame guide before returning from the ending.
    window.PuzzleGuide?.markCleared?.();
    EndingCredits.fromEpilogue(game,()=>showTitle());
  }
})();


