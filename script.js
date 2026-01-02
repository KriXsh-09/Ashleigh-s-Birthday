const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const question = document.querySelector('.question');
const sticker = document.getElementById('cat-sticker');

// Initial setup - Use Cookie (cat_cookie.png) as the first sticker
sticker.src = 'https://i.postimg.cc/ZnB81QVd/cat-cookie.png';

// Function to move the "no" button
// Function to move the "no" button
function moveNoButton() {
    const x = Math.random() * (window.innerWidth - noBtn.offsetWidth);
    const y = Math.random() * (window.innerHeight - noBtn.offsetHeight);

    noBtn.style.position = 'absolute';
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
}

noBtn.addEventListener('mouseover', moveNoButton);
noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent clicking
    moveNoButton();
});

// Functionality for the "yes" button (leads to Hehe section)
yesBtn.addEventListener('click', () => {
    document.getElementById('main-container').style.display = 'none';
    document.getElementById('hehe-section').style.display = 'block';
    startConfettiLoop();
});

// Functionality for the "next" button in Hehe section
document.getElementById('next-btn-hehe').addEventListener('click', () => {
    document.getElementById('hehe-section').style.display = 'none';
    document.getElementById('main-container').style.display = 'block';

    // Setup the Gift-holding cat view
    question.innerHTML = "Yay! I have a gift for you! <br> (Click the gift to open it)";
    document.querySelector('.buttons').style.display = 'none';

    // Change sticker to Star with Gift (star_gift.png)
    sticker.src = 'https://i.postimg.cc/hj7fMkSh/star-gift.png';
    sticker.classList.add('clickable-sticker');

    // Add a bounce effect to make it look clickable
    document.getElementById('sticker-container').classList.remove('floating');
    document.getElementById('sticker-container').classList.add('gift-bounce');

    startConfettiLoop();
});

// Functionality for clicking the happy cat sticker (leads to Camera)
sticker.addEventListener('click', () => {
    if (sticker.src.includes('star-gift.png')) {
        document.getElementById('main-container').style.display = 'none';
        document.getElementById('camera-section').style.display = 'block';
        startCamera();
        startConfettiLoop();
    }
});

function startCamera() {
    const video = document.getElementById('webcam');

    // Request camera with specific constraints
    navigator.mediaDevices.getUserMedia({
        video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
        },
        audio: false
    })
        .then(stream => {
            video.srcObject = stream;
            // Ensure video plays
            video.onloadedmetadata = () => {
                video.play().catch(err => {
                    console.error("Error playing video:", err);
                });
            };
        })
        .catch(err => {
            console.error("Error accessing camera:", err);
            alert("Camera error: " + err.message + "\nPlease check your camera permissions and try again.");
        });
}

// Store interval references for cleanup
let confettiInterval = null;
let birdInterval = null;

document.getElementById('capture-btn').addEventListener('click', () => {
    const video = document.getElementById('webcam');
    const canvas = document.getElementById('photo-canvas');
    const capturedPhoto = document.getElementById('captured-photo');

    // Check if video is actually playing
    if (video.readyState !== video.HAVE_ENOUGH_DATA) {
        alert('Please wait for the camera to fully load!');
        return;
    }

    // Draw photo from video to canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    if (canvas.width === 0 || canvas.height === 0) {
        alert('Camera not ready yet. Please wait a moment and try again.');
        return;
    }

    canvas.getContext('2d').drawImage(video, 0, 0);

    // Show photo in the birthday section
    capturedPhoto.src = canvas.toDataURL('image/png');

    // Stop camera stream
    video.srcObject.getTracks().forEach(track => track.stop());

    // Transition to birthday section
    document.getElementById('camera-section').style.display = 'none';
    document.getElementById('birthday-section').style.display = 'block';

    createBirds();
    startConfettiLoop();

    // Start listening for blowing
    startBlowDetection();
});

// Microphone-based blow detection
let blowDetected = false;

function startBlowDetection() {
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then(stream => {
            const audioContext = new AudioContext();
            const microphone = audioContext.createMediaStreamSource(stream);
            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 512;

            microphone.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            function detectBlow() {
                if (blowDetected) return;

                analyser.getByteFrequencyData(dataArray);

                // Calculate average volume
                let sum = 0;
                for (let i = 0; i < dataArray.length; i++) {
                    sum += dataArray[i];
                }
                const average = sum / dataArray.length;

                // If sound is loud enough (blowing detected)
                if (average > 70) {
                    blowDetected = true;
                    blowOutCandle(stream);
                    return;
                }

                requestAnimationFrame(detectBlow);
            }

            detectBlow();
        })
        .catch(err => {
            console.error('Error accessing microphone:', err);
            document.getElementById('blow-hint').textContent = '✨ Click the candle to make a wish!';
            // Fallback: allow clicking the candle
            document.getElementById('flame').addEventListener('click', () => {
                if (!blowDetected) {
                    blowDetected = true;
                    blowOutCandle(null);
                }
            });
        });
}

function blowOutCandle(stream) {
    const flame = document.getElementById('flame');
    const blowHint = document.getElementById('blow-hint');

    // Stop all background animations for smooth scroll
    if (confettiInterval) clearInterval(confettiInterval);
    if (birdInterval) clearInterval(birdInterval);

    // Clean up existing animated elements
    document.querySelectorAll('.confetti').forEach(el => el.remove());
    document.querySelectorAll('.bird').forEach(el => el.remove());

    // Blow out animation
    flame.classList.add('blown-out');
    blowHint.textContent = '🎉 Wish granted!';
    // Play cheering sound and birthday song
    playSound(cheerSound);
    playBirthdaySong();

    // Stop microphone
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
    }

    // Show scroll popup after a short delay
    setTimeout(() => {
        document.getElementById('scroll-popup').style.display = 'flex';
        // Simple gentle confetti for scroll
        createGentleConfetti();
    }, 1000);
}

function createGentleConfetti() {
    const types = ['✨', '⭐', '💖'];
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti gentle';
            confetti.innerText = types[Math.floor(Math.random() * types.length)];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = Math.random() * 100 + 'vh';
            confetti.style.fontSize = Math.random() * 10 + 15 + 'px';
            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), 3000);
        }, i * 150);
    }
}

function createBirds() {
    const birdsContainer = document.querySelector('.birds-container');
    const birdIcons = ['🐦', '🐤', '🕊️', '🦋'];

    // Initial burst - fewer birds
    for (let i = 0; i < 5; i++) {
        spawnBird();
    }

    // Slower continuous spawning
    birdInterval = setInterval(spawnBird, 3000);

    function spawnBird() {
        if (blowDetected) return; // Stop spawning after candle is blown
        const bird = document.createElement('div');
        bird.className = 'bird';
        bird.innerText = birdIcons[Math.floor(Math.random() * birdIcons.length)];
        bird.style.left = Math.random() * 90 + 5 + 'vw';
        bird.style.top = Math.random() * 70 + 10 + 'vh';
        birdsContainer.appendChild(bird);

        // Remove after animation completes
        setTimeout(() => bird.remove(), 4000);
    }
}

function startConfettiLoop() {
    createConfetti();
    if (confettiInterval) clearInterval(confettiInterval);
    confettiInterval = setInterval(createConfetti, 4000);
}

function createConfetti() {
    if (blowDetected) return; // Stop after candle is blown

    // Twisted Series Themed Confetti: Books, Crown, Diamond, Stars, Hearts
    const types = ['✨', '⭐', '💖', '👑', '💎', '📖', '🌹'];
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.innerText = types[Math.floor(Math.random() * types.length)];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.top = Math.random() * 100 + 'vh';
            confetti.style.fontSize = Math.random() * 10 + 15 + 'px';
            document.body.appendChild(confetti);

            setTimeout(() => confetti.remove(), 2000);
        }, i * 80);
    }
}
// Sound Effects
const cheerSound = new Audio('https://www.soundjay.com/human/applause-01.mp3');
cheerSound.volume = 0.3;

// Birthday song with multiple fallback sources
const birthdaySongSources = [
    'https://freesound.org/data/previews/415/415079_5121236-lq.mp3',
    'https://cdn.pixabay.com/download/audio/2022/03/15/audio_8cb749d484.mp3',
    'https://www.soundjay.com/misc/sounds/magic-chime-05.mp3'
];

let birthdaySong = new Audio();
birthdaySong.volume = 1.0;

// Try to load the first available source
function loadBirthdaySong(index = 0) {
    if (index >= birthdaySongSources.length) {
        console.log("All birthday song sources failed, using celebration sound only");
        return;
    }

    birthdaySong.src = birthdaySongSources[index];
    birthdaySong.onerror = () => {
        console.log("Failed to load: " + birthdaySongSources[index] + ", trying next...");
        loadBirthdaySong(index + 1);
    };
    birthdaySong.oncanplaythrough = () => {
        console.log("Birthday song loaded successfully from: " + birthdaySongSources[index]);
    };
}

loadBirthdaySong();

function playSound(audio) {
    const sound = audio.cloneNode();
    sound.volume = audio.volume;
    sound.play().catch(e => {
        console.log("Audio play blocked or failed: " + e.message);
    });
}

// Also try to play birthday song directly (not cloned) for longer tracks
function playBirthdaySong() {
    birthdaySong.currentTime = 0;
    birthdaySong.play().catch(e => {
        console.log("Birthday song play failed: " + e.message);
    });
}

// Start the celebration immediately!
startConfettiLoop();

// Preload Images for smooth transitions
function preloadImages() {
    const imageUrls = [
        'https://i.postimg.cc/qq3Km3vN/cookie-hehe.png',
        'https://i.postimg.cc/hj7fMkSh/star-gift.png',
        'https://i.postimg.cc/63TdKbtg/cookie-camera.jpg',
        'https://i.postimg.cc/rw8RcZJ2/Cake.png'
    ];
    imageUrls.forEach(url => {
        const img = new Image();
        img.src = url;
    });
}

preloadImages();
