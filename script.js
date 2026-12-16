/* =========================================
   AARADHYA MAKEOVER
   CUSTOMER WEBSITE SCRIPT
========================================= */
// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
    getAuth, GoogleAuthProvider, signInWithPopup,
    onAuthStateChanged, signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
    getFirestore, collection, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAkKmc7y-DFcTn_19t8Fb_PN5KpZgk8bqg",
    authDomain: "aaradhya-makeover.firebaseapp.com",
    projectId: "aaradhya-makeover",
    storageBucket: "aaradhya-makeover.firebasestorage.app",
    messagingSenderId: "199559081427",
    appId: "1:199559081427:web:39c232a7d211478c9c1326"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
console.log('Firebase initialized successfully!');

/* =========================================
   LOGIN
========================================= */

const loginScreen = document.getElementById("loginScreen");
const website = document.getElementById("website");
const loginMessage = document.getElementById("loginMessage");

const welcomeScreen = document.getElementById("welcomeScreen");
const welcomeUser = document.getElementById("welcomeUser");


// Google is the only customer sign-in method.
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

const googleLoginButton = document.getElementById("google-login");
if (googleLoginButton) {
    googleLoginButton.addEventListener("click", async () => {
        try {
            if (loginMessage) loginMessage.textContent = "Opening Google sign-in...";
            await signInWithPopup(auth, provider);
            if (loginMessage) loginMessage.textContent = "";
        } catch (error) {
            console.error("Google sign-in failed:", error);
            if (loginMessage) loginMessage.textContent =
                error.code === "auth/popup-closed-by-user"
                    ? "Sign-in was cancelled. Please try again."
                    : "Google sign-in failed. Please try again.";
        }
    });
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        localStorage.setItem("userName", user.displayName || "Customer");
        localStorage.setItem("userEmail", user.email || "");
        localStorage.setItem("userPhotoURL", user.photoURL || "");
        showWebsite(false);
    } else {
        localStorage.removeItem("userName");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("userPhotoURL");
        showLogin();
    }
});

const logout = async () => {
    try { await signOut(auth); }
    catch (error) { console.error("Logout failed:", error); }
};

const primaryLogoutButton = document.getElementById("logoutButton");
if (primaryLogoutButton) primaryLogoutButton.addEventListener("click", logout);

/* =========================================
   ACCOUNT DATA
========================================= */

function getUserData() {
    const userName = localStorage.getItem("userName") || "User";
    const userEmail = localStorage.getItem("userEmail") || "";
    const userPhotoURL = localStorage.getItem("userPhotoURL") || "";
    return { userName, userEmail, userPhotoURL };
}

function getClientInitials() {
    const name = (getUserData().userName || "Customer").trim();
    return name.split(/\s+/).slice(0, 2).map(part => part.charAt(0).toUpperCase()).join("") || "C";
}


/* =========================================
   ACCOUNT UI
========================================= */

function updateAccountUI() {

    const accountButton =
        document.getElementById("accountButton");

    const accountInitials =
        document.getElementById("accountInitials");

    const accountUsername =
        document.getElementById("accountUsername");

    const accountSurname =
        document.getElementById("accountSurname");

    const popupUsername =
        document.getElementById("popupUsername");

    const popupSurname =
        document.getElementById("popupSurname");

    const popupInitials =
        document.getElementById("popupInitials");

    if (!accountButton) {
        return;
    }

    const username = getUserData().userName || "Customer";
    const surname = getUserData().userEmail || "";

    const initials =
        getClientInitials();


    if (accountInitials) {
        accountInitials.textContent =
            initials;
    }

    if (accountUsername) {
        accountUsername.textContent =
            username;
    }

    if (accountSurname) {
        accountSurname.textContent =
            surname;
    }

    if (popupUsername) {
        popupUsername.textContent =
            username;
    }

    if (popupSurname) {
        popupSurname.textContent =
            getUserData().userEmail || "Email not available";
    }

    if (popupInitials) {
        popupInitials.textContent =
            initials;
    }

    accountButton.classList.remove("hidden");
}


/* =========================================
   ACCOUNT POPUP
========================================= */

const accountButton =
    document.getElementById("accountButton");

const accountPopup =
    document.getElementById("accountPopup");

const closeAccountPopup =
    document.getElementById("closeAccountPopup");


function openAccountPopup() {

    if (!accountPopup) {
        return;
    }

    updateAccountUI();

    accountPopup.classList.remove("hidden");

    document.body.classList.add(
        "account-popup-open"
    );
}


function closeAccountPopupFunction() {

    if (!accountPopup) {
        return;
    }

    accountPopup.classList.add("hidden");

    document.body.classList.remove(
        "account-popup-open"
    );
}


if (accountButton) {

    accountButton.addEventListener(
        "click",
        function (event) {

            event.stopPropagation();

            openAccountPopup();
        }
    );
}


if (closeAccountPopup) {

    closeAccountPopup.addEventListener(
        "click",
        closeAccountPopupFunction
    );
}


if (accountPopup) {

    accountPopup.addEventListener(
        "click",
        function (event) {

            if (
                event.target === accountPopup
            ) {

                closeAccountPopupFunction();
            }
        }
    );
}


document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape"
        ) {

            closeAccountPopupFunction();
        }
    }
);


/* =========================================
   SHOW LOGIN
========================================= */

function showLogin() {

    if (loginScreen) {

        loginScreen.classList.remove("hidden");
        loginScreen.style.display = "flex";
    }

    if (website) {

        website.classList.add("hidden");
        website.style.display = "none";
    }

    if (welcomeScreen) {

        welcomeScreen.classList.add("hidden");
        welcomeScreen.classList.remove(
            "welcome-fade-out"
        );

        welcomeScreen.style.display = "none";
    }

    if (accountButton) {

        accountButton.classList.add("hidden");
    }

    closeAccountPopupFunction();
}


/* =========================================
   WELCOME ANIMATION
========================================= */

function playWelcomeAnimation() {

    if (!welcomeScreen) {

        if (website) {

            website.classList.remove("hidden");
            website.style.display = "block";
        }

        updateAccountUI();

        return;
    }


    if (welcomeUser) {

        welcomeUser.textContent =
            "Welcome " + getUserData().userName + "!";
    }


    welcomeScreen.classList.remove("hidden");

    welcomeScreen.classList.remove(
        "welcome-fade-out"
    );

    welcomeScreen.style.display = "flex";

    void welcomeScreen.offsetWidth;


    setTimeout(function () {

        welcomeScreen.classList.add(
            "welcome-fade-out"
        );


        setTimeout(function () {

            welcomeScreen.classList.add(
                "hidden"
            );

            welcomeScreen.style.display =
                "none";


            if (website) {

                website.classList.remove(
                    "hidden"
                );

                website.style.display =
                    "block";
            }


            updateAccountUI();

        }, 1800);

    }, 4500);
}


/* =========================================
   SHOW WEBSITE
========================================= */

function showWebsite(playAnimation) {

    if (loginScreen) {

        loginScreen.classList.add(
            "hidden"
        );

        loginScreen.style.display =
            "none";
    }


    if (playAnimation) {

        playWelcomeAnimation();

    } else {

        if (website) {

            website.classList.remove(
                "hidden"
            );

            website.style.display =
                "block";
        }

        updateAccountUI();
    }
}


/* =========================================
   AUTHENTICATED CUSTOMER SESSION
========================================= */

function checkLogin() {
    if (auth.currentUser) showWebsite(false);
    else showLogin();
}

/* =========================================
   SMOOTH NAVIGATION
========================================= */

const navigationLinks =
    document.querySelectorAll(
        'a[href^="#"]'
    );


navigationLinks.forEach(
    function (link) {

        link.addEventListener(
            "click",
            function (event) {

                const targetId =
                    this.getAttribute("href");


                if (
                    !targetId ||
                    targetId === "#"
                ) {
                    return;
                }


                const target =
                    document.querySelector(
                        targetId
                    );


                if (target) {

                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });
                }
            }
        );
    }
);


/* =========================================
   SLIDESHOW
========================================= */

const showcaseTrack =
    document.getElementById(
        "showcaseTrack"
    );

const slides =
    document.querySelectorAll(
        ".showcase-slide"
    );

const nextSlide =
    document.getElementById(
        "nextSlide"
    );

const previousSlide =
    document.getElementById(
        "previousSlide"
    );

const sliderDots =
    document.querySelectorAll(
        ".slider-dot"
    );


let currentSlide = 0;
let sliderTimer = null;


function moveSlider(index) {

    if (
        !showcaseTrack ||
        slides.length === 0
    ) {
        return;
    }


    if (index >= slides.length) {
        index = 0;
    }


    if (index < 0) {
        index = slides.length - 1;
    }


    currentSlide = index;


    showcaseTrack.style.transform =
        "translateX(-" +
        (currentSlide * 100) +
        "%)";


    sliderDots.forEach(
        function (dot, dotIndex) {

            dot.classList.toggle(
                "active",
                dotIndex === currentSlide
            );
        }
    );
}


if (nextSlide) {

    nextSlide.addEventListener(
        "click",
        function () {

            moveSlider(
                currentSlide + 1
            );

            restartSlider();
        }
    );
}


if (previousSlide) {

    previousSlide.addEventListener(
        "click",
        function () {

            moveSlider(
                currentSlide - 1
            );

            restartSlider();
        }
    );
}


sliderDots.forEach(
    function (dot) {

        dot.addEventListener(
            "click",
            function () {

                const slideNumber =
                    Number(
                        dot.dataset.slide
                    );

                moveSlider(
                    slideNumber
                );

                restartSlider();
            }
        );
    }
);


function startSlider() {

    if (slides.length === 0) {
        return;
    }


    clearInterval(
        sliderTimer
    );


    sliderTimer =
        setInterval(
            function () {

                moveSlider(
                    currentSlide + 1
                );

            },
            5000
        );
}


function restartSlider() {

    clearInterval(
        sliderTimer
    );

    startSlider();
}


if (slides.length > 0) {

    startSlider();
}


/* =========================================
   APPOINTMENT FORM
========================================= */

const appointmentForm =
    document.getElementById(
        "appointmentForm"
    );

const formMessage =
    document.getElementById(
        "formMessage"
    );


if (appointmentForm) {

    appointmentForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const nameElement =
                document.getElementById(
                    "name"
                );

            const serviceElement =
                document.getElementById(
                    "service"
                );

            const dateElement =
                document.getElementById(
                    "date"
                );

            const phoneElement =
                document.getElementById(
                    "phone"
                );

            const notesElement =
                document.getElementById(
                    "notes"
                );


            const name =
                nameElement
                    ? nameElement.value.trim()
                    : "";


            const service =
                serviceElement
                    ? serviceElement.value
                    : "";


            const date =
                dateElement
                    ? dateElement.value
                    : "";


            let phone =
                phoneElement
                    ? phoneElement.value.trim()
                    : "";


            const notes =
                notesElement
                    ? notesElement.value.trim()
                    : "";


            phone =
                phone.replace(
                    /[\s()-]/g,
                    ""
                );


            if (
                phone.startsWith("+91")
            ) {

                phone =
                    phone.substring(3);

            } else if (
                phone.startsWith("91") &&
                phone.length === 12
            ) {

                phone =
                    phone.substring(2);
            }


            if (
                !/^[6-9]\d{9}$/.test(phone)
            ) {

                if (formMessage) {

                    formMessage.textContent =
                        "Please enter a valid 10-digit Indian mobile number.";
                }

                return;
            }


            const internationalPhone =
                "+91" + phone;


            if (
                !name ||
                !service ||
                !date
            ) {

                if (formMessage) {

                    formMessage.textContent =
                        "Please fill in all the required details.";
                }

                return;
            }


            const appointment = {

                customer:
                    name,

                service:
                    service,

                date:
                    date,

                time:
                    "Not specified",

                phone:
                    internationalPhone,

                notes:
                    notes,

                status:
                    "Pending",

                uid: auth.currentUser?.uid,
                customerEmail: auth.currentUser?.email || "",
                createdAt: serverTimestamp()
            };


            try {

                if (formMessage) {

                    formMessage.textContent =
                        "Sending your appointment request...";
                }


                const currentUser = auth.currentUser;
                if (!currentUser) throw new Error("Please sign in with Google before booking.");

                await addDoc(collection(db, "appointments"), {
                    customer: appointment.customer,
                    service: appointment.service,
                    date: appointment.date,
                    time: appointment.time,
                    phone: appointment.phone,
                    notes: appointment.notes,
                    status: "Pending",
                    uid: currentUser.uid,
                    customerEmail: currentUser.email || "",
                    createdAt: serverTimestamp()
                });


                if (formMessage) {

                    formMessage.textContent =
                        "Thank you, " +
                        name +
                        "! Your appointment request has been received. We will contact you to confirm your booking.";
                }


                appointmentForm.reset();


            } catch (error) {

                console.error(
                    "Appointment submission error:",
                    error
                );


                if (formMessage) {

                    formMessage.textContent =
                        error.code === "permission-denied"
                            ? "Your booking could not be saved. Please sign in again and retry."
                            : "We could not send your appointment. Please check your connection and try again.";
                }
            }
        }
    );
}


/* =========================================
   DATE RESTRICTION
========================================= */

const dateInput =
    document.getElementById(
        "date"
    );


if (dateInput) {

    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            today.getDate()
        ).padStart(2, "0");


    dateInput.min =
        year +
        "-" +
        month +
        "-" +
        day;
}


/* =========================================
   MOBILE MENU
========================================= */

const menuButton =
    document.getElementById(
        "menuButton"
    );

const navLinks =
    document.querySelector(
        ".nav-links"
    );


if (
    menuButton &&
    navLinks
) {

    menuButton.addEventListener(
        "click",
        function () {

            navLinks.classList.toggle(
                "mobile-active"
            );
        }
    );


    navLinks
        .querySelectorAll("a")
        .forEach(
            function (link) {

                link.addEventListener(
                    "click",
                    function () {

                        navLinks.classList.remove(
                            "mobile-active"
                        );
                    }
                );
            }
        );
}


/* =========================================
   SCROLL REVEAL
========================================= */

const revealElements =
    document.querySelectorAll(
        ".reveal"
    );


if (
    revealElements.length > 0 &&
    "IntersectionObserver" in window
) {

    const revealObserver =
        new IntersectionObserver(
            function (
                entries,
                observer
            ) {

                entries.forEach(
                    function (entry) {

                        if (
                            entry.isIntersecting
                        ) {

                            entry.target.classList.add(
                                "visible"
                            );

                            observer.unobserve(
                                entry.target
                            );
                        }
                    }
                );

            },
            {
                threshold: 0.15
            }
        );


    revealElements.forEach(
        function (element) {

            revealObserver.observe(
                element
            );
        }
    );
}


/* =========================================
   BACK TO TOP
========================================= */

const backToTop =
    document.getElementById(
        "backToTop"
    );


if (backToTop) {

    window.addEventListener(
        "scroll",
        function () {

            if (
                window.scrollY > 500
            ) {

                backToTop.classList.add(
                    "show"
                );

            } else {

                backToTop.classList.remove(
                    "show"
                );
            }
        }
    );


    backToTop.addEventListener(
        "click",
        function () {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }
    );
}


/* =========================================
   START
========================================= */

checkLogin();