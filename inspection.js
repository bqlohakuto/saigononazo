/* Key items are inspected manually, independently of dialogue AUTO. */
(function(){
 let inspectionSequence=0;

 window.showItemInspection=function({container,item,onContinue,onClose}){
  if(!container||!item)throw new TypeError("An inspection container and item are required.");

  const opener=document.activeElement;
  const room=container.querySelector(".room");
  const wasInert=room?.inert||false;
  if(room)room.inert=true;
  const frames=item.frames?.length?item.frames:[item];
  let frameIndex=0;
  const overlay=document.createElement("div");
  overlay.className="inspection-overlay";

  const panel=document.createElement("section");
  panel.className="inspection-panel";
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-modal","true");

  const title=document.createElement("h2");
  title.className="inspection-title";
  title.id=`inspection-title-${++inspectionSequence}`;
  title.textContent=item.label;
  panel.setAttribute("aria-labelledby",title.id);

  const closeButton=document.createElement("button");
  closeButton.type="button";
  closeButton.className="inspection-close";
  closeButton.setAttribute("aria-label","戻る");
  closeButton.textContent="戻る";

  const artButton=document.createElement("button");
  artButton.type="button";
  artButton.className="inspection-art-button";
  artButton.setAttribute("aria-label",`${item.label}を確認して次へ`);

  let image;
  let cropView;
  if(frames[0].image){
   image=document.createElement("img");
   image.className="inspection-image";
   image.src=frames[0].image;
   image.alt=frames[0].label;
   title.textContent=frames[0].label;
   image.draggable=false;
   artButton.append(image);
   if(frames[0].crop){
    const frame=frames[0],[x,y,w,h]=frame.crop,ratio=w*(frame.imageAspect||1.5)/h;
    cropView=document.createElement("span");
    cropView.className="inspection-crop";
    cropView.style.aspectRatio=String(ratio);
    cropView.style.width=`min(100%, ${ratio*100}cqh)`;
    Object.assign(image.style,{position:"absolute",left:`${-x/w*100}%`,top:`${-y/h*100}%`,width:`${100/w}%`,height:`${100/h}%`,objectFit:"fill"});
    cropView.append(image);
    for(const layer of frame.layers||[]){
     const [lx,ly,lw,lh]=layer.rect;
     const holder=document.createElement("span");holder.className="inspection-art-layer";
     Object.assign(holder.style,{left:`${(lx-x)/w*100}%`,top:`${(ly-y)/h*100}%`,width:`${lw/w*100}%`,height:`${lh/h*100}%`});
     const layerImage=document.createElement("img");layerImage.src=layer.image;layerImage.alt="";layerImage.draggable=false;
     if(layer.paper)holder.classList.add("poster-paper-content");
     if(layer.phoneOnDesk)holder.classList.add("phone-on-desk");
     holder.append(layerImage);cropView.append(holder);
    }
    artButton.append(cropView);
   }
  }else{
   const placeholder=document.createElement("div");
   placeholder.className="inspection-placeholder";
   if(item.id==="piano")placeholder.classList.add("piano-preview");
   if(item.id==="poster")placeholder.classList.add("poster-preview");
   placeholder.setAttribute("aria-hidden","true");
   artButton.append(placeholder);
  }

  const help=document.createElement("p");
  help.className="inspection-help";
  help.textContent="画像をクリックして次へ進む";
  panel.append(title,closeButton,artButton,help);
  overlay.append(panel);

  let finished=false;
  const observer=new MutationObserver(()=>{
   if(!overlay.isConnected)finish("destroy");
  });

  function restoreOpener(){
   if(opener instanceof HTMLElement&&opener.isConnected&&!opener.matches(":disabled")&&!opener.closest("[hidden], [inert]")){
    opener.focus({preventScroll:true});
   }
  }

  function finish(action){
   if(finished)return;
   finished=true;
   observer.disconnect();
   closeButton.removeEventListener("click",close);
   overlay.removeEventListener("click",onBackdropClick);
   artButton.removeEventListener("click",proceed);
   document.removeEventListener("keydown",onKeyDown,true);
   document.removeEventListener("focusin",onFocusIn,true);
   overlay.remove();
   if(room)room.inert=wasInert;
   if(action==="continue"){
    restoreOpener();
    // Keep the enlarged object behind the shared dialogue until that dialogue ends.
    let focus;
    if(typeof onContinue==="function"&&typeof artButton.cloneNode==="function"){
     container.querySelector(".inspection-focus-background")?.remove();
     focus=document.createElement("div");focus.className="inspection-focus-background";focus.dataset.item=item.id||"";focus.setAttribute("aria-hidden","true");
     const art=artButton.cloneNode(true);art.disabled=true;art.tabIndex=-1;focus.append(art);container.append(focus);
    }
    if(typeof onContinue==="function")onContinue();
    if(!container.querySelector(".room-dialog-overlay"))focus?.remove();
   }else if(action==="close"){
    if(typeof onClose==="function")onClose();
    restoreOpener();
   }
  }

  function close(event){
   event?.stopPropagation();
   finish("close");
  }
  function onBackdropClick(event){
   if(event.target===overlay)close(event);
  }
  function proceed(event){
   event.stopPropagation();
   if(frameIndex+1<frames.length){
    const frame=frames[++frameIndex];
    image.src=frame.image;
    image.alt=frame.label;
    title.textContent=frame.label;
    return;
   }
   finish("continue");
  }

  function onKeyDown(event){
   if(document.querySelector(".design-overlay,.save-slot-overlay"))return;
   if(event.key==="Escape"){
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
   }else if(event.key==="Tab"){
    event.preventDefault();
    event.stopImmediatePropagation();
    // There are exactly two controls; keep both directions inside the dialog.
    if(document.activeElement===artButton)closeButton.focus();
    else if(document.activeElement===closeButton)artButton.focus();
    else (event.shiftKey?artButton:closeButton).focus();
   }
  }

  function onFocusIn(event){
   if(document.querySelector(".design-overlay,.save-slot-overlay"))return;
   if(!finished&&!panel.contains(event.target))artButton.focus({preventScroll:true});
  }

  closeButton.addEventListener("click",close);
  overlay.addEventListener("click",onBackdropClick);
  artButton.addEventListener("click",proceed);
  container.append(overlay);
  document.addEventListener("keydown",onKeyDown,true);
  document.addEventListener("focusin",onFocusIn,true);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  artButton.focus({preventScroll:true});

  return {close,destroy:()=>finish("destroy")};
 };
})();

