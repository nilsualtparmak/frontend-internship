// Sadece Türkçe metinler
const texts = {
    appTitle: "WearCast",
    appSubtitle: "Yapay Zeka Kıyafet Asistanı",
    placeholder: "Mesajınızı yazın...",
    online: "Çevrimiçi",
    offline: "Çevrimdışı",
    connecting: "Bağlanıyor...",
    welcomeTitle: "Merhaba! 👋",
    welcomeText: "Size bulunduğunuz konumdaki hava durumuna göre ne giyeceğinizi önerebilirim. Hangi kıyafeti giymek istediğinizi sorun!",
    suggestions: [
        "Bugün ne giysem?",
        "Hava durumuna göre nasıl giyinmeliyim?"
    ],
    errorMessage: "⚠️ Üzgünüm, şu anda bir sorun yaşıyoruz. Lütfen daha sonra tekrar deneyin.",
    locationError: "📍 Konum bilgisi alınamadı. Lütfen konumunuzu manuel olarak belirtin.",
    weatherError: "🌤️ Hava durumu bilgisi alınamadı. Genel öneriler sunuyorum.",
    aiError: "🤖 AI servisi geçici olarak kullanılamıyor. Lütfen daha sonra tekrar deneyin.",
    thinking: "Düşünüyor..."
};

// Global variables
let isLoggedIn = false;
let currentUser = null;
let messageHistory = [];
let isLoading = false;

// DOM elements
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const chatArea = document.getElementById('chatArea');
const welcomeMessage = document.getElementById('welcomeMessage');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const authButton = document.getElementById('authButton');
const authText = document.getElementById('authText');
const authModal = document.getElementById('authModal');
const closeAuthModal = document.getElementById('closeAuthModal');

// Check if we're on signin or signup page
const isSigninPage = window.location.pathname.includes('signin.html');
const isSignupPage = window.location.pathname.includes('signup.html');


// Backend Configuration - Update with your backend URL
const BACKEND_URL = 'http://localhost:5000';

// Supabase client - DISABLED FOR PUBLIC REPO
// const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_API_KEY);

// Initialize based on current page
if (isSigninPage) {
    initializeSigninPage();
} else if (isSignupPage) {
    initializeSignupPage();
} else {
    initializeMainPage();
}

function initializeMainPage() {
    // Load user state from localStorage
    loadUserState();
    
    // Event listeners
    if (messageInput) {
        messageInput.addEventListener('keypress', handleEnterKey);
    }
    if (sendButton) {
        sendButton.addEventListener('click', sendMessage);
    }
    
    // Auth modal event listeners
    if (authButton) {
        authButton.addEventListener('click', toggleAuth);
    }
    if (closeAuthModal) {
        closeAuthModal.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside
    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target === authModal) {
                closeModal();
            }
        });
    }
    
    // Update UI based on login state
    updateAuthUI();
}

function initializeSigninPage() {
    const signinForm = document.getElementById('signinForm');
    const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
    const forgotPasswordModal = document.getElementById('forgotPasswordModal');
    const closeModal = document.getElementById('closeModal');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const togglePassword = document.getElementById('togglePassword');
    
    if (signinForm) {
        signinForm.addEventListener('submit', handleSignin);
    }
    
    if (forgotPasswordBtn) {
        forgotPasswordBtn.addEventListener('click', () => {
            showModal(forgotPasswordModal);
        });
    }
    
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            hideModal(forgotPasswordModal);
        });
    }
    
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }
    
    if (togglePassword) {
        togglePassword.addEventListener('click', () => {
            togglePasswordVisibility('password', togglePassword);
        });
    }
    
    // Close modal when clicking outside
    if (forgotPasswordModal) {
        forgotPasswordModal.addEventListener('click', (e) => {
            if (e.target === forgotPasswordModal) {
                hideModal(forgotPasswordModal);
            }
        });
    }
}

function initializeSignupPage() {
    const signupForm = document.getElementById('signupForm');
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    
    if (togglePassword) {
        togglePassword.addEventListener('click', () => {
            togglePasswordVisibility('password', togglePassword);
        });
    }
    
    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', () => {
            togglePasswordVisibility('confirmPassword', toggleConfirmPassword);
        });
    }
    
    // Real-time password validation
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', () => {
            validatePasswordMatch();
        });
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('input', () => {
            validatePasswordStrength();
            if (confirmPasswordInput.value) {
                validatePasswordMatch();
            }
        });
    }
}

// Authentication functions
function toggleAuth() {
    if (isLoggedIn) {
        logout();
    } else {
        showModal(authModal);
    }
}

function showModal(modal) {
    if (modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
    }
}

function hideModal(modal) {
    if (modal) {
        modal.classList.remove('show');
        modal.style.display = 'none';
    }
}

function closeModal() {
    hideModal(authModal);
}

function loadUserState() {
    const savedUser = localStorage.getItem('wearcast_user');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            isLoggedIn = true;
            updateAuthUI();
        } catch (e) {
            console.error('Error loading user state:', e);
            localStorage.removeItem('wearcast_user');
        }
    }
}

function saveUserState(user) {
    localStorage.setItem('wearcast_user', JSON.stringify(user));
}

function updateAuthUI() {
    const authButton = document.getElementById('authButton');
    const authText = document.getElementById('authText');
    const welcomeMessage = document.getElementById('welcomeMessage');

    const userMenu = document.getElementById('userMenu');
    const userNameText = document.getElementById('userNameText');

    if (isLoggedIn && currentUser) {
        // "Giriş Yap" butonunu gizle
        if (authButton) authButton.style.display = 'none';

        // Menü aktif hale gelsin ve kullanıcı adı görünsün
        if (userMenu) userMenu.classList.remove('hidden');
        if (userNameText) userNameText.textContent = currentUser.firstName;

        // Hoş geldin mesajı
        if (welcomeMessage) {
            welcomeMessage.classList.add('logged-in');
            welcomeMessage.querySelector('h3').textContent = `Merhaba ${currentUser.first_name || currentUser.firstName}! 👋`;
        }
    } else {
        // "Giriş Yap" butonu görünsün
        if (authButton) authButton.style.display = 'inline-block';

        // Menü gizli kalsın
        if (userMenu) userMenu.classList.add('hidden');

        // Varsayılan karşılama mesajı
        if (welcomeMessage) {
            welcomeMessage.classList.remove('logged-in');
            welcomeMessage.querySelector('h3').textContent = 'Merhaba! 👋';
        }
    }
}


function logout() {
    isLoggedIn = false;
    currentUser = null;

    localStorage.removeItem('wearcast_user');
    localStorage.removeItem('wearcast_guest');
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_id');

    updateAuthUI();

    // Chat temizleniyor
    messageHistory = [];
    if (chatArea) {
        chatArea.innerHTML = '';
        if (welcomeMessage) {
            chatArea.appendChild(welcomeMessage);
        }
    }

    // Auth modal gösterilmez — çünkü zaten giriş ekranı değil
    // Doğrudan anasayfaya yönlendir
    window.location.href = "index.html";
}



// Form handling functions
async function handleSignin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    clearErrors();

    if (!validateEmail(email)) {
        showError('email', 'Geçerli bir e-posta adresi giriniz');
        return;
    }

    if (!validatePassword(password)) {
        showError('password', 'Şifre en az 6 karakter olmalıdır');
        return;
    }

    const signinButton = document.getElementById('signinButton');
    if (signinButton) {
        signinButton.classList.add('loading');
        signinButton.disabled = true;
    }

    try {
        const response = await fetch(`${BACKEND_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem("access_token", data.access_token);
            localStorage.setItem("user_id", data.user_id);
            isLoggedIn = true;
            // yönlendir
            window.location.href = "index.html";
        } else {
            showError("password", data.message || data.error || "Giriş başarısız.");
        }

    } catch (err) {
        console.error("Giriş hatası:", err);
        alert("Sunucu hatası!");
    } finally {
        if (signinButton) {
            signinButton.classList.remove('loading');
            signinButton.disabled = false;
        }
    }
}


async function handleSignup(e) {
    e.preventDefault();

    const formData = new FormData(e.target);
    const termsCheckbox = document.getElementById('termsAccepted');
    const termsAccepted = termsCheckbox ? termsCheckbox.checked : false;

    const userData = {
        firstName: formData.get('firstName').trim(),
        lastName: formData.get('lastName').trim(),
        email: formData.get('email').trim(),
        password: formData.get('password'),
        confirmPassword: formData.get('confirmPassword'),
        gender: formData.get('gender'),
        age: parseInt(formData.get('age')),
        city: formData.get('city').trim(),
        termsAccepted: termsAccepted
    };

    if (!termsAccepted) {
        showError('termsAccepted', 'Kullanım şartlarını kabul etmelisiniz');
        return;
    }

    clearErrors();

    if (!validateSignupForm(userData)) {
        return;
    }

    const signupButton = document.getElementById('signupButton');
    if (signupButton) {
        signupButton.classList.add('loading');
        signupButton.disabled = true;
    }

    const payload = {
        first_name: userData.firstName,
        last_name: userData.lastName,
        email: userData.email,
        password: userData.password,
        confirm_password: userData.confirmPassword,
        gender: userData.gender,
        age: userData.age,
        city: userData.city,
        terms_accepted: userData.termsAccepted
    };

    try {
        const response = await fetch(`${BACKEND_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            // ✅ Supabase'e kullanıcıyı da ekle - DISABLED FOR PUBLIC REPO
            /*
            const supaUser = await supabase.auth.getUser();
            if (supaUser.data?.user) {
                await supabase.from("user_profiles").insert([
                    {
                        id: supaUser.data.user.id,
                        first_name: userData.firstName,
                        last_name: userData.lastName,
                        email: userData.email,       
                        age: userData.age,
                        gender: userData.gender,
                        city: userData.city
                    }
                ]);
            }
            */

            alert("Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz.");
            window.location.href = "signin.html";
        } else {
            showError("email", data.message || "Kayıt başarısız.");
        }

    } catch (err) {
        console.error("Kayıt hatası:", err);
        alert("Sunucu hatası!");
    } finally {
        if (signupButton) {
            signupButton.classList.remove('loading');
            signupButton.disabled = false;
        }
    }
}


document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("access_token");

    const authButton = document.getElementById("authButton");
    const userMenu = document.getElementById("userMenu");
    const userNameText = document.getElementById("userNameText");

    if (token) {
        try {
            const userData = await getCurrentUser(); 
            if (userData) {
                isLoggedIn = true;
                currentUser = userData;
                localStorage.setItem("wearcast_user", JSON.stringify(userData));

                if (authButton) authButton.style.display = "none";

                if (userMenu) userMenu.classList.remove("hidden");
                if (userNameText) userNameText.textContent = userData.first_name;
            }
        } catch (err) {
            console.error("Kullanıcı bilgisi alınamadı:", err);
        }
    } else if (!localStorage.getItem('wearcast_guest')) {
        // sadece giriş yapılmamış ve guest değilse modal aç
        const authModal = document.getElementById('authModal');
        if (authModal) {
            authModal.classList.add('show');
            authModal.style.display = 'flex';
        }

        const closeAuthModal = document.getElementById('closeAuthModal');
        if (closeAuthModal) closeAuthModal.style.display = 'none';

        const guestBtn = document.getElementById('guestContinueBtn');
        if (guestBtn) {
            guestBtn.addEventListener('click', function () {
                localStorage.setItem('wearcast_guest', 'true');
                if (authModal) {
                    authModal.classList.remove('show');
                    authModal.style.display = 'none';
                }
            });
        }
    } else {
        if (authButton) authButton.style.display = "inline-block";
        if (userMenu) userMenu.classList.add("hidden");
    }
});




async function sendChatMessage(prompt) {
    const token = localStorage.getItem("access_token");
    if (!token) {
        alert("Giriş yapmanız gerekiyor.");
        return;
    }
    try {
        const response = await fetch(`${BACKEND_URL}/chat`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ prompt: prompt })
        });
        const data = await response.json();
        if (response.ok) {
            return data.response;
        } else {
            console.error("Chat hata:", data.message || data.error);
            alert("Chat hatası: " + (data.message || data.error || "Bilinmeyen hata"));
        }
    } catch (err) {
        console.error("Chat isteği başarısız:", err);
        alert("Sunucuya ulaşılamıyor.");
    }
}

async function getCurrentUser() {
    const token = localStorage.getItem("access_token");

    if (!token) {
        return null;
    }

    try {
        const response = await fetch(`${BACKEND_URL}/me`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            return data;
        } else {
            console.error("Kullanıcı bilgisi alınamadı:", data.message);
            return null;
        }
    } catch (err) {
        console.error("Kullanıcı alma hatası:", err);
        return null;
    }
}


async function loadChatHistory() {
    const token = localStorage.getItem("access_token");
    if (!token) {
        console.log("Token yok, geçmiş alınamaz.");
        return [];
    }
    try {
        const response = await fetch(`${BACKEND_URL}/chat_history`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        const data = await response.json();
        if (response.ok) {
            return data.history;  // backend bu şekilde döndürmeli
        } else {
            console.error("Geçmiş alınamadı:", data.message || data.error);
            return [];
        }
    } catch (err) {
        console.error("Geçmiş yükleme hatası:", err);
        return [];
    }
}

function handleForgotPassword(e) {
    e.preventDefault();
    
    const email = document.getElementById('resetEmail').value.trim();
    
    // Clear previous errors
    clearErrors();
    
    // Validate email
    if (!validateEmail(email)) {
        showError('resetEmail', 'Geçerli bir e-posta adresi giriniz');
        return;
    }
    
    // Show loading state
    const resetButton = document.getElementById('resetButton');
    if (resetButton) {
        resetButton.classList.add('loading');
        resetButton.disabled = true;
    }
    
    // Simulate API call
    setTimeout(() => {
        // Hide loading state
        if (resetButton) {
            resetButton.classList.remove('loading');
            resetButton.disabled = false;
        }
        
        // Show success message
        alert('Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
        
        // Close modal
        const forgotPasswordModal = document.getElementById('forgotPasswordModal');
        hideModal(forgotPasswordModal);
    }, 1500);
}

// Validation functions
function validateSignupForm(userData) {
    let isValid = true;
    
    console.log('Starting form validation...');
    
    // First name validation
    if (!userData.firstName || userData.firstName.length < 2) {
        console.log('First name validation failed:', userData.firstName);
        showError('firstName', 'Ad en az 2 karakter olmalıdır');
        isValid = false;
    }
    
    // Last name validation
    if (!userData.lastName || userData.lastName.length < 2) {
        console.log('Last name validation failed:', userData.lastName);
        showError('lastName', 'Soyad en az 2 karakter olmalıdır');
        isValid = false;
    }
    
    // Email validation
    if (!validateEmail(userData.email)) {
        console.log('Email validation failed:', userData.email);
        showError('email', 'Geçerli bir e-posta adresi giriniz');
        isValid = false;
    }
    
    // Password validation
    if (!validatePassword(userData.password)) {
        console.log('Password validation failed');
        showError('password', 'Şifre en az 6 karakter olmalıdır');
        isValid = false;
    }
    
    // Confirm password validation
    if (userData.password !== userData.confirmPassword) {
        console.log('Password match validation failed');
        showError('confirmPassword', 'Şifreler eşleşmiyor');
        isValid = false;
    }
    
    // Gender validation
    if (!userData.gender) {
        console.log('Gender validation failed:', userData.gender);
        showError('gender', 'Cinsiyet seçiniz');
        isValid = false;
    }
    
    // Age validation
    if (!userData.age || userData.age < 13 || userData.age > 120) {
        console.log('Age validation failed:', userData.age);
        showError('age', 'Yaş 13-120 arasında olmalıdır');
        isValid = false;
    }
    
    // City validation
    if (!userData.city || userData.city.length < 2) {
        console.log('City validation failed:', userData.city);
        showError('city', 'Şehir en az 2 karakter olmalıdır');
        isValid = false;
    }
    
    // Terms validation
    if (!userData.termsAccepted) {
        console.log('Terms validation failed:', userData.termsAccepted);
        showError('termsAccepted', 'Kullanım şartlarını kabul etmelisiniz');
        isValid = false;
    } else {
        console.log('Terms validation passed');
    }
    
    console.log('Form validation result:', isValid);
    return isValid;
}



function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function validatePassword(password) {
    return password && password.length >= 6;
}

function validatePasswordStrength() {
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('passwordError');
    
    if (!password) {
        errorElement.textContent = '';
        return;
    }
    
    if (password.length < 6) {
        errorElement.textContent = 'Şifre en az 6 karakter olmalıdır';
        return;
    }
    
    errorElement.textContent = '';
}

function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const errorElement = document.getElementById('confirmPasswordError');
    
    if (!confirmPassword) {
        errorElement.textContent = '';
        return;
    }
    
    if (password !== confirmPassword) {
        errorElement.textContent = 'Şifreler eşleşmiyor';
        return;
    }
    
    errorElement.textContent = '';
}

function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + 'Error');
    if (errorElement) {
        errorElement.textContent = message;
    }
    
    const inputElement = document.getElementById(fieldId);
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
    });
    
    const inputElements = document.querySelectorAll('.form-group input, .form-group select');
    inputElements.forEach(element => {
        element.classList.remove('error');
    });
}

function togglePasswordVisibility(fieldId, button) {
    const input = document.getElementById(fieldId);
    const eyeIcon = button.querySelector('.eye-icon');
    
    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.textContent = '🙈';
    } else {
        input.type = 'password';
        eyeIcon.textContent = '👁️';
    }
}

async function getBotResponseFromAPI(message) {
    const token = localStorage.getItem("access_token");

    try {
        const headers = {
            "Content-Type": "application/json"
        };

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(`${BACKEND_URL}/chat`, {
            method: "POST",
            headers,
            body: JSON.stringify({ prompt: message })
        });

        if (!response.ok) {
            throw new Error("Sunucu hatası");
        }

        const data = await response.json();
        return data.response || "🤖 Şu an yanıt veremiyorum.";
    } catch (error) {
        console.error("API hatası:", error);
        return "🤖 AI servisi geçici olarak kullanılamıyor. Lütfen daha sonra tekrar deneyin.";
    }
}

// Chat functionality
function handleEnterKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message || isLoading) return;

    addMessage(message, 'user');
    messageInput.value = '';

    // API'den bot cevabı al
    await getAndShowBotResponse(message);
}

async function sendSuggestion(suggestion) {
    if (isLoading) return;

    addMessage(suggestion, 'user');
    await getAndShowBotResponse(suggestion);
}

async function getAndShowBotResponse(userMessage) {
    isLoading = true;
    updateStatus('typing');

    // Yazıyor animasyonu
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="loading">
                <span>Yazıyor</span>
                <div class="loading-dots">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
            </div>
        </div>
    `;

    if (chatArea) {
        chatArea.appendChild(typingDiv);
        chatArea.scrollTop = chatArea.scrollHeight;
    }

    // API'den cevap bekle
    const response = await getBotResponseFromAPI(userMessage);

    // Yazıyor animasyonunu kaldır
    if (chatArea && typingDiv.parentNode === chatArea) {
        chatArea.removeChild(typingDiv);
    }

    addMessage(response, 'bot');
    isLoading = false;
    updateStatus('online');
}

function addMessage(content, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🤖';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';

    if (sender === 'bot' && window.marked) {
        messageContent.innerHTML = marked.parse(content);
    } else {
        messageContent.textContent = content;
    }
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    
    if (chatArea) {
        chatArea.appendChild(messageDiv);
        chatArea.scrollTop = chatArea.scrollHeight;
    }
    
    // Store message in history
    messageHistory.push({ content, sender, timestamp: new Date() });
}

function updateStatus(status) {
    if (statusDot) {
        statusDot.className = `status-dot ${status === 'error' ? 'error' : ''}`;
    }
    
    if (statusText) {
        statusText.textContent = status === 'typing' ? 'Yazıyor...' : 'Çevrimiçi';
    }
}



document.addEventListener('DOMContentLoaded', function() {
    
    loadUserState();
    console.log('WearCast app initialized');

    document.getElementById('userMenuButton')?.addEventListener('click', () => {
        const dropdown = document.getElementById('userDropdown');
        dropdown?.classList.toggle('hidden');
    });

    document.getElementById('profileBtn')?.addEventListener('click', async () => {
        const modal = document.getElementById("profileModal");
        const token = localStorage.getItem("access_token");

        if (!token) return alert("Giriş yapmanız gerekiyor.");

        try {
            console.log("Token:", token);

            const meRes = await fetch("http://localhost:5000/me", {
            headers: { Authorization: `Bearer ${token}` }
            });
            const meData = await meRes.json();
            console.log("Me endpoint sonucu:", meData);

            const userId = meData.id;
            console.log("Kullanıcı ID:", userId);

            // Supabase profil sorgusu - DISABLED FOR PUBLIC REPO
            /*
            const { data, error } = await supabase
                .from("user_profiles")
                .select("first_name, last_name,email, age, gender, city")
                .eq("id", userId)
                .single();

            console.log("Supabase sonucu:", data, error);
            */

            // Mock data for demo purposes
            const data = {
                first_name: "Demo",
                last_name: "User",
                email: "demo@example.com",
                age: 25,
                gender: "other",
                city: "Demo City"
            };
            const error = null;

            const genderMap = {
                male: "Erkek",
                female: "Kadın",
                other: "Diğer"

            }

            if (error) throw error;

            document.getElementById("profileName").textContent = data.first_name || "-";
            document.getElementById("profileSurname").textContent = data.last_name || "-";
            document.getElementById("profileEmail").textContent = data.email || "-";
            document.getElementById("profileAge").textContent = data.age || "-";
            document.getElementById("profileGender").textContent = genderMap[data.gender] || "-";
            document.getElementById("profileCity").textContent = data.city || "-";

            modal.style.display = "block";
        } catch (err) {
            console.error("Profil alınamadı:", err);
            alert("Profil bilgisi alınamadı.");
        }
    });
    document.querySelector(".close-button")?.addEventListener("click", () => {
        document.getElementById("profileModal").style.display = "none";
    });
    window.addEventListener("click", (event) => {
        if (event.target === document.getElementById("profileModal")) {
            document.getElementById("profileModal").style.display = "none";
        }
    });


    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        logout();
    });
});