// Index order follows the source artwork. Existing vector scenes remain available offline.
const placeArt = new Map(['Library','Canteen','Playground','Garden','Sports Hall','The Kitchen'].map((name,i)=>[name,'art/room-'+i+'.webp']));
document.addEventListener('load',event=>{
  if(event.target.matches?.('img.model')) event.target.classList.add('ready');
},true);

const collections = {
  pets: ['Cute Dog','Black Cat','Blue Bird','Little Fish','White Rabbit','Green Turtle'],
  school: ['My Teacher','Good Student','Best Friend','Big School','Little Boy','Little Girl'],
  intro: ['What is your name?','My name is Panda.','How are you?','I am fine.','Nice to meet you.','Hello!']
};
for (const [group, names] of Object.entries(collections)) {
  names.forEach((name,i)=>placeArt.set(name,`art/${group}-${i}.webp`));
}
