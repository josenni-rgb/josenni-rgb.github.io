(function () {
  "use strict";
  var KEY = "oms-scans-audience";

  function setRole(role) {
    var next = role === "helper" ? "helper" : "patient";
    document.documentElement.setAttribute("data-audience", next);
    try {
      sessionStorage.setItem(KEY, next);
    } catch (e) {}
    var buttons = document.querySelectorAll("[data-role]");
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      btn.setAttribute("aria-pressed", btn.getAttribute("data-role") === next ? "true" : "false");
    }
  }

  var saved = "";
  try {
    saved = sessionStorage.getItem(KEY) || "";
  } catch (e) {}
  setRole(saved);

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-role]");
    if (!btn) return;
    setRole(btn.getAttribute("data-role"));
  });
})();
