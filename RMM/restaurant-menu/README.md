# 🍽️ AYYA Restaurant - Menu Management System

> **Cloud Computing College Project**  
> A simple, clean, and professional web-based Restaurant Menu Management System powered by **Firebase Firestore Cloud Database**.

---

## 📌 Project Overview

**AYYA Restaurant Menu Management System** allows restaurant administrators to easily manage food menu items in real-time. Admin users can add new dishes, edit existing details, delete items, filter by category, and search by food item name.

All menu data is stored and synced with **Firebase Firestore Cloud Database**, demonstrating core Cloud Computing concepts such as serverless architecture, cloud persistence, and real-time remote data access across devices.

---

## ✨ Features

1. **Dashboard Statistics**: Real-time counters showing **Total Menu Items**, **Available Items**, and **Unavailable Items**.
2. **Add Menu Item**: Form to add items with Food Name, Category (*Starters, Main Course, Biryani, Desserts, Beverages*), Price (₹), Availability status, and Description.
3. **Display Menu Cards**: Interactive cards displaying complete food item details with category tags and availability status pills.
4. **Edit Menu Item**: Edit any existing menu item and update it directly in the cloud database.
5. **Delete Confirmation**: Delete menu items with a confirmation prompt.
6. **Real-time Search**: Search food items by name instantly as you type.
7. **Category Filter**: Dropdown filter to display items by category (*Starters, Main Course, Biryani, Desserts, Beverages*).
8. **Responsive Design**: Fully optimized layout for Laptops, Tablets, and Mobile screens.
9. **Dual Storage Mode**: Features an automatic fallback demo storage mode out-of-the-box, which seamlessly upgrades to live Firebase Firestore once your credentials are updated.

---

## 🛠️ Technologies Used

- **HTML5**: Semantic structure and modern user interface layout.
- **CSS3 (Vanilla)**: Custom styling using CSS variables, flexbox, grid, glassmorphic header, and smooth transitions.
- **Vanilla JavaScript (ES6)**: Pure JavaScript logic without external frameworks.
- **Firebase Firestore**: Cloud NoSQL Database for real-time data storage via CDN imports (no `npm` or `package.json` required).

---

## 📁 File Structure

```text
restaurant-menu/
│
├── index.html     # Main HTML structure & CDN imports
├── style.css      # Custom restaurant design system & responsive styling
├── script.js      # App logic, CRUD operations & Firebase Firestore integration
└── README.md      # Project documentation & Cloud Computing concepts
```

---

## 🔥 Firebase Setup Instructions

Follow these simple steps to connect the app to your own Firebase Firestore database:

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/).
   - Click **Add Project**, enter `AYYA Restaurant Menu`, and follow the prompts.

2. **Set Up Cloud Firestore**:
   - In your Firebase Project Dashboard, go to **Build** > **Firestore Database**.
   - Click **Create Database**.
   - Select **Start in test mode** (allows read/write during testing) and select a region close to you.
   - Click **Enable**.

3. **Create the `menuItems` Collection**:
   - Inside Firestore Database, create a collection named:
     ```text
     menuItems
     ```

4. **Copy Your Firebase Web Configuration**:
   - Go to **Project Settings** (gear icon) > **General**.
   - Under *Your apps*, click the **Web icon (`</>`)** to register a web app.
   - Copy your `firebaseConfig` object details.

5. **Update `script.js`**:
   - Open `script.js` and replace the placeholder credentials in `const firebaseConfig`:

   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_ACTUAL_API_KEY",
     authDomain: "YOUR_PROJECT.firebaseapp.com",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_PROJECT.appspot.com",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

---

## 🚀 How to Run the Project Locally

No node modules or package installations are required!

1. Download or clone this repository.
2. Open the `restaurant-menu` folder.
3. Double-click `index.html` to open it in any web browser (Chrome, Firefox, Edge, Safari).
4. *(Optional)* Open with VS Code **Live Server** extension for hot-reloading.

---

## 📤 How to Upload to GitHub

Follow these standard commands to upload your project repository to GitHub:

```bash
# 1. Navigate to the project directory
cd restaurant-menu

# 2. Initialize Git repository
git init

# 3. Add all project files
git add .

# 4. Create your first commit
git commit -m "Initial commit - AYYA Restaurant Menu Management System"

# 5. Set main branch name
git branch -M main

# 6. Link your remote GitHub repository
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/restaurant-menu.git

# 7. Push project to GitHub
git push -u origin main
```

---

## ☁️ Cloud Computing Concepts Demonstrated

This project showcases fundamental Cloud Computing principles:

1. **Cloud Database Persistence**: Menu data is stored centrally in Firebase Firestore Cloud Database instead of local hard drives, ensuring data durability and availability.
2. **Real-time Data Synchronization**: Firestore uses web-sockets and HTTP subscriptions (`onSnapshot`) so updates made on one device instantly reflect across all connected devices in real time.
3. **Serverless Architecture**: Eliminates the need to build, host, and maintain custom backend servers or virtual machines.
4. **Remote Access & High Availability**: Menu data can be accessed securely over the internet anytime from any device (laptop, tablet, phone).
5. **Elastic Scalability**: Cloud Firestore automatically handles database scaling and traffic bursts without manual server scaling.

---

*Developed for Cloud Computing Academic Project — **AYYA Restaurant*** 🍽️
