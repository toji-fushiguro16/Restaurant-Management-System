// =========================================================================
// AYYA RESTAURANT - MENU MANAGEMENT SYSTEM (CLOUD COMPUTING PROJECT)
// =========================================================================

// ==========================================
// 1. FIREBASE CONFIGURATION
// Replace placeholder values below with your Firebase project credentials
// ==========================================
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Global State & Database References
let db = null;
let useCloudStorage = false;
let menuItemsList = [];

// Initial Sample Data for AYYA Restaurant
const SAMPLE_MENU_ITEMS = [
  {
    name: "AYYA Special Chicken Biryani",
    category: "Biryani",
    price: 280,
    description: "Authentic aromatic basmati rice cooked with tender chicken pieces, ghee, and secret AYYA spices.",
    available: true,
    createdAt: new Date("2026-08-01T10:00:00Z").toISOString()
  },
  {
    name: "Mutton Sukka Biryani",
    category: "Biryani",
    price: 340,
    description: "Flavorful slow-cooked mutton biryani served with spicy gravy, onion raita, and brinjal curry.",
    available: true,
    createdAt: new Date("2026-08-01T10:05:00Z").toISOString()
  },
  {
    name: "Chettinad Chicken Pepper Fry",
    category: "Starters",
    price: 240,
    description: "Crispy pan-fried chicken chunks tossed with coarsely ground black pepper and fresh curry leaves.",
    available: true,
    createdAt: new Date("2026-08-01T10:10:00Z").toISOString()
  },
  {
    name: "Ghee Roast Paneer Tikka",
    category: "Starters",
    price: 210,
    description: "Fresh cottage cheese cubes marinated in spicy yogurt blend, roasted golden in pure ghee.",
    available: true,
    createdAt: new Date("2026-08-01T10:15:00Z").toISOString()
  },
  {
    name: "Paneer Butter Masala",
    category: "Main Course",
    price: 220,
    description: "Rich, velvety tomato butter gravy crafted with fresh cream, cottage cheese, and Kasuri Methi.",
    available: true,
    createdAt: new Date("2026-08-01T10:20:00Z").toISOString()
  },
  {
    name: "AYYA Special Mutton Curry",
    category: "Main Course",
    price: 320,
    description: "Heritage South Indian mutton gravy cooked with freshly roasted spices and coconut decocition.",
    available: true,
    createdAt: new Date("2026-08-01T10:25:00Z").toISOString()
  },
  {
    name: "South Indian Filter Coffee",
    category: "Beverages",
    price: 40,
    description: "Freshly brewed strong chicory coffee decocition whipped with hot frothy whole milk.",
    available: true,
    createdAt: new Date("2026-08-01T10:30:00Z").toISOString()
  },
  {
    name: "Fresh Mango Lassi",
    category: "Beverages",
    price: 70,
    description: "Creamy churned yogurt drink blended with sweet Alphonso mango pulp and saffron.",
    available: true,
    createdAt: new Date("2026-08-01T10:35:00Z").toISOString()
  },
  {
    name: "Royal Gulab Jamun with Ice Cream",
    category: "Desserts",
    price: 90,
    description: "Warm soft milk dumplings soaked in cardamom sugar syrup served alongside rich vanilla ice cream.",
    available: true,
    createdAt: new Date("2026-08-01T10:40:00Z").toISOString()
  },
  {
    name: "Elaneer Payasam",
    category: "Desserts",
    price: 110,
    description: "Chilled delicate dessert made from tender coconut water, coconut meat, and condensed milk.",
    available: false,
    createdAt: new Date("2026-08-01T10:45:00Z").toISOString()
  }
];

// ==========================================
// 2. INITIALIZATION & FIREBASE CONNECTION
// Failsafe bootstrap logic
// ==========================================
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function initApp() {
  // Always load initial menu data immediately
  loadLocalMenuData();
  setupEventListeners();

  // Attempt Firebase Cloud connection if configured
  initFirebaseOrFallback();
}

function initFirebaseOrFallback() {
  const isConfigured = Boolean(
    firebaseConfig.apiKey && 
    firebaseConfig.apiKey !== "YOUR_API_KEY" && 
    firebaseConfig.projectId !== "YOUR_PROJECT_ID"
  );
  
  const cloudStatusEl = document.getElementById("cloudStatus");
  const statusTextEl = document.getElementById("statusText");

  if (isConfigured && typeof firebase !== "undefined" && firebase.firestore) {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      db = firebase.firestore();
      useCloudStorage = true;
      
      if (cloudStatusEl) cloudStatusEl.className = "cloud-status status-active";
      if (statusTextEl) statusTextEl.textContent = "Firestore Cloud Active";
      showToast("Connected to Firebase Firestore Cloud Database", "success");
      
      listenToFirestoreMenu();
      return;
    } catch (err) {
      console.warn("Firebase initialization error, switching to Demo Storage Mode:", err);
    }
  }

  // Demo / Fallback Mode
  useCloudStorage = false;
  if (cloudStatusEl) cloudStatusEl.className = "cloud-status status-demo";
  if (statusTextEl) statusTextEl.textContent = "Cloud Storage Mode (Firestore Ready)";
}

// ==========================================
// 3. FIRESTORE CRUD OPERATIONS
// ==========================================

// LISTEN (READ Real-time)
function listenToFirestoreMenu() {
  if (!db) return;
  db.collection("menuItems")
    .orderBy("createdAt", "desc")
    .onSnapshot(
      (snapshot) => {
        const cloudItems = [];
        snapshot.forEach((doc) => {
          cloudItems.push({
            id: doc.id,
            ...doc.data()
          });
        });

        if (cloudItems.length === 0) {
          seedSampleDataToFirestore();
        } else {
          menuItemsList = cloudItems;
          renderApp();
        }
      },
      (error) => {
        console.error("Firestore read error:", error);
        showToast("Error loading menu from Firestore. Using local storage mode.", "error");
        useCloudStorage = false;
        loadLocalMenuData();
      }
    );
}

// CREATE ITEM
async function createMenuItem(itemData) {
  const payload = {
    name: itemData.name,
    category: itemData.category,
    price: Number(itemData.price),
    description: itemData.description,
    available: itemData.available === "true" || itemData.available === true,
    createdAt: new Date().toISOString()
  };

  if (useCloudStorage && db) {
    try {
      await db.collection("menuItems").add(payload);
      showToast(`Saved "${payload.name}" to Firebase Cloud`, "success");
    } catch (err) {
      console.error("Error adding to Firestore:", err);
      showToast("Failed to save item to cloud database", "error");
    }
  } else {
    // Local / Demo Mode
    const newItem = {
      id: "item_" + Date.now(),
      ...payload
    };
    menuItemsList.unshift(newItem);
    saveLocalMenuData();
    renderApp();
    showToast(`Added "${payload.name}" to menu`, "success");
  }
}

// UPDATE ITEM
async function updateMenuItem(id, itemData) {
  const payload = {
    name: itemData.name,
    category: itemData.category,
    price: Number(itemData.price),
    description: itemData.description,
    available: itemData.available === "true" || itemData.available === true
  };

  if (useCloudStorage && db) {
    try {
      await db.collection("menuItems").doc(id).update(payload);
      showToast(`Updated "${payload.name}" in Firebase Cloud`, "success");
    } catch (err) {
      console.error("Error updating in Firestore:", err);
      showToast("Failed to update item in cloud database", "error");
    }
  } else {
    // Local Mode
    const index = menuItemsList.findIndex((item) => item.id === id);
    if (index !== -1) {
      menuItemsList[index] = { ...menuItemsList[index], ...payload };
      saveLocalMenuData();
      renderApp();
      showToast(`Updated "${payload.name}"`, "success");
    }
  }
}

// DELETE ITEM
async function deleteMenuItem(id) {
  const item = menuItemsList.find((i) => i.id === id);
  const itemName = item ? item.name : "Menu item";

  if (useCloudStorage && db) {
    try {
      await db.collection("menuItems").doc(id).delete();
      showToast(`Deleted "${itemName}" from Firebase Cloud`, "info");
    } catch (err) {
      console.error("Error deleting from Firestore:", err);
      showToast("Failed to delete item from cloud database", "error");
    }
  } else {
    // Local Mode
    menuItemsList = menuItemsList.filter((i) => i.id !== id);
    saveLocalMenuData();
    renderApp();
    showToast(`Deleted "${itemName}"`, "info");
  }
}

// SEED SAMPLE DATA TO FIRESTORE
async function seedSampleDataToFirestore() {
  if (!useCloudStorage || !db) return;
  try {
    const batch = db.batch();
    SAMPLE_MENU_ITEMS.forEach((item) => {
      const docRef = db.collection("menuItems").doc();
      batch.set(docRef, item);
    });
    await batch.commit();
    showToast("Loaded sample AYYA Restaurant menu to Firestore!", "success");
  } catch (err) {
    console.error("Error seeding sample data:", err);
  }
}

// ==========================================
// 4. DEMO / LOCAL STORAGE PROVIDER
// ==========================================
function loadLocalMenuData() {
  const stored = localStorage.getItem("ayya_menu_items");
  if (stored) {
    try {
      menuItemsList = JSON.parse(stored);
    } catch (e) {
      menuItemsList = [];
    }
  }
  
  if (!menuItemsList || menuItemsList.length === 0) {
    menuItemsList = SAMPLE_MENU_ITEMS.map((item, index) => ({
      id: "sample_" + (index + 1),
      ...item
    }));
    saveLocalMenuData();
  }
  renderApp();
}

function saveLocalMenuData() {
  localStorage.setItem("ayya_menu_items", JSON.stringify(menuItemsList));
}

// ==========================================
// 5. UI RENDERING & DOM UPDATES
// ==========================================
function renderApp() {
  renderDashboardStats();
  renderMenuList();
}

// DASHBOARD STATS
function renderDashboardStats() {
  const total = menuItemsList.length;
  const available = menuItemsList.filter((i) => i.available).length;
  const unavailable = total - available;

  const totalEl = document.getElementById("totalCount");
  const availEl = document.getElementById("availableCount");
  const unavailEl = document.getElementById("unavailableCount");

  if (totalEl) totalEl.textContent = total;
  if (availEl) availEl.textContent = available;
  if (unavailEl) unavailEl.textContent = unavailable;
}

// RENDER MENU GRID WITH SEARCH & FILTER
function renderMenuList() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  
  const searchVal = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const filterCat = categoryFilter ? categoryFilter.value : "all";

  const filteredItems = menuItemsList.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchVal);
    const matchesCategory = filterCat === "all" || item.category === filterCat;
    return matchesSearch && matchesCategory;
  });

  const gridEl = document.getElementById("menuGrid");
  const emptyStateEl = document.getElementById("emptyState");
  const countLabelEl = document.getElementById("menuCountLabel");

  if (countLabelEl) {
    countLabelEl.textContent = `Showing ${filteredItems.length} of ${menuItemsList.length} items`;
  }

  if (!gridEl) return;

  if (filteredItems.length === 0) {
    gridEl.innerHTML = "";
    if (emptyStateEl) emptyStateEl.style.display = "block";
    return;
  }

  if (emptyStateEl) emptyStateEl.style.display = "none";
  gridEl.innerHTML = filteredItems.map((item) => createMenuCardHTML(item)).join("");
}

// MENU CARD HTML TEMPLATE
function createMenuCardHTML(item) {
  const isAvailable = item.available;
  const statusClass = isAvailable ? "pill-available" : "pill-unavailable";
  const statusText = isAvailable ? "Available" : "Unavailable";
  const statusIcon = isAvailable ? "●" : "○";

  return `
    <article class="menu-card" data-id="${item.id}">
      <div class="card-top">
        <span class="category-tag">${escapeHTML(item.category)}</span>
        <span class="availability-pill ${statusClass}">
          <span>${statusIcon}</span> ${statusText}
        </span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${escapeHTML(item.name)}</h3>
        <p class="card-description">${escapeHTML(item.description)}</p>
        <div class="card-footer">
          <div class="card-price">
            ₹${item.price}
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-edit" onclick="startEditItem('${item.id}')">
              ✏️ Edit
            </button>
            <button type="button" class="btn btn-delete" onclick="promptDelete('${item.id}', '${escapeHTML(item.name)}')">
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

// ==========================================
// 6. EVENT HANDLERS
// ==========================================
function setupEventListeners() {
  const menuForm = document.getElementById("menuForm");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const loadSampleBtn = document.getElementById("loadSampleBtn");

  if (menuForm) menuForm.addEventListener("submit", handleFormSubmit);
  if (cancelEditBtn) cancelEditBtn.addEventListener("click", resetForm);
  if (searchInput) searchInput.addEventListener("input", renderMenuList);
  if (categoryFilter) categoryFilter.addEventListener("change", renderMenuList);

  if (loadSampleBtn) {
    loadSampleBtn.addEventListener("click", () => {
      if (useCloudStorage && db) {
        seedSampleDataToFirestore();
      } else {
        menuItemsList = SAMPLE_MENU_ITEMS.map((item, index) => ({
          id: "sample_" + Date.now() + "_" + index,
          ...item
        }));
        saveLocalMenuData();
        renderApp();
        showToast("Loaded sample AYYA Restaurant menu!", "success");
      }
    });
  }
}

// FORM SUBMISSION (ADD / EDIT)
function handleFormSubmit(e) {
  e.preventDefault();

  const editId = document.getElementById("editId").value;
  const foodName = document.getElementById("foodName").value.trim();
  const category = document.getElementById("category").value;
  const price = document.getElementById("price").value;
  const availability = document.getElementById("availability").value;
  const description = document.getElementById("description").value.trim();

  if (!foodName || !category || !price || !description) {
    showToast("Please fill in all required fields", "error");
    return;
  }

  const itemData = {
    name: foodName,
    category: category,
    price: price,
    available: availability,
    description: description
  };

  if (editId) {
    updateMenuItem(editId, itemData);
  } else {
    createMenuItem(itemData);
  }

  resetForm();
}

// START EDIT ITEM
function startEditItem(id) {
  const item = menuItemsList.find((i) => i.id === id);
  if (!item) return;

  document.getElementById("editId").value = item.id;
  document.getElementById("foodName").value = item.name;
  document.getElementById("category").value = item.category;
  document.getElementById("price").value = item.price;
  document.getElementById("availability").value = item.available ? "true" : "false";
  document.getElementById("description").value = item.description;

  document.getElementById("formTitle").textContent = "Edit Menu Item";
  document.getElementById("submitBtn").textContent = "💾 Update Item";
  document.getElementById("cancelEditBtn").style.display = "inline-flex";

  document.querySelector(".form-section").scrollIntoView({ behavior: "smooth" });
}

// RESET FORM
function resetForm() {
  const editId = document.getElementById("editId");
  const menuForm = document.getElementById("menuForm");
  const formTitle = document.getElementById("formTitle");
  const submitBtn = document.getElementById("submitBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  if (editId) editId.value = "";
  if (menuForm) menuForm.reset();
  if (formTitle) formTitle.textContent = "Add New Menu Item";
  if (submitBtn) submitBtn.textContent = "➕ Add Menu Item";
  if (cancelEditBtn) cancelEditBtn.style.display = "none";
}

// DELETE WITH SIMPLE CONFIRMATION MESSAGE
function promptDelete(id, name) {
  const confirmDelete = window.confirm(`Are you sure you want to delete "${name}" from AYYA Restaurant menu?`);
  if (confirmDelete) {
    deleteMenuItem(id);
  }
}

// UTILITY: TOAST NOTIFICATIONS
function showToast(message, type = "info") {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.className = `toast ${type}`;
  toastEl.style.display = "block";

  setTimeout(() => {
    toastEl.style.display = "none";
  }, 3500);
}

// UTILITY: HTML ESCAPING FOR SAFETY
function escapeHTML(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// EXPOSE GLOBALLY FOR INLINE ONCLICK HANDLERS
window.startEditItem = startEditItem;
window.promptDelete = promptDelete;
