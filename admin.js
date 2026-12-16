/* Aaradhya Makeover — Firebase secured artist dashboard */
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy, doc, updateDoc, deleteDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAkKmc7y-DFcTn_19t8Fb_PN5KpZgk8bqg",
    authDomain: "aaradhya-makeover.firebaseapp.com",
    projectId: "aaradhya-makeover",
    storageBucket: "aaradhya-makeover.firebasestorage.app",
    messagingSenderId: "199559081427",
    appId: "1:199559081427:web:39c232a7d211478c9c1326"
};
const ADMIN_EMAILS = [
    "aayushp454@gmail.com",
    "admin2@gmail.com",
    "aayushpatel25190@gmail.com"
];

function isAdminEmail(user) {
    return user &&
        user.emailVerified &&
        ADMIN_EMAILS.includes(user.email.toLowerCase());
}
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const adminLogin = document.getElementById("adminLogin");
const adminDashboard = document.getElementById("adminDashboard");
const loginMessage = document.getElementById("adminLoginMessage");
let appointments = [];

function showLogin(message = "") {
    adminLogin?.classList.remove("hidden");
    adminDashboard?.classList.add("hidden");
    if (loginMessage) loginMessage.textContent = message;
}
function showDashboard() {
    adminLogin?.classList.add("hidden");
    adminDashboard?.classList.remove("hidden");
    loadAppointments();
}

document.getElementById("adminGoogleLogin")?.addEventListener("click", async () => {
    try {
        if (loginMessage) loginMessage.textContent = "Connecting to Google...";
        await signInWithPopup(auth, provider);
    } catch (error) {
        console.error("Admin sign-in failed", error);
        showLogin(error.code === "auth/popup-closed-by-user" ? "Sign-in cancelled." : "Google sign-in failed. Please try again.");
    }
});

document.getElementById("adminLogout")?.addEventListener("click", async () => {
    await signOut(auth);
    showLogin();
});

onAuthStateChanged(auth, async user => {
    if (!user) return showLogin();
    if (!isAdminEmail(user)) {
        alert("Access denied. You are not an authorized administrator.");
        await signOut(auth);
        showLogin("Access denied. You are not an authorized administrator.");
        return;
    }
    showDashboard();
});

async function loadAppointments() {
    try {
        const q = query(collection(db, "appointments"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        appointments = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
        displayAppointments(); updateStatistics();
    } catch (error) {
        console.error("Could not load appointments", error);
        appointments = []; displayAppointments(); updateStatistics();
        const empty = document.getElementById("noAppointments");
        if (empty) { empty.style.display = "block"; empty.textContent = error.code === "permission-denied" ? "Access denied. Check the Firestore admin security rules." : "Could not load appointments. Check your Firebase configuration and connection."; }
    }
}

async function updateAppointmentStatus(id, status) {
    try {
        await updateDoc(doc(db, "appointments", String(id)), { status, updatedAt: serverTimestamp() });
        const item = appointments.find(a => String(a.id) === String(id));
        if (item) item.status = status;
        displayAppointments(); updateStatistics(); return true;
    } catch (error) { console.error(error); alert("Could not update appointment. Check Firestore rules and connection."); return false; }
}
async function deleteAppointmentFromServer(id) {
    try {
        await deleteDoc(doc(db, "appointments", String(id)));
        appointments = appointments.filter(a => String(a.id) !== String(id));
        displayAppointments(); updateStatistics(); return true;
    } catch (error) { console.error(error); alert("Could not delete appointment. Check Firestore rules and connection."); return false; }
}

function displayAppointments() {
    const table = document.getElementById("appointmentsTable");
    const empty = document.getElementById("noAppointments");
    const search = (document.getElementById("appointmentSearch")?.value || "").toLowerCase().trim();
    const statusFilter = document.getElementById("statusFilter")?.value || "all";
    if (!table) return;
    const filtered = appointments.filter(a =>
        [a.customer, a.phone, a.service].some(v => String(v || "").toLowerCase().includes(search)) &&
        (statusFilter === "all" || (a.status || "Pending") === statusFilter));
    table.innerHTML = "";
    if (!filtered.length) {
        if (empty) { empty.style.display = "block"; empty.textContent = appointments.length ? "No appointments match your search." : "No appointments found."; }
        return;
    }
    if (empty) empty.style.display = "none";
    filtered.forEach(a => {
        const status = a.status || "Pending";
        const statusClass = status === "Confirmed" ? "status-confirmed" : status === "Cancelled" ? "status-cancelled" : "status-pending";
        const row = document.createElement("tr");
        const cell = value => escapeHTML(value || "—");
        row.innerHTML = `
        <td><strong>${cell(a.customer || "Customer")}</strong></td>
        <td>${cell(a.service)}</td>
        <td>${formatAppointmentDate(a.date)}</td>
        <td>${cell(a.phone)}</td>
        <td>${cell(a.notes)}</td>
        <td><span class="status ${statusClass}">${cell(status)}</span></td>
        <td>
            <div class="action-buttons">${status !== "Confirmed" ? `<button
                    class="action-button confirm-button" data-action="confirm">Confirm</button>` :
                ""}${status !== "Cancelled" ? `<button class="action-button cancel-button"
                    data-action="cancel">Cancel</button>` : ""}${status === "Confirmed" && a.phone ?
                `<button class="action-button whatsapp-button"
                    data-action="whatsapp">WhatsApp</button>` : ""}<button
                    class="action-button delete-button" data-action="delete">Delete</button></div>
        </td>
        `;
        row.querySelectorAll("button[data-action]").forEach(button => button.addEventListener("click", () => {
            const action = button.dataset.action;
            if (action === "confirm") confirmAppointment(a.id);
            if (action === "cancel") cancelAppointment(a.id);
            if (action === "whatsapp") sendWhatsAppConfirmation(a.id);
            if (action === "delete") deleteAppointment(a.id);
        }));
        table.appendChild(row);
    });
}
async function confirmAppointment(id) { await updateAppointmentStatus(id, "Confirmed"); }
async function cancelAppointment(id) { await updateAppointmentStatus(id, "Cancelled"); }
async function deleteAppointment(id) {
    const a = appointments.find(item => String(item.id) === String(id));
    if (a && confirm(`Delete the appointment for ${a.customer || "this customer"}?`)) await deleteAppointmentFromServer(id);
}
function getAppointmentServiceName(appointment) {
    const savedService = String(appointment.service || "").trim();

    if (savedService && savedService.toLowerCase() !== "selected-services") {
        return savedService;
    }

    // Older bookings saved the real selected service names in the notes field.
    const notes = String(appointment.notes || "");
    const match = notes.match(/Selected services:\s*([^\r\n]+)/i);

    return match && match[1].trim()
        ? match[1].trim()
        : "Selected beauty services";
}

function formatAppointmentDate(dateValue) {
    const value = String(dateValue || "").trim();
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) return value || "To be confirmed";

    const date = new Date(
        Number(match[1]),
        Number(match[2]) - 1,
        Number(match[3])
    );

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function sendWhatsAppConfirmation(id) {
    const a = appointments.find(item => String(item.id) === String(id));

    if (!a?.phone) {
        return alert("No phone number is available.");
    }

    let phone = String(a.phone).replace(/\D/g, "");
    if (phone.length === 10) phone = "91" + phone;

    if (phone.length !== 12 || !phone.startsWith("91")) {
        return alert("Please check the customer's Indian mobile number.");
    }

    const customerName = String(a.customer || "Customer").trim();
    const serviceName = getAppointmentServiceName(a);
    const appointmentDate = formatAppointmentDate(a.date);

    const message = `Hello ${customerName},

Good news! Your appointment at Aaradhya Makeover has been CONFIRMED.

APPOINTMENT DETAILS
------------------------------
Name: ${customerName}
Service: ${serviceName}
Date: ${appointmentDate}
------------------------------

We are delighted to welcome you!

Thank you for choosing Aaradhya Makeover. We look forward to making your visit special.

Warm Regards,
Team Aaradhya Makeover`;

    const whatsappURL =
        "https://wa.me/" + phone +
        "?text=" + encodeURIComponent(message);

    window.open(whatsappURL, "_blank");
}
function updateStatistics() {
    const today = new Date(); const todayString = formatDateForComparison(today);
    let todayCount = 0, upcomingCount = 0, pendingCount = 0, confirmedCount = 0;
    appointments.forEach(a => {
        if ((a.status || "Pending") === "Pending") pendingCount++;
        if (a.status === "Confirmed") confirmedCount++;
        const date = parseAppointmentDate(a.date);
        if (date) { if (formatDateForComparison(date) === todayString) todayCount++; if (date >= new Date(today.getFullYear(), today.getMonth(), today.getDate()) && date > today) upcomingCount++; }
    });
    const values = { todayCount, upcomingCount, pendingCount, confirmedCount };
    Object.entries(values).forEach(([id, value]) => { const el = document.getElementById(id); if (el) el.textContent = value; });
}
function formatDateForComparison(date) { const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, "0"); const d = String(date.getDate()).padStart(2, "0"); return `${y}-${m}-${d}`; }
function parseAppointmentDate(value) { if (!value) return null; const d = new Date(`${value}T00:00:00`); return Number.isNaN(d.getTime()) ? null : d; }
function escapeHTML(value) { return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;"); }

document.getElementById("appointmentSearch")?.addEventListener("input", displayAppointments);
document.getElementById("statusFilter")?.addEventListener("change", displayAppointments);
document.getElementById("refreshAppointments")?.addEventListener("click", loadAppointments);
