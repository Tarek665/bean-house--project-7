const $ = s => document.querySelector(s);
const on = (s, ev, fn) => { const el = $(s); if (el) el.addEventListener(ev, fn); };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

// Footer year and mobile menu
$("#year").textContent = new Date().getFullYear();
on("#menuBtn", "click", e => e.currentTarget.setAttribute("aria-expanded", $("#menu").classList.toggle("open")));

// Order counter
let order = read("order", []);
function showOrder() {
  if (!$("#count")) return;
  $("#count").textContent = order.length;
  $("#total").textContent = order.reduce((sum, i) => sum + i.price, 0);
}
document.querySelectorAll(".add").forEach(btn => btn.addEventListener("click", () => {
  const price = parseInt(btn.parentElement.querySelector(".price").textContent, 10);
  order.push({ name: btn.dataset.item, price });
  save("order", order); showOrder();
}));
on("#clear", "click", () => { order = []; save("order", order); showOrder(); });
showOrder();

// English / Arabic switch
on("#langBtn", "click", e => {
  document.querySelectorAll("[data-lang]").forEach(s => s.hidden = !s.hidden);
  e.target.textContent = $('[data-lang="en"]').hidden ? "English" : "العربية";
});

// Forms (front-end demo only: a real site must check accounts on a server)
function message(form, text, ok) {
  const p = form.querySelector(".msg");
  p.textContent = text; p.className = "msg " + (ok ? "ok" : "error");
}
async function hash(text) {
  const data = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(data), b => b.toString(16).padStart(2, "0")).join("");
}
on("#signupForm", "submit", async e => {
  e.preventDefault();
  const f = e.target, email = f.email.value.trim().toLowerCase();
  if (f.password.value !== f.confirm.value) return message(f, "Passwords do not match.", false);
  const users = read("users", []);
  if (users.some(u => u.email === email)) return message(f, "This email is already registered.", false);
  users.push({ name: f.elements.name.value.trim(), email, password: await hash(email + f.password.value) });
  if (!save("users", users)) return message(f, "Your browser blocked storage.", false);
  f.reset(); message(f, "Account created. You can sign in now.", true);
});
on("#signinForm", "submit", async e => {
  e.preventDefault();
  const f = e.target, email = f.email.value.trim().toLowerCase();
  const secret = await hash(email + f.password.value);
  const user = read("users", []).find(u => u.email === email && u.password === secret);
  message(f, user ? "Welcome back, " + user.name + "!" : "Wrong email or password.", Boolean(user));
});
on("#contactForm", "submit", e => {
  e.preventDefault(); e.target.reset();
  message(e.target, "Thank you! Your message was received (demo only).", true);
});
