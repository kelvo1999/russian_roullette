
const chambers=document.querySelectorAll(".chamber");
const spin=document.querySelector(".spin");
const status=document.querySelector(".status");

let trap=0;
let score=0;
let lives=3;
let spinning=false;

spin.onclick=()=>{

if(spinning) return;

trap=Math.floor(Math.random()*6);

status.innerHTML="🌀 Spinning...";

chambers.forEach(btn=>{
btn.disabled=false;
btn.classList.remove("safe","boom");
});

spinning=true;

setTimeout(()=>{
status.innerHTML="Choose a chamber!";
},1000);

}

chambers.forEach((btn,index)=>{

btn.onclick=()=>{

if(!spinning) return;

btn.disabled=true;

if(index===trap){

btn.innerHTML="💥";
btn.classList.add("boom");

lives--;

document.getElementById("lives").innerHTML=lives;

status.innerHTML="💥 Unlucky!";

if(lives<=0){

status.innerHTML="☠️ Game Over";

chambers.forEach(b=>b.disabled=true);

spin.disabled=true;

}

}else{

btn.innerHTML="⭐";
btn.classList.add("safe");

score+=100;

document.getElementById("score").innerHTML=score;

status.innerHTML="🎉 Safe! +100";

}

spinning=false;

}

});