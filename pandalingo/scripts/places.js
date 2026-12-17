// Index order follows the source artwork. Existing vector scenes remain available offline.
const placeArt = new Map(['Library','Canteen','Playground','Garden','Sports Hall','The Kitchen'].map((name,i)=>[name,'art/room-'+i+'.webp']));
document.addEventListener('load',event=>{
  if(event.target.matches?.('img.model')) event.target.classList.add('ready');
},true);
