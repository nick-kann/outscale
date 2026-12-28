// Eight-bit island skyline, painted once at one third resolution.
(() => {
  const sky = document.createElement("canvas");
  sky.id = "arcade-sky";
  sky.setAttribute("aria-hidden", "true");
  document.body.prepend(sky);
  const ctx = sky.getContext("2d");
  function paint() {
    const w = sky.width = Math.ceil(innerWidth / 3);
    const h = sky.height = Math.ceil(innerHeight / 3);
    let seed = 13;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < w*h/470; i++) {
      const x = Math.floor(random()*w), y = Math.floor(random()*h);
      ctx.fillStyle = i % 9 ? "#cf94cc66" : "#ffdb8e";
      ctx.fillRect(x, y, 1, 1);
      if (!(i % 9)) {
        ctx.fillStyle = "#ffbd8966";
        ctx.fillRect(x-1,y,3,1);
        ctx.fillRect(x,y-1,1,3);
      }
    }
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = ["#42204b", "#271839", "#160e27"][j];
      let height = 0;
      for (let x = 0; x < w; x++) {
        height = height*.94 + Math.floor(random()*5)-2;
        const y = Math.floor(h*(.65+.11*j+.16*Math.sin(Math.PI*x/w))+height+9*Math.sin(x/13+j*9));
        ctx.fillRect(x,y,1,h-y);
        if (random()<.08) {
          const n = 5+Math.floor(random()*16);
          ctx.fillRect(x,y-n,5,n+10);
          for (let r=0;r<5;r++) ctx.fillRect(x+2-Math.floor(r/2),y-n-5+r,1+2*Math.floor(r/2),1);
        }
      }
    }
  }
  paint();
  addEventListener("resize",paint);
})();
