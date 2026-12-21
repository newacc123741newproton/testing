
"use strict";

/* =========================================
   PINBOARD — COMPLETE JAVASCRIPT
   ========================================= */

const photo = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=85`;

const initialPins = [
  {id:1,title:"Modern Minimalist Living",category:"Interior",description:"Beautiful warm minimalist living room inspiration.",image:photo("photo-1600210492486-724fe5c67fb0"),author:"Studio Living",likes:120},
  {id:2,title:"A Perfect Morning Coffee",category:"Food",description:"A peaceful coffee moment.",image:photo("photo-1495474472287-4d71bcdd2085"),author:"Daily Ritual",likes:95},
  {id:3,title:"Dreamy Coastal Escape",category:"Travel",description:"A beautiful beach destination.",image:photo("photo-1507525428034-b723cf961d3e"),author:"Travel Notes",likes:210},
  {id:4,title:"Modern Fashion Moodboard",category:"Fashion",description:"Timeless outfit inspiration.",image:photo("photo-1483985988355-763728e1935b"),author:"Style Edit",likes:180},
  {id:5,title:"Creative Art Inspiration",category:"Art",description:"Color, texture and creativity.",image:photo("photo-1541961017774-22349e4a1262"),author:"Art Studio",likes:74},
  {id:6,title:"Beautiful Green Nature",category:"Nature",description:"A little nature inspiration.",image:photo("photo-1441974231531-c6227db76b6e"),author:"Earth Stories",likes:150},
  {id:7,title:"Architecture Details",category:"Interior",description:"Contemporary architecture inspiration.",image:photo("photo-1600607687939-ce8a6c25118c"),author:"Design Daily",likes:90},
  {id:8,title:"Fresh Healthy Breakfast",category:"Food",description:"A delicious and colorful breakfast.",image:photo("photo-1490645935967-10de6ba17061"),author:"Kitchen Notes",likes:132},
  {id:9,title:"Mountain Adventure",category:"Travel",description:"Find your next adventure.",image:photo("photo-1464822759023-fed622ff2c3b"),author:"Explore More",likes:250},
  {id:10,title:"Elegant Workspace",category:"Interior",description:"A productive and inspiring workspace.",image:photo("photo-1497366754035-f200968a6e72"),author:"Workspace Lab",likes:165},
  {id:11,title:"Floral Art",category:"Art",description:"Beautiful flowers and natural colors.",image:photo("photo-1490750967868-88aa4486c946"),author:"Bloom",likes:86},
  {id:12,title:"City Photography",category:"Travel",description:"Urban photography inspiration.",image:photo("photo-1519501025264-65ba15a82390"),author:"City Frames",likes:117}
];

/* =========================================
   APPLICATION STATE
   ========================================= */

function loadData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Could not load:", key, error);
    return fallback;
  }
}

let pins = loadData("pb_pins", initialPins);
let saved = loadData("pb_saved", []);
let collections = loadData("pb_collections", []);

let page = "home";
let category = "All";
let uploadImage = "";
let currentPin = null;

/* =========================================
   STORAGE
   ========================================= */

function persist() {
  try {
    localStorage.setItem("pb_pins", JSON.stringify(pins));
    localStorage.setItem("pb_saved", JSON.stringify(saved));
    localStorage.setItem("pb_collections", JSON.stringify(collections));
  } catch (error) {
    console.error("Storage error:", error);
    toast("Storage is full. Try a smaller image.");
  }
}

/* =========================================
   UTILITIES
   ========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function toast(message) {
  const element = document.getElementById("toast");
  if (!element) return;

  element.textContent = message;
  element.style.display = "block";

  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    element.style.display = "none";
  }, 2500);
}

function closeModal(id) {
  const element = document.getElementById(id);
  if (element) element.style.display = "none";
}

function openModal(id) {
  const element = document.getElementById(id);
  if (element) element.style.display = "flex";
}

/* =========================================
   PIN RENDERING
   ========================================= */

function renderPins() {
  const grid = document.getElementById("pinGrid");
  const search = document.getElementById("search");
  const heading = document.getElementById("heading");
  const sortElement = document.getElementById("sort");

  if (!grid) return;

  let list = [...pins];

  if (page === "saved") {
    list = list.filter(pin => saved.includes(pin.id));
  }

  if (category !== "All") {
    list = list.filter(pin => pin.category === category);
  }

  const query = search?.value.trim().toLowerCase() || "";

  if (query) {
    list = list.filter(pin =>
      [
        pin.title,
        pin.description,
        pin.category,
        pin.author
      ].join(" ").toLowerCase().includes(query)
    );
  }

  const sort = sortElement?.value || "popular";

  if (sort === "popular") {
    list.sort((a, b) => b.likes - a.likes);
  }

  if (sort === "newest") {
    list.sort((a, b) => b.id - a.id);
  }

  if (sort === "oldest") {
    list.sort((a, b) => a.id - b.id);
  }

  if (heading) {
    const titles = {
      home: "Discover ideas",
      explore: "Explore inspiration",
      saved: "Your saved pins"
    };

    heading.textContent = titles[page] || "Discover ideas";
  }

  if (!list.length) {
    grid.innerHTML = `
      <div class="empty">
        <h2>Nothing found</h2>
        <p>Try another search or explore a different category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = list.map(pin => `
    <article class="pin">
      <img
        src="${escapeHTML(pin.image)}"
        alt="${escapeHTML(pin.title)}"
        loading="lazy"
        onclick="openViewer(${Number(pin.id)})"
        onerror="this.src='https://placehold.co/600x800?text=Image'"
      >

      <div class="pin-info" onclick="openViewer(${Number(pin.id)})">
        <h3>${escapeHTML(pin.title)}</h3>
        <p>${escapeHTML(pin.category)} · ${escapeHTML(pin.author)}</p>
      </div>

      <div class="pin-actions">
        <button
          class="secondary"
          onclick="likePin(${Number(pin.id)})"
          aria-label="Like pin"
        >
          ♡ ${Number(pin.likes)}
        </button>

        <button
          class="primary"
          onclick="savePin(${Number(pin.id)})"
        >
          ${saved.includes(pin.id) ? "Saved" : "Save"}
        </button>
      </div>
    </article>
  `).join("");
}

/* =========================================
   CATEGORY FILTER
   ========================================= */

function setCategory(value, button) {
  category = value;

  document.querySelectorAll(".categories button")
    .forEach(element => element.classList.remove("active"));

  if (button) button.classList.add("active");

  renderPins();
}

/* =========================================
   NAVIGATION
   ========================================= */

function setPage(value, button) {
  page = value;
  category = "All";

  document.querySelectorAll(".sidebar button")
    .forEach(element => element.classList.remove("active"));

  if (button) button.classList.add("active");

  if (value === "collections") {
    showCollections();
    return;
  }

  if (value === "profile") {
    showProfile();
    return;
  }

  if (value === "admin") {
    showAdmin();
    return;
  }

  renderPins();
}

/* =========================================
   LIKE SYSTEM
   ========================================= */

function likePin(id) {
  const pin = pins.find(item => item.id === id);
  if (!pin) return;

  pin.likes++;
  persist();
  renderPins();

  toast("You liked this pin!");
}

/* =========================================
   SAVE SYSTEM
   ========================================= */

function savePin(id) {
  if (saved.includes(id)) {
    saved = saved.filter(item => item !== id);
    toast("Pin removed from saved items");
  } else {
    saved.push(id);
    toast("Pin saved successfully!");
  }

  persist();
  renderPins();
}

/* =========================================
   PIN VIEWER
   ========================================= */

function openViewer(id) {
  currentPin = pins.find(pin => pin.id === id);
  if (!currentPin) return;

  document.getElementById("viewerContent").innerHTML = `
    <img
      src="${escapeHTML(currentPin.image)}"
      alt="${escapeHTML(currentPin.title)}"
    >

    <h2>${escapeHTML(currentPin.title)}</h2>

    <p>${escapeHTML(currentPin.description)}</p>

    <p>
      By ${escapeHTML(currentPin.author)}
      · ${escapeHTML(currentPin.category)}
    </p>

    <button class="primary" onclick="savePin(${Number(id)})">
      ♡ Save Pin
    </button>

    <button class="secondary" onclick="sharePin(${Number(id)})">
      Share
    </button>

    <button class="secondary" onclick="deletePin(${Number(id)})">
      Delete
    </button>
  `;

  openModal("viewer");
}

/* =========================================
   SHARE SYSTEM
   ========================================= */

async function sharePin(id) {
  const url = location.href.split("#")[0] + "#pin-" + id;

  try {
    if (navigator.share) {
      await navigator.share({
        title: "Pinboard inspiration",
        url
      });
    } else {
      await navigator.clipboard.writeText(url);
      toast("Link copied!");
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      toast("Unable to share this pin");
    }
  }
}

/* =========================================
   DELETE PIN
   ========================================= */

function deletePin(id) {
  if (!confirm("Are you sure you want to delete this pin?")) {
    return;
  }

  pins = pins.filter(pin => pin.id !== id);
  saved = saved.filter(item => item !== id);

  collections.forEach(collection => {
    collection.pins = collection.pins.filter(item => item !== id);
  });

  persist();
  closeModal("viewer");
  renderPins();

  toast("Pin deleted");
}

/* =========================================
   CREATE PIN
   ========================================= */

function openCreate() {
  uploadImage = "";

  document.getElementById("pinTitle").value = "";
  document.getElementById("pinDescription").value = "";
  document.getElementById("pinImage").value = "";
  document.getElementById("pinFile").value = "";

  const preview = document.getElementById("preview");
  preview.style.display = "none";
  preview.removeAttribute("src");

  openModal("creator");
}

/* =========================================
   IMAGE UPLOAD
   ========================================= */

function previewUpload(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast("Please select an image");
    event.target.value = "";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    toast("Please choose an image under 5 MB");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = event => {
    uploadImage = event.target.result;

    const preview = document.getElementById("preview");
    preview.src = uploadImage;
    preview.style.display = "block";
  };

  reader.onerror = () => toast("Image upload failed");

  reader.readAsDataURL(file);
}

/* =========================================
   PUBLISH PIN
   ========================================= */

function createPin() {
  const title = document.getElementById("pinTitle").value.trim();
  const description = document.getElementById("pinDescription").value.trim();

  const image =
    uploadImage ||
    document.getElementById("pinImage").value.trim();

  const categoryValue =
    document.getElementById("pinCategory").value;

  if (!title || !image) {
    toast("Please add a title and image");
    return;
  }

  if (!/^https?:\/\//i.test(image) && !image.startsWith("data:image/")) {
    toast("Please enter a valid image URL");
    return;
  }

  const pin = {
    id: Date.now(),
    title,
    description,
    image,
    category: categoryValue,
    author: "You",
    likes: 0
  };

  pins.unshift(pin);

  persist();
  closeModal("creator");

  page = "home";
  category = "All";

  renderPins();

  toast("Your pin was published!");
}

/* =========================================
   COLLECTION SYSTEM
   ========================================= */

function createCollection() {
  const input = document.getElementById("collectionName");
  const name = input.value.trim();

  if (!name) {
    toast("Enter a collection name");
    return;
  }

  collections.push({
    id: Date.now(),
    name,
    pins: []
  });

  input.value = "";

  persist();
  showCollections();

  toast("Collection created!");
}

function showCollections() {
  const list = document.getElementById("collectionList");

  if (!list) return;

  list.innerHTML = collections.length
    ? collections.map(collection => `
      <div class="profile">
        <div style="flex:1">
          <b>${escapeHTML(collection.name)}</b>
          <p>${collection.pins.length} pins</p>
        </div>

        <button
          class="secondary"
          onclick="deleteCollection(${Number(collection.id)})"
        >
          Delete
        </button>
      </div>
    `).join("")
    : "<p>No collections yet. Create your first collection!</p>";

  openModal("collectionsModal");
}

function deleteCollection(id) {
  if (!confirm("Delete this collection?")) return;

  collections = collections.filter(item => item.id !== id);

  persist();
  showCollections();

  toast("Collection deleted");
}

/* =========================================
   PROFILE
   ========================================= */

function showProfile() {
  document.getElementById("viewerContent").innerHTML = `
    <div class="profile">
      <div class="avatar">Y</div>

      <div>
        <h2>Your Profile</h2>
        <p>Welcome to your creative space.</p>
      </div>
    </div>

    <h3>${pins.length} Pins</h3>
    <h3>${saved.length} Saved Pins</h3>
    <h3>${collections.length} Collections</h3>

    <button class="primary" onclick="openCreate()">
      Create a Pin
    </button>
  `;

  openModal("viewer");
}

/* =========================================
   ADMIN DASHBOARD
   ========================================= */

function showAdmin() {
  document.getElementById("viewerContent").innerHTML = `
    <h2>Admin Dashboard</h2>

    <div class="profile">
      <div>
        <h3>${pins.length}</h3>
        <p>Total Pins</p>
      </div>
    </div>

    <div class="profile">
      <div>
        <h3>${saved.length}</h3>
        <p>Saved Pins</p>
      </div>
    </div>

    <div class="profile">
      <div>
        <h3>${collections.length}</h3>
        <p>Collections</p>
      </div>
    </div>

    <button class="primary" onclick="exportData()">
      Export Backup
    </button>

    <button class="secondary" onclick="resetData()">
      Reset Demo Data
    </button>
  `;

  openModal("viewer");
}

/* =========================================
   EXPORT DATA
   ========================================= */

function exportData() {
  const data = JSON.stringify({
    pins,
    saved,
    collections
  }, null, 2);

  const blob = new Blob([data], {
    type: "application/json"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "pinboard-backup.json";

  link.click();

  URL.revokeObjectURL(url);

  toast("Backup exported!");
}

/* =========================================
   RESET APPLICATION
   ========================================= */

function resetData() {
  if (!confirm("Reset all Pinboard data?")) return;

  pins = [...initialPins];
  saved = [];
  collections = [];

  persist();

  closeModal("viewer");
  renderPins();

  toast("Demo data restored");
}

/* =========================================
   DARK MODE
   ========================================= */

function toggleTheme() {
  document.body.classList.toggle("dark");

  const theme = document.body.classList.contains("dark")
    ? "dark"
    : "light";

  localStorage.setItem("pb_theme", theme);
}

function loadTheme() {
  if (localStorage.getItem("pb_theme") === "dark") {
    document.body.classList.add("dark");
  }
}

/* =========================================
   MODAL EVENTS
   ========================================= */

function setupModalEvents() {
  document.querySelectorAll(".overlay").forEach(modal => {
    modal.addEventListener("click", event => {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      document.querySelectorAll(".overlay").forEach(modal => {
        modal.style.display = "none";
      });
    }
  });
}

/* =========================================
   INITIALIZE APPLICATION
   ========================================= */

function initializePinboard() {
  loadTheme();
  setupModalEvents();
  renderPins();

  console.log("Pinboard initialized successfully.");
}

document.addEventListener("DOMContentLoaded", initializePinboard);
