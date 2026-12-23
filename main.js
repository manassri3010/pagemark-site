(function () {
  "use strict";

  var ENDPOINT = "https://formsubmit.co/ajax/d5c6acdb7593ed67104ba3393828d2b7";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var form = document.getElementById("pilot-form");
  if (!form) return;

  var ask = document.getElementById("ask");
  var thanks = document.getElementById("thanks");
  var again = document.getElementById("again");
  var send = document.getElementById("send");
  var sendLabel = send.querySelector(".send-label");
  var msg = document.getElementById("form-msg");
  var groups = form.querySelectorAll('[role="radiogroup"]');

  /* Radio-style pill groups: click, arrow keys, Home/End, roving tabindex. */
  function select(group, chip, focus) {
    var chips = group.querySelectorAll('[role="radio"]');
    for (var i = 0; i < chips.length; i++) {
      var on = chips[i] === chip;
      chips[i].setAttribute("aria-checked", String(on));
      chips[i].tabIndex = on ? 0 : -1;
    }
    if (focus) chip.focus();
  }

  Array.prototype.forEach.call(groups, function (group) {
    var chips = Array.prototype.slice.call(group.querySelectorAll('[role="radio"]'));
    var current = chips.filter(function (c) { return c.getAttribute("aria-checked") === "true"; })[0] || chips[0];
    select(group, current, false);

    chips.forEach(function (chip, i) {
      chip.addEventListener("click", function () { select(group, chip, false); });
      chip.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = chips[(i + 1) % chips.length];
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = chips[(i - 1 + chips.length) % chips.length];
        else if (e.key === "Home") next = chips[0];
        else if (e.key === "End") next = chips[chips.length - 1];
        else if (e.key === " " || e.key === "Enter") { e.preventDefault(); select(group, chip, false); return; }
        if (next) { e.preventDefault(); select(group, next, true); }
      });
    });
  });

  function groupValue(name) {
    var g = form.querySelector('[data-name="' + name + '"]');
    var on = g && g.querySelector('[aria-checked="true"]');
    return on ? on.getAttribute("data-value") : "";
  }

  function field(name) { return form.elements[name]; }

  function setInvalid(input, bad) {
    if (bad) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function clearMsg() { msg.textContent = ""; }

  function showErrors(list) {
    clearMsg();
    var p = document.createElement("span");
    p.textContent = "Please check the form:";
    var ul = document.createElement("ul");
    list.forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });
    msg.appendChild(p);
    msg.appendChild(ul);
  }

  function showSendError(text) {
    clearMsg();
    var span = document.createElement("span");
    span.textContent = text + " ";
    var retry = document.createElement("button");
    retry.type = "button";
    retry.className = "retry";
    retry.textContent = "Try again";
    retry.addEventListener("click", submit);
    msg.appendChild(span);
    msg.appendChild(retry);
  }

  function validate() {
    var errors = [];
    var first = null;
    var name = field("name"), firm = field("firm"), email = field("email");

    var badName = !name.value.trim();
    var badFirm = !firm.value.trim();
    var badEmail = !EMAIL_RE.test(email.value.trim());

    setInvalid(name, badName);
    setInvalid(firm, badFirm);
    setInvalid(email, badEmail);

    if (badName) { errors.push("Add your name."); first = first || name; }
    if (badFirm) { errors.push("Add your firm's name."); first = first || firm; }
    if (badEmail) {
      errors.push(email.value.trim() ? "That email address doesn't look right." : "Add an email we can reach you at.");
      first = first || email;
    }
    return { errors: errors, first: first };
  }

  var slowTimer = null;

  function setSending(on) {
    clearTimeout(slowTimer);
    if (on) slowTimer = setTimeout(function () { sendLabel.textContent = "Still sending…"; }, 6000);
    send.disabled = on;
    send.setAttribute("aria-busy", String(on));
    sendLabel.textContent = on ? "Sending…" : "Send request";
  }

  function showThanks() {
    ask.hidden = true;
    thanks.hidden = false;
    var h = thanks.querySelector("h2");
    if (h) h.focus();
  }

  function submit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (send.disabled) return;

    var v = validate();
    if (v.errors.length) {
      showErrors(v.errors);
      v.first.focus();
      return;
    }
    clearMsg();

    var payload = {
      name: field("name").value.trim(),
      firm: field("firm").value.trim(),
      lawyers: groupValue("lawyers"),
      city: field("city").value.trim(),
      run_where: groupValue("run_where"),
      email: field("email").value.trim(),
      question: field("question").value.trim(),
      _subject: "New Pagemark pilot request",
      _template: "table",
      _honey: field("_honey").value
    };

    setSending(true);
    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          var ok = res.ok && (data.success === true || data.success === "true");
          if (!ok) throw new Error((data && data.message) || "Request failed");
        });
      })
      .then(function () {
        setSending(false);
        form.reset();
        showThanks();
      })
      .catch(function () {
        setSending(false);
        showSendError("We couldn't send your request. Check your connection and try again, or email manassri3010@gmail.com.");
      });
  }

  form.addEventListener("submit", submit);

  ["name", "firm", "email"].forEach(function (n) {
    field(n).addEventListener("input", function () {
      if (field(n).getAttribute("aria-invalid") === "true") validate();
    });
  });

  again.addEventListener("click", function () {
    thanks.hidden = true;
    ask.hidden = false;
    clearMsg();
    Array.prototype.forEach.call(groups, function (g) {
      select(g, g.querySelector('[role="radio"]'), false);
    });
    field("name").focus();
  });
})();
