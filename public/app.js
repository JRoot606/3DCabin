const prints = [
  { id: "tiny-dragon", name: "Tiny Dragon", description: "Pocket-sized dragon buddy. Great desk guardian.", price: 12.00, image: "https://placehold.co/600x400/1e293b/38bdf8?text=Tiny+Dragon" },
  { id: "desk-plant-pot", name: "Desk Plant Pot", description: "A cute mini pot for succulents (or paperclips).", price: 10.00, image: "https://placehold.co/600x400/1e293b/22c55e?text=Desk+Plant+Pot" },
  { id: "cable-organizer", name: "Cable Organizer", description: "Tame the cable jungle. Clips onto your desk.", price: 6.50, image: "https://placehold.co/600x400/1e293b/f59e0b?text=Cable+Organizer" },
  { id: "mini-sci-fi-crate", name: "Mini Sci‑Fi Crate", description: "A tiny storage crate prop for minis & tabletop vibes.", price: 8.00, image: "https://placehold.co/600x400/1e293b/a78bfa?text=Mini+Sci-Fi+Crate" },
  { id: "phone-stand", name: "Phone Stand", description: "Simple stand for video calls or watching stuff.", price: 9.00, image: "https://placehold.co/600x400/1e293b/f472b6?text=Phone+Stand" },
  { id: "keychain-tag", name: "Keychain Tag", description: "Custom name tag style keychain (notes for text!).", price: 5.00, image: "https://placehold.co/600x400/1e293b/60a5fa?text=Keychain+Tag" }
];

const printsDiv = document.getElementById("prints");
const printSelect = document.getElementById("printId");
const form = document.getElementById("orderForm");
const statusBox = document.getElementById("status");

function renderPrints() {
  printsDiv.innerHTML = prints.map(p => `
    <article class="card">
      <img src="${p.image}" alt="${p.name}">
      <div class="card-body">
        <h3 class="card-title">${p.name}</h3>
        <p class="card-desc">${p.description}</p>
        <div class="card-price">$${p.price.toFixed(2)}</div>
      </div>
    </article>
  `).join("");
}

function populateDropdown() {
  prints.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.name} — $${p.price.toFixed(2)}`;
    printSelect.appendChild(opt);
  });
}

function showStatus(type, message) {
  statusBox.classList.remove("hidden", "ok", "bad");
  statusBox.classList.add(type);
  statusBox.textContent = message;
}

function clearStatus() {
  statusBox.classList.add("hidden");
  statusBox.textContent = "";
  statusBox.classList.remove("ok", "bad");
}

function validate(data) {
  if (!data.printId) return "Please choose a print.";
  if (!Number.isInteger(data.quantity) || data.quantity <= 0) return "Quantity must be a whole number greater than 0.";
  if (!data.customerName.trim()) return "Please enter your name.";
  if (!data.email.trim()) return "Please enter your email.";
  if (!data.shippingAddress.trim()) return "Please enter your shipping address.";
  return null;
}

renderPrints();
populateDropdown();

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearStatus();

  const data = {
    printId: document.getElementById("printId").value,
    quantity: Number(document.getElementById("quantity").value),
    customerName: document.getElementById("customerName").value,
    email: document.getElementById("email").value,
    shippingAddress: document.getElementById("shippingAddress").value,
    notes: document.getElementById("notes").value
  };

  const error = validate(data);
  if (error) return showStatus("bad", "⚠️ " + error);

  try {
    const res = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    const result = await res.json();

    if (!res.ok || !result.ok) {
      return showStatus("bad", "❌ " + (result.message || "Something went wrong."));
    }

    showStatus("ok", "✅ " + result.message);
    form.reset();
    document.getElementById("quantity").value = 1;

  } catch (err) {
    console.error(err);
    showStatus("bad", "❌ Network error. Is the server running?");
  }
});
