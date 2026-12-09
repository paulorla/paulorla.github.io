// The email address is never written in the page. It is put together in the browser
// and only after the visitor asks for it, so scrapers that read the page or run the
// script without clicking do not get it.
(function () {
  var parts = ["br", "ufpr", "paulorla"];                    // reversed on purpose
  var p = document.getElementById("mail");
  if (p) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "linkbtn";
    btn.textContent = "Show email address";
    btn.addEventListener("click", function () {
      var addr = parts[2] + "@" + parts[1] + "." + parts[0];
      var a = document.createElement("a");
      a.href = "mailto:" + addr;
      a.textContent = addr;
      p.textContent = "Email: ";
      p.appendChild(a);
      a.focus();
    });
    p.textContent = "Email: ";
    p.appendChild(btn);
    p.hidden = false;
  }
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();
})();
