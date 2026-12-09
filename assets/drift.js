// Concept drift animation
(function(){
  var cv = document.getElementById("drift"), ctx = cv.getContext("2d"),
      sl = document.getElementById("t"), W = cv.width, H = cv.height;
  function rnd(seed){ return function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  var r = rnd(42), pts = [];
  function gauss(){ return (r()+r()+r()+r()-2) * 1.1; }
  for(var i = 0; i < 90; i++){ pts.push({c: i % 2, x: gauss()*0.55, y: gauss()*0.55}); }
  var ROSE = "#ff4d79", TEAL = "#2fc4b2";
  function draw(t){            // t in 0..1
    var ang = t * Math.PI * 0.62, s = Math.min(W, H) * 0.19;
    ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.translate(W/2, H/2);
    // boundaries: old (dashed, fixed) and adapted (solid, rotates with the data)
    function line(a, dash){
      ctx.beginPath(); ctx.setLineDash(dash);
      ctx.moveTo(-Math.sin(a)*W, Math.cos(a)*W); ctx.lineTo(Math.sin(a)*W, -Math.cos(a)*W);
      ctx.stroke();
    }
    ctx.lineWidth = 2; ctx.strokeStyle = "#8a8ea3"; line(0, [7, 6]);
    ctx.strokeStyle = "#f2f3f8"; line(ang, []);
    // points
    pts.forEach(function(p){
      var cx = (p.c ? 1 : -1) * 1.25, a = ang;
      var x = cx + p.x, y = p.y;
      var rx = x * Math.cos(a) - y * Math.sin(a), ry = x * Math.sin(a) + y * Math.cos(a);
      var px = rx * s, py = ry * s;
      var oldSide = px > 0 ? 1 : 0;          // old boundary is the vertical line x = 0
      ctx.beginPath(); ctx.arc(px, py, 6, 0, 7);
      ctx.fillStyle = p.c ? TEAL : ROSE; ctx.fill();
      if(oldSide !== p.c){ ctx.lineWidth = 2; ctx.setLineDash([]); ctx.strokeStyle = "#fff";
        ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.stroke(); }
    });
    ctx.restore();
  }
  // Static at rest: it only moves when the visitor moves the slider.
  var START = 0.55;
  sl.value = START * 100;
  draw(START);
  sl.addEventListener("input", function(){ draw(sl.value / 100); });
})();
