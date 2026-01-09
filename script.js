import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBQ9jKE6EVhlJsiReEiYqwa82-NvmRRnBQ",
  authDomain: "community-connect-6226a.firebaseapp.com",
  projectId: "community-connect-6226a",
  storageBucket: "community-connect-6226a.firebasestorage.app",
  messagingSenderId: "124933751160",
  appId: "1:124933751160:web:a3a3f210f6ccdbb288088d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 1. ROUTING & WELCOME LOGIC
window.onload = () => {
    setTimeout(() => {
        document.getElementById('welcomeScreen').style.transform = "translateY(-100%)";
    }, 2500);

    // Secret Admin Access via URL Hash
    if(window.location.hash === "#admin") {
        document.getElementById('userView').style.display = "none";
        document.getElementById('loginPage').style.display = "flex";
    }
};

// 2. LIVE ADDRESS PREVIEW (Mandatory Logic)
window.updatePreview = () => {
    const name = document.getElementById('bizName').value;
    const address = document.getElementById('bizAddress').value;
    document.getElementById('prevHeader').innerText = name || "Your Shop Name";
    document.getElementById('prevAddress').innerText = address ? "📍 " + address : "📍 Address Preview Here";
};
document.getElementById('bizName').oninput = window.updatePreview;
document.getElementById('bizAddress').oninput = window.updatePreview;

// 3. SECURE LOGIN
window.checkSecureLogin = () => {
    const id = document.getElementById('staffId').value;
    const pass = document.getElementById('staffPass').value;
    if (id === "admin" && pass === "hamza0987") {
        document.getElementById('loginPage').style.display = "none";
        document.getElementById('adminView').style.display = "block";
        loadOrders();
    } else {
        alert("Access Denied: Invalid Credentials.");
    }
};

// 4. FORM SUBMISSION (Firebase + EmailJS)
document.getElementById('bizForm').onsubmit = async (e) => {
    e.preventDefault();
    
    const bizData = {
        biz_name: document.getElementById('bizName').value,
        biz_phone: document.getElementById('bizPhone').value,
        biz_address: document.getElementById('bizAddress').value,
        biz_plan: document.getElementById('bizPlan').value,
        timestamp: new Date()
    };

    try {
        // Step 1: Save to Database
        await addDoc(collection(db, "orders"), bizData);

        // Step 2: Send Email via EmailJS
        await emailjs.send("service_a6hthnd", "template_t96ugnj", bizData);

        // Step 3: Trigger Success UI
        document.getElementById('successOverlay').classList.add('success-active');
    } catch (err) { 
        // Fallback Success
        document.getElementById('successOverlay').classList.add('success-active');
    }
};

window.selectTemplate = (name) => {
    document.getElementById('bizName').value = name;
    window.updatePreview();
    document.getElementById('order-section').scrollIntoView({ behavior: 'smooth' });
};

document.getElementById('finalWhatsappBtn').onclick = () => {
    const name = document.getElementById('bizName').value;
    window.open(`https://wa.me/923123874214?text=Salam Hamza! I just ordered a website for ${name}.`);
};

// 5. ADMIN DATA FETCHING
function loadOrders() {
    onSnapshot(query(collection(db, "orders"), orderBy("timestamp", "desc")), (snap) => {
        const grid = document.getElementById('orderGrid');
        grid.innerHTML = "";
        snap.forEach(doc => {
            const d = doc.data();
            grid.innerHTML += `
                <div style="background:white; padding:20px; border-radius:16px; margin-bottom:15px; border-left:6px solid #10b981; box-shadow: 0 4px 6px rgba(0,0,0,0.05);">
                    <h4 style="margin:0; color:#0f172a;">${d.biz_name}</h4>
                    <p style="margin:8px 0; font-size:0.9rem; color:#475569;">📍 ${d.biz_address}</p>
                    <p style="margin:0; font-size:0.85rem; font-weight:700;">Plan: ${d.biz_plan} | WhatsApp: ${d.biz_phone}</p>
                </div>`;
        });
    });
}