// document.getElementById("loginForm").addEventListener("submit", function(e) {
//     e.preventDefault();

//     let email = document.getElementById("email").value.trim();
//     let password = document.getElementById("password").value.trim();
    

//     loginUser(email, password)
//     .then(data => {

//         console.log("API RESPONSE:", data);

//         // ✅ MAIN FIX HERE
//         if (data.result && data.result > 0) {

//             // SAVE SESSION
//            localStorage.setItem("userEmail", email);
//            localStorage.setItem("isLoggedIn", "true");

           
// // OPTIONAL (if you have name)
// localStorage.setItem("userName", email); 

//             alert("Login Successful ✅");

//             // REDIRECT
//             window.location.href = "index.html";

//         } else {
//             document.getElementById("msg").innerText =
//                 "Wrong Email or Password ❌";
//         }

//     })
//     .catch(err => {
//         console.error(err);
//         document.getElementById("msg").innerText =
//             "Server Error ⚠️";
//     });
// });






// document.getElementById("loginForm").addEventListener("submit", function(e) {
//     e.preventDefault();

//     let email = document.getElementById("email").value.trim();
//     let password = document.getElementById("password").value.trim();
    

//     loginUser(email, password)
//     .then(data => {

//         console.log("API RESPONSE:", data);

//         // ✅ MAIN FIX HERE
//         if (data.result && data.result > 0) {

//             // SAVE SESSION
//            localStorage.setItem("userEmail", email);
//            localStorage.setItem("isLoggedIn", "true");

           
// // OPTIONAL (if you have name)
// localStorage.setItem("userName", email); 

//             alert("Login Successful ✅");

//             // REDIRECT
//             window.location.href = "index.html";

//         } else {
//             document.getElementById("msg").innerText =
//                 "Wrong Email or Password ❌";
//         }

//     })
//     .catch(err => {
//         console.error(err);
//         document.getElementById("msg").innerText =
//             "Server Error ⚠️";
//     });
// });







/* SMART HEALTH GUIDANCE SYSTEM
   Frontend Authentication (Auto-Clear Data after 24 Hours)
*/

(function () {
    "use strict";

    const USERS_KEY = "shgsUsers";
    const EMAIL_KEY = "userEmail";
    const NAME_KEY = "userName";
    const LOGIN_KEY = "isLoggedIn";
    const REMEMBER_KEY = "rememberedUserEmail";
    const SESSION_KEY = "session";
    const DATA_TIMESTAMP_KEY = "shgsDataCreatedAt";

    // 24 HOURS IN MILLISECONDS
    const EXPIRY_DURATION = 5 * 24 * 60 * 60 * 1000;

    // CHECK & AUTO-DELETE EXPIRED DATA (24H)
    function enforceDataExpiry() {
        const savedTime = Number(localStorage.getItem(DATA_TIMESTAMP_KEY));

        if (!savedTime) return;

        if (Date.now() - savedTime >= EXPIRY_DURATION) {
            localStorage.removeItem(USERS_KEY);
            localStorage.removeItem(EMAIL_KEY);
            localStorage.removeItem(NAME_KEY);
            localStorage.removeItem(LOGIN_KEY);
            localStorage.removeItem(REMEMBER_KEY);
            localStorage.removeItem(SESSION_KEY);
            localStorage.removeItem(DATA_TIMESTAMP_KEY);
        }
    }

    // SET TIMESTAMP IF NOT ALREADY SET
    function ensureDataTimestamp() {
        if (!localStorage.getItem(DATA_TIMESTAMP_KEY)) {
            localStorage.setItem(DATA_TIMESTAMP_KEY, String(Date.now()));
        }
    }

    // RUN EXPIRY CHECK IMMEDIATELY ON SCRIPT LOAD
    enforceDataExpiry();

    // GET REGISTERED USERS
    function readUsers() {
        enforceDataExpiry();
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
        } catch (error) {
            return [];
        }
    }

    // SAVE REGISTERED USERS
    function writeUsers(users) {
        ensureDataTimestamp();
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    // EMAIL VALIDATION
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // POPUP NOTIFICATION
    function showPopup(message, type = "success") {

        // ADD POPUP STYLE
        if (!document.getElementById("authPopupStyle")) {
            const style = document.createElement("style");

            style.id = "authPopupStyle";

            style.textContent = `
                #authPopup {
                    position: fixed !important;
                    top: 25px !important;
                    left: 50% !important;
                    right: auto !important;
                    transform: translateX(-50%) translateY(-15px);
                    padding: 14px 25px;
                    border-radius: 8px;
                    color: white;
                    font-family: Poppins, sans-serif;
                    font-size: 14px;
                    font-weight: 600;
                    text-align: center;
                    box-shadow: 0 5px 20px rgba(0,0,0,.2);
                    z-index: 999999;
                    opacity: 0;
                    visibility: hidden;
                    transition: opacity .3s ease,
                                transform .3s ease,
                                visibility .3s ease;
                }

                #authPopup.show {
                    opacity: 1;
                    visibility: visible;
                    transform: translateX(-50%) translateY(0);
                }

                #authPopup.success {
                    background: #28a745;
                }

                #authPopup.error {
                    background: #dc3545;
                }

                @media (max-width: 600px) {
                    #authPopup {
                        width: max-content;
                        max-width: 90%;
                        font-size: 13px;
                    }
                }
            `;

            document.head.appendChild(style);
        }

        // CREATE POPUP ELEMENT
        let popup = document.getElementById("authPopup");

        if (!popup) {
            popup = document.createElement("div");
            popup.id = "authPopup";
            document.body.appendChild(popup);
        }

        // UPDATE MESSAGE AND TYPE
        popup.textContent = message;
        popup.className = type;

        // SHOW POPUP
        requestAnimationFrame(() => {
            popup.classList.add("show");
        });

        // CLEAR PREVIOUS TIMER
        clearTimeout(window.authPopupTimer);

        // HIDE AFTER 2.5 SECONDS
        window.authPopupTimer = setTimeout(() => {
            popup.classList.remove("show");
        }, 2500);
    }

    // SAVE USER SESSION
    function startSession(user, rememberMe = false) {

        localStorage.setItem(EMAIL_KEY, user.email);
        localStorage.setItem(NAME_KEY, user.fullname);
        localStorage.setItem(LOGIN_KEY, "true");
        localStorage.setItem(SESSION_KEY, user.email);

        if (rememberMe) {
            localStorage.setItem(REMEMBER_KEY, user.email);
        } else {
            localStorage.removeItem(REMEMBER_KEY);
        }
    }

    // CLEAR SESSION / LOGOUT
    function clearSession() {
        localStorage.removeItem(EMAIL_KEY);
        localStorage.removeItem(NAME_KEY);
        localStorage.removeItem(LOGIN_KEY);
        localStorage.removeItem(SESSION_KEY);
    }

    // GET CURRENT USER
    function getActiveUser() {

        if (localStorage.getItem(LOGIN_KEY) !== "true") {
            return null;
        }

        const email = localStorage.getItem(EMAIL_KEY);

        if (!email) return null;

        return {
            email: email,
            name: localStorage.getItem(NAME_KEY) || email.split("@")[0]
        };
    }

    // REMEMBERED EMAIL
    function getRememberedEmail() {
        return localStorage.getItem(REMEMBER_KEY) || "";
    }

    // ================= SIGNUP =================

    function connectSignup() {

        const form = document.getElementById("signupForm");

        if (!form || form.dataset.authConnected) return;

        form.dataset.authConnected = "true";

        form.addEventListener("submit", function (e) {

            e.preventDefault();

            const fullname =
                document.getElementById("fullname").value.trim();

            const email =
                document.getElementById("email").value.trim().toLowerCase();

            const password =
                document.getElementById("password").value;

            const confirmPassword =
                document.getElementById("confirm-password").value;

            if (!fullname || !email || !password || !confirmPassword) {
                alert("Please fill all fields! ❌");
                // AuthHelper.showErrorPopup("Please fill all fields! ❌");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Enter a valid email address! ❌");
                // AuthHelper.showErrorPopup("Enter a valid email address! ❌");
                return;
            }

            // PASSWORD VALIDATION
            const pattern = /^(?=.*[!@#$%^&*])(?=.*\d).{8,}$/;

            if (!pattern.test(password)) {
                alert("Password must be 8 characters with number & special symbol ❌");
                // AuthHelper.showErrorPopup("Password must be 8 characters with number & special symbol ❌");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match! ❌");
                // AuthHelper.showErrorPopup("Passwords do not match! ❌");
                return;
            }

            const users = readUsers();

            // CHECK DUPLICATE EMAIL
            if (users.some(user => user.email === email)) {
                alert("Email already exists! Please login. ❌");
                // AuthHelper.showErrorPopup("Email already exists! Please login. ❌");
                return;
            }

            // SAVE NEW USER
            const newUser = {
                fullname: fullname,
                email: email,
                password: password
            };

            users.push(newUser);

            writeUsers(users);

            Promise.resolve(newUser)
                .then(data => {
                    alert("Signup Successful ✅");
                    // AuthHelper.showSuccessPopup("Signup Successful! ✅");

                    // ✅ Save session
                    startSession(data, false);
                    localStorage.setItem("session", data.email);

                    // ✅ Show icon immediately if available
                    if (typeof window.showUserView === "function") {
                        window.showUserView(data.email);
                    }

                    window.location.href = "index.html";
                })
                .catch(err => {
                    console.error(err);
                    alert("Signup failed! Please try again. ❌");
                    // AuthHelper.showErrorPopup("Signup failed! Please try again. ❌");
                });

        });
    }

    // ================= LOGIN =================

    function connectLogin() {

        const form = document.getElementById("loginForm");

        if (!form || form.dataset.authConnected) return;

        form.dataset.authConnected = "true";

        const emailInput = document.getElementById("email");

        if (emailInput && getRememberedEmail()) {
            emailInput.value = getRememberedEmail();
        }

        form.addEventListener("submit", function (e) {

            e.preventDefault();

            const email =
                document.getElementById("email").value.trim().toLowerCase();

            const password =
                document.getElementById("password").value;

            const rememberCheckbox =
                form.querySelector('input[type="checkbox"]');

            if (!email || !password) {
                alert("Wrong email or password! Please signup first. ❌");
                // AuthHelper.showErrorPopup("Wrong email or password! Please signup first. ❌");
                return;
            }

            if (!isValidEmail(email)) {
                alert("Wrong email or password! Please signup first. ❌");
                // AuthHelper.showErrorPopup("Wrong email or password! Please signup first. ❌");
                return;
            }

            const users = readUsers();

            // CHECK EMAIL AND PASSWORD
            const user = users.find(item =>
                item.email === email &&
                item.password === password
            );

            if (!user) {
                Promise.reject(new Error("Invalid credentials"))
                    .catch(err => {
                        console.error(err);
                        alert("Wrong email or password! Please signup first. ❌");
                        // AuthHelper.showErrorPopup("Wrong email or password! Please signup first. ❌");
                    });
                return;
            }

            Promise.resolve(user)
                .then(data => {
                    alert("Login Successful ✅");
                    // AuthHelper.showSuccessPopup("Login Successful! ✅");

                    // ✅ Save session
                    startSession(data, rememberCheckbox?.checked || false);
                    localStorage.setItem("session", email);

                    // ✅ Show icon immediately
                    if (typeof window.showUserView === "function") {
                        window.showUserView(email);
                    }

                    window.location.href = "index.html";
                })
                .catch(err => {
                    console.error(err);
                    alert("Wrong email or password! Please signup first. ❌");
                    // AuthHelper.showErrorPopup("Wrong email or password! Please signup first. ❌");
                });

        });
    }

    // ================= LOGOUT =================

    function logout() {
        clearSession();
        window.location.href = "login.html";
    }

    // ================= PUBLIC FUNCTIONS =================

    window.AuthHelper = {

        isValidEmail,

        showPopup,

        showSuccessPopup: message => showPopup(message, "success"),

        showErrorPopup: message => showPopup(message, "error"),

        startSession,

        clearSession,

        getActiveUser,

        getRememberedEmail,

        logout,

        getUsers: readUsers
    };

    // ================= INITIALIZE =================

    function initializeAuth() {

        connectLogin();
        connectSignup();

        const logoutBtn = document.getElementById("logoutBtn");

        if (logoutBtn && !logoutBtn.dataset.authConnected) {

            logoutBtn.dataset.authConnected = "true";

            logoutBtn.addEventListener("click", logout);
        }
    }

    if (document.readyState === "loading") {

        document.addEventListener("DOMContentLoaded", initializeAuth);

    } else {

        initializeAuth();

    }

})();
