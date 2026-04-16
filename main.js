import { firebaseConfig, stripeConfig, adsenseConfig } from './config.js';

// Wait for DOM to load completely
document.addEventListener('DOMContentLoaded', () => {
    
    // ============ AGE VERIFICATION ============ //
    const ageModal = document.getElementById('ageModal');
    const ageCheck = document.getElementById('ageCheck');
    const ageBtn = document.getElementById('ageBtn');
    const loginScreen = document.getElementById('loginScreen');
    const homeScreen = document.getElementById('homeScreen');
    const aboutPage = document.getElementById('aboutPage');
    const videoScreen = document.getElementById('videoScreen');

    // Show Age Modal first on every page load
    const isAgeVerified = localStorage.getItem('ageVerified');
    if(isAgeVerified === 'true') {
        ageModal.style.display = 'none';
        loginScreen.classList.add('active');
    } else {
        ageModal.style.display = 'flex';
        loginScreen.classList.remove('active');
        homeScreen.classList.remove('active');
        aboutPage.classList.remove('active');
        videoScreen.classList.remove('active');
    }

    ageCheck.addEventListener('change', () => {
        ageBtn.disabled = !ageCheck.checked;
        ageBtn.style.opacity = ageCheck.checked ? '1' : '0.5';
    });

    ageBtn.addEventListener('click', () => {
        if(ageCheck.checked) {
            ageModal.style.display = 'none';
            localStorage.setItem('ageVerified', 'true');
            loginScreen.classList.add('active');
        }
    });

    // ============ FIREBASE INITIALIZATION ============ //
    import('https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js').then(({ initializeApp }) => {
        import('https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js').then(({ getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged }) => {
            
            const app = initializeApp(firebaseConfig);
            const auth = getAuth(app);
            const provider = new GoogleAuthProvider();

            let currentUser = null;
            let selectedGender = null;
            let partnerId = null;
            let lastMatchTime = 0;
            let localStream = null;
            let beautyFilterOn = true;
            let isPremium = localStorage.getItem('isPremium') === 'true';

            // DOM Elements
            const googleLoginBtn = document.getElementById('googleLoginBtn');
            const loginNavBtn = document.getElementById('loginNavBtn');
            const logoutBtn = document.getElementById('logoutBtn');
            const userAvatar = document.getElementById('userAvatar');
            const userInfo = document.getElementById('userInfo');
            const premiumBadge = document.getElementById('premiumBadge');
            const genderCards = document.querySelectorAll('.gender-card');
            const startBtn = document.getElementById('startBtn');
            const aboutBtn = document.getElementById('aboutBtn');
            const backBtn = document.getElementById('backBtn');
            const searchingOverlay = document.getElementById('searchingOverlay');
            const cancelBtn = document.getElementById('cancelBtn');
            const nextBtn = document.getElementById('nextBtn');
            const endBtn = document.getElementById('endBtn');
            const reportBtn = document.getElementById('reportBtn');
            const reportModal = document.getElementById('reportModal');
            const cancelReport = document.getElementById('cancelReport');
            const blockUser = document.getElementById('blockUser');
            const chatInput = document.getElementById('chatInput');
            const sendBtn = document.getElementById('sendBtn');
            const chatMessages = document.getElementById('chatMessages');
            const micBtn = document.getElementById('micBtn');
            const cameraBtn = document.getElementById('cameraBtn');
            const beautyBtn = document.getElementById('beautyBtn');
            const localVideo = document.getElementById('localVideo');
            const beautyCanvas = document.getElementById('beautyCanvas');
            const micIcon = document.getElementById('micIcon');
            const cameraIcon = document.getElementById('cameraIcon');
            
            // Premium Elements
            const premiumNavBtn = document.getElementById('premiumNavBtn');
            const premiumModal = document.getElementById('premiumModal');
            const closePremium = document.getElementById('closePremium');
            const premiumPayBtn = document.getElementById('premiumPayBtn');
            const homeAd = document.getElementById('homeAd');
            const videoAd = document.getElementById('videoAd');
            const aboutAd = document.getElementById('aboutAd');

            // Initialize Premium Status
            updatePremiumUI();

            // Navigation: Login button on top
            loginNavBtn.addEventListener('click', () => {
                if(!currentUser) {
                    loginScreen.classList.add('active');
                    homeScreen.classList.remove('active');
                }
            });

            // About Page Navigation
            aboutBtn.addEventListener('click', () => {
                homeScreen.classList.remove('active');
                aboutPage.classList.add('active');
            });

            backBtn.addEventListener('click', () => {
                aboutPage.classList.remove('active');
                homeScreen.classList.add('active');
            });

            // Premium Modal
            premiumNavBtn.addEventListener('click', () => {
                premiumModal.classList.add('show');
            });

            closePremium.addEventListener('click', () => {
                premiumModal.classList.remove('show');
            });

            // Premium Payment with Stripe
            premiumPayBtn.addEventListener('click', async () => {
                if(!currentUser) {
                    alert('Please login first to upgrade to premium');
                    premiumModal.classList.remove('show');
                    loginScreen.classList.add('active');
                    return;
                }

                premiumPayBtn.disabled = true;
                premiumPayBtn.textContent = 'Processing...';

                // Stripe Checkout - For production you need backend
                const stripe = Stripe(stripeConfig.publishableKey);
                
                try {
                    // Demo: Simulate successful payment
                    // In production: Create checkout session on your backend server
                    alert('Demo Mode: Premium Activated!\n\nFor real payments, setup Stripe backend with Cloud Functions or Node.js server.');
                    
                    isPremium = true;
                    localStorage.setItem('isPremium', 'true');
                    updatePremiumUI();
                    premiumModal.classList.remove('show');
                    
                } catch (error) {
                    alert('Payment failed: ' + error.message);
                } finally {
                    premiumPayBtn.disabled = false;
                    premiumPayBtn.textContent = 'Upgrade Now';
                }
            });

            function updatePremiumUI() {
                if(isPremium) {
                    premiumBadge.style.display = 'inline-block';
                    premiumNavBtn.style.display = 'none';
                    // Hide all ads for premium users
                    if(homeAd) homeAd.style.display = 'none';
                    if(videoAd) videoAd.style.display = 'none';
                    if(aboutAd) aboutAd.style.display = 'none';
                } else {
                    premiumBadge.style.display = 'none';
                    premiumNavBtn.style.display = 'block';
                    // Show ads for free users
                    if(homeAd) homeAd.style.display = 'block';
                    if(videoAd) videoAd.style.display = 'block';
                    if(aboutAd) aboutAd.style.display = 'block';
                }
            }

            // Google Login
            googleLoginBtn.addEventListener('click', async () => {
                try {
                    const result = await signInWithPopup(auth, provider);
                    currentUser = result.user;
                    showHomeScreen();
                } catch (error) {
                    alert('Login failed: ' + error.message);
                    console.error(error);
                }
            });

            // Logout
            logoutBtn.addEventListener('click', async () => {
                await signOut(auth);
                currentUser = null;
                isPremium = false;
                localStorage.removeItem('isPremium');
                loginScreen.classList.add('active');
                homeScreen.classList.remove('active');
                videoScreen.classList.remove('active');
                userInfo.style.display = 'none';
                loginNavBtn.style.display = 'block';
                updatePremiumUI();
            });

            // Auth State Check
            onAuthStateChanged(auth, (user) => {
                if(user) {
                    currentUser = user;
                    userAvatar.src = user.photoURL || 'https://via.placeholder.com/32';
                    userInfo.style.display = 'flex';
                    loginNavBtn.style.display = 'none';
                    showHomeScreen();
                } else {
                    if(localStorage.getItem('ageVerified') === 'true') {
                        loginScreen.classList.add('active');
                        homeScreen.classList.remove('active');
                        userInfo.style.display = 'none';
                        loginNavBtn.style.display = 'block';
                    }
                }
            });

            function showHomeScreen() {
                loginScreen.classList.remove('active');
                homeScreen.classList.add('active');
            }

            // Gender Selection
            genderCards.forEach(card => {
                card.addEventListener('click', () => {
                    genderCards.forEach(c => c.classList.remove('selected'));
                    card.classList.add('selected');
                    selectedGender = card.dataset.gender;
                    startBtn.disabled = false;
                });
            });

            // Start Video Call with Rate Limiting
            startBtn.addEventListener('click', async () => {
                if(!selectedGender) return;
                
                const now = Date.now();
                if(now - lastMatchTime < 10000) {
                    alert('Please wait 10 seconds before matching again');
                    return;
                }
                lastMatchTime = now;
                
                // Show only searching overlay
                searchingOverlay.classList.add('show');
                reportModal.classList.remove('show');
                
                // Load video ad if not premium
                if(!isPremium && videoAd) {
                    try {
                        (adsbygoogle = window.adsbygoogle || []).push({});
                    } catch (e) {
                        console.log('Ad load failed:', e);
                    }
                }
                
                try {
                    localStream = await navigator.mediaDevices.getUserMedia({ 
                        video: true, 
                        audio: true 
                    });
                    localVideo.srcObject = localStream;
                    startBeautyFilter();
                } catch (err) {
                    console.error("Camera access denied:", err);
                    alert("Camera and microphone access is required for video calls");
                    searchingOverlay.classList.remove('show');
                    return;
                }
                
                setTimeout(() => {
                    searchingOverlay.classList.remove('show');
                    homeScreen.classList.remove('active');
                    videoScreen.classList.add('active');
                    partnerId = "dummy-partner-123";
                }, 3000);
            });

            // Cancel Search
            cancelBtn.addEventListener('click', () => {
                searchingOverlay.classList.remove('show');
                if(localStream) {
                    localStream.getTracks().forEach(track => track.stop());
                }
            });

            // Next Button
            nextBtn.addEventListener('click', () => {
                chatMessages.innerHTML = '';
                searchingOverlay.classList.add('show');
                reportModal.classList.remove('show');
                setTimeout(() => {
                    searchingOverlay.classList.remove('show');
                }, 3000);
            });

            // End Button
            endBtn.addEventListener('click', () => {
                videoScreen.classList.remove('active');
                homeScreen.classList.add('active');
                selectedGender = null;
                partnerId = null;
                chatMessages.innerHTML = '';
                genderCards.forEach(c => c.classList.remove('selected'));
                startBtn.disabled = true;
                
                if(localStream) {
                    localStream.getTracks().forEach(track => track.stop());
                }
            });

            // Report & Block - Show only report modal
            reportBtn.addEventListener('click', () => {
                reportModal.classList.add('show');
                searchingOverlay.classList.remove('show');
            });

            cancelReport.addEventListener('click', () => {
                reportModal.classList.remove('show');
            });

            blockUser.addEventListener('click', () => {
                alert('User has been blocked and reported');
                reportModal.classList.remove('show');
                endBtn.click();
            });

            // Mic Toggle
            let isMicOn = true;
            micBtn.addEventListener('click', () => {
                isMicOn = !isMicOn;
                micBtn.classList.toggle('muted', !isMicOn);
                if(localStream) {
                    localStream.getAudioTracks().forEach(track => track.enabled = isMicOn);
                }
                micIcon.innerHTML = isMicOn 
                    ? '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" stroke-width="2"/><path d="M19 10v2a7 7 0 0 1-14 0v-2" stroke-width="2"/><line x1="12" y1="19" x2="12" y2="23" stroke-width="2"/><line x1="8" y1="23" x2="16" y2="23" stroke-width="2"/>'
                    : '<path d="M1 1l22 22M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6M17 16.95A7 7 0 0 1 5 12V5" stroke-width="2"/><path d="M11 5a3 3 0 0 0 3 3v3" stroke-width="2"/><line x1="12" y1="19" x2="12" y2="23" stroke-width="2"/><line x1="8" y1="23" x2="16" y2="23" stroke-width="2"/>';
            });

            // Camera Toggle
            let isCameraOn = true;
            cameraBtn.addEventListener('click', () => {
                isCameraOn = !isCameraOn;
                cameraBtn.classList.toggle('off', !isCameraOn);
                if(localStream) {
                    localStream.getVideoTracks().forEach(track => track.enabled = isCameraOn);
                }
                localVideo.style.opacity = isCameraOn ? '1' : '0';
                beautyCanvas.style.opacity = isCameraOn ? '1' : '0';
                cameraIcon.innerHTML = isCameraOn
                    ? '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke-width="2"/><circle cx="12" cy="13" r="4" stroke-width="2"/>'
                    : '<path d="M1 1l22 22M21 12.3a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-11z" stroke-width="2"/><line x1="12" y1="13" x2="12" y2="13" stroke-width="2"/>';
            });

            // Beauty Filter Toggle - Default ON
            beautyBtn.addEventListener('click', () => {
                beautyFilterOn = !beautyFilterOn;
                beautyBtn.classList.toggle('active', beautyFilterOn);
                beautyCanvas.style.filter = beautyFilterOn 
                    ? 'brightness(1.1) contrast(1.05) saturate(1.1) blur(0.5px)' 
                    : 'none';
            });

            // Beauty Filter Canvas
            function startBeautyFilter() {
                const ctx = beautyCanvas.getContext('2d');
                
                function drawFrame() {
                    if(localVideo.readyState === localVideo.HAVE_ENOUGH_DATA && isCameraOn) {
                        beautyCanvas.width = localVideo.videoWidth;
                        beautyCanvas.height = localVideo.videoHeight;
                        ctx.drawImage(localVideo, 0, 0, beautyCanvas.width, beautyCanvas.height);
                        
                        if(beautyFilterOn) {
                            ctx.filter = 'brightness(1.1) contrast(1.05) saturate(1.1) blur(0.5px)';
                            ctx.drawImage(beautyCanvas, 0, 0, beautyCanvas.width, beautyCanvas.height);
                            ctx.filter = 'none';
                        }
                    }
                    requestAnimationFrame(drawFrame);
                }
                drawFrame();
            }

            // Chat Function with Bad Word Filter
            function sendMessage() {
                const messageText = chatInput.value.trim();
                if (messageText === '' || !partnerId) return;
                
                const badWords = ['badword1', 'badword2', 'abuse', 'sex', 'porn'];
                let filteredText = messageText;
                badWords.forEach(word => {
                    filteredText = filteredText.replace(new RegExp(word, 'gi'), '***');
                });
                
                addMessage(filteredText, 'user');
                chatInput.value = '';
                
                setTimeout(() => {
                    addMessage('Hi! This is a dummy reply from partner', 'partner');
                }, 1000);
            }

            function addMessage(text, sender) {
                const messageDiv = document.createElement('div');
                messageDiv.className = `chat-message ${sender}`;
                messageDiv.textContent = text;
                
                messageDiv.style.cssText = `
                    max-width: 75%;
                    padding: 10px 14px;
                    border-radius: 16px;
                    margin-bottom: 8px;
                    font-size: 14px;
                    line-height: 1.4;
                    word-wrap: break-word;
                `;
                
                if(sender === 'user') {
                    messageDiv.style.background = 'linear-gradient(135deg, #8B5CF6, #EC4899)';
                    messageDiv.style.color = 'white';
                    messageDiv.style.marginLeft = 'auto';
                    messageDiv.style.borderBottomRightRadius = '4px';
                } else {
                    messageDiv.style.background = 'rgba(26,26,46,0.8)';
                    messageDiv.style.color = '#fff';
                    messageDiv.style.marginRight = 'auto';
                    messageDiv.style.borderBottomLeftRadius = '4px';
                    messageDiv.style.border = '1px solid rgba(139,92,246,0.2)';
                }
                
                chatMessages.appendChild(messageDiv);
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }

            sendBtn.addEventListener('click', sendMessage);
            chatInput.addEventListener('keypress', (e) => {
                