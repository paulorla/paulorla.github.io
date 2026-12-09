// Email is assembled in the browser so spam bots can't scrape it.
(function () {
  var user = "paulo", domain = "inf.ufpr.br";
  var p = document.getElementById("mail");
  if (p && user) {
    var addr = user + "@" + domain;
    var a = document.createElement("a");
    a.href = "mailto:" + addr;
    a.textContent = addr;
    p.textContent = "Email: ";
    p.appendChild(a);
    p.hidden = false;
  }
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();
})();
