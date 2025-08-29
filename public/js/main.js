// public/js/main.js
// O'zgaruvchilar
let currentVideoId = null;
let currentVideoIndex = 0;
let videos = [];

document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const closeMenu = document.getElementById('close-menu');
    
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.remove('-translate-y-full');
    });
    
    closeMenu.addEventListener('click', () => {
        mobileMenu.classList.add('-translate-y-full');
    });
    
    // Galereya navigatsiyasi
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const galleryContainer = document.getElementById('gallery-container');
    
    prevBtn.addEventListener('click', () => {
        galleryContainer.scrollBy({ left: -300, behavior: 'smooth' });
    });
    
    nextBtn.addEventListener('click', () => {
        galleryContainer.scrollBy({ left: 300, behavior: 'smooth' });
    });
    
    // Quantum particles effect
    createParticles();
    
    // Yuklash postlar, galereya va videolar
    loadPosts();
    loadGallery();
    loadVideos();
    
    // Contact form
    const contactForm = document.getElementById('contact-form');
    contactForm.addEventListener('submit', handleContactSubmit);
    
    // Video modal
    const videoModal = document.getElementById('video-modal');
    const closeModal = document.getElementById('close-modal');
    const modalVideo = document.getElementById('modal-video');
    
    closeModal.addEventListener('click', () => {
        videoModal.classList.remove('active');
        modalVideo.pause();
        document.body.style.overflow = 'auto';
    });
    
    // Modal tashqarisini bosganda yopish
    videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) {
            videoModal.classList.remove('active');
            modalVideo.pause();
            document.body.style.overflow = 'auto';
        }
    });
    
    // Video tugaganda modalni yopish
    modalVideo.addEventListener('ended', () => {
        // videoModal.classList.remove('active');
        // document.body.style.overflow = 'auto';
    });
});

// Quantum particles yaratish
function createParticles() {
    const container = document.getElementById('particles-container');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.classList.add('quantum-particle');
        
        // Random position and size
        const size = Math.random() * 3 + 1;
        const posX = Math.random() * 100;
        const posY = Math.random() * 100;
        
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${posX}%`;
        particle.style.top = `${posY}%`;
        
        // Animation
        particle.style.animation = `
            float ${Math.random() * 10 + 5}s ease-in-out infinite,
            pulse ${Math.random() * 5 + 3}s ease-in-out infinite
        `;
        
        container.appendChild(particle);
    }
}

// Postlarni yuklash
async function loadPosts() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/posts');
        const posts = await response.json();
        
        const postsContainer = document.getElementById('posts-container');
        postsContainer.innerHTML = '';
        
        posts.forEach(post => {
            const postElement = document.createElement('div');
            postElement.classList.add('quantum-card', 'p-6');
            
            let mediaHtml = '';
            if (post.mediaType === 'image' && post.mediaUrl) {
                mediaHtml = `<img src="${post.mediaUrl}" alt="${post.title}" class="w-full h-48 object-cover rounded-lg mb-4 cursor-pointer" onclick="openImageModal('${post.mediaUrl}')">`;
            } else if (post.mediaType === 'video' && post.mediaUrl) {
                mediaHtml = `
                    <video class="w-full h-48 object-cover rounded-lg mb-4" controls>
                        <source src="${post.mediaUrl}" type="video/mp4">
                    </video>
                `;
            }
            
            postElement.innerHTML = `
                ${mediaHtml}
                <h3 class="text-xl font-bold mb-2 quantum-text">${post.title}</h3>
                <p class="text-gray-300 mb-4">${post.content}</p>
                <div class="text-sm text-gray-400">${new Date(post.createdAt).toLocaleDateString()}</div>
            `;
            
            postsContainer.appendChild(postElement);
        });
    } catch (error) {
        console.error('Xatolik postlarni yuklashda:', error);
    }
}

// Rasm modalini ochish
function openImageModal(imageUrl) {
    const modal = document.createElement('div');
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
    modal.style.display = 'flex';
    modal.style.justifyContent = 'center';
    modal.style.alignItems = 'center';
    modal.style.zIndex = '1000';
    modal.style.cursor = 'pointer';
    
    modal.innerHTML = `
        <img src="${imageUrl}" style="max-width: 90%; max-height: 90%; object-fit: contain;">
        <button style="position: absolute; top: 20px; right: 20px; background: #f00; color: white; border: none; border-radius: 50%; width: 40px; height: 40px; font-size: 20px;">×</button>
    `;
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.tagName === 'BUTTON') {
            document.body.removeChild(modal);
            document.body.style.overflow = 'auto';
        }
    });
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

// Galereyani yuklash
async function loadGallery() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/gallery');
        const gallery = await response.json();
        
        const galleryContainer = document.getElementById('gallery-container');
        galleryContainer.innerHTML = '';
        
        gallery.forEach(item => {
            const galleryItem = document.createElement('div');
            galleryItem.classList.add('gallery-item');
            
            galleryItem.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.title}" class="cursor-pointer" onclick="openImageModal('${item.imageUrl}')">
                <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                    <h3 class="text-lg font-bold text-white">${item.title}</h3>
                </div>
            `;
            
            galleryContainer.appendChild(galleryItem);
        });
    } catch (error) {
        console.error('Xatolik galereyani yuklashda:', error);
    }
}

// Video modalini ochish
async function openVideoModal(videoId, index = 0) {
    try {
        const response = await fetch(`https://husanuchun.onrender.com/api/videos/${videoId}`);
        const video = await response.json();
        
        const modalVideo = document.getElementById('modal-video');
        const videoModal = document.getElementById('video-modal');
        const likeCount = document.getElementById('like-count');
        const commentCount = document.getElementById('comment-count');
        
        currentVideoId = videoId;
        currentVideoIndex = index;
        
        modalVideo.src = video.videoUrl;
        likeCount.textContent = video.likes;
        commentCount.textContent = video.comments.length;
        
        // Kommentlarni yuklash
        renderComments(video.comments);
        
        videoModal.classList.add('active');
        modalVideo.play();
        document.body.style.overflow = 'hidden';
        
        // Video tugaganda keyingi videoga o'tish
        modalVideo.onended = () => {
            playNextVideo();
        };
    } catch (error) {
        console.error('Xatolik videoni ochishda:', error);
        // Agar API ishlamasa, demo rejimda ishlaymiz
        demoVideoModal();
    }
}

// Demo rejim - API ishlamaganda
function demoVideoModal() {
    const modalVideo = document.getElementById('modal-video');
    const videoModal = document.getElementById('video-modal');
    const likeCount = document.getElementById('like-count');
    const commentCount = document.getElementById('comment-count');
    
    // Demo video manbasi
    modalVideo.src = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
    likeCount.textContent = "125";
    commentCount.textContent = "24";
    
    // Demo kommentlar
    const demoComments = [
        {
            _id: "1",
            username: "foydalanuvchi1",
            text: "Ajoyib video!",
            likes: 5,
            replies: [],
            createdAt: new Date()
        },
        {
            _id: "2",
            username: "foydalanuvchi2",
            text: "Menga ham yoqdi",
            likes: 3,
            replies: [
                {
                    _id: "2-1",
                    username: "foydalanuvchi3",
                    text: "Men ham rozi",
                    likes: 1,
                    createdAt: new Date()
                }
            ],
            createdAt: new Date()
        }
    ];
    
    renderComments(demoComments);
    
    videoModal.classList.add('active');
    modalVideo.play();
    document.body.style.overflow = 'hidden';
    
    // Video tugaganda modalni yopish
    modalVideo.onended = () => {
        videoModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    };
}

// Videolarni yuklash (demo rejim)
async function loadVideos() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/videos');
        videos = await response.json();
        
        // Agar API dan javob kelmasa, demo ma'lumotlardan foydalanish
        if (!videos || videos.length === 0) {
            videos = [
                {
                    _id: "1",
                    title: "Demo Video 1",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
                    likes: 125,
                    comments: []
                },
                {
                    _id: "2",
                    title: "Demo Video 2",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
                    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg",
                    likes: 89,
                    comments: []
                },
                {
                    _id: "3",
                    title: "Demo Video 3",
                    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                    thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg",
                    likes: 203,
                    comments: []
                }
            ];
        }
        
        const videosContainer = document.getElementById('videos-container');
        videosContainer.innerHTML = '';
        
        videos.forEach((video, index) => {
            const videoElement = document.createElement('div');
            videoElement.classList.add('quantum-card', 'p-4');
            
            videoElement.innerHTML = `
                <div class="relative cursor-pointer" onclick="openVideoModal('${video._id}', ${index})">
                    <img src="${video.thumbnail}" alt="${video.title}" class="w-full h-48 object-cover rounded-lg">
                    <div class="absolute inset-0 flex items-center justify-center">
                        <div class="w-16 h-16 rounded-full bg-[#0ff0fc] bg-opacity-80 flex items-center justify-center">
                            <i class="fas fa-play text-2xl text-black"></i>
                        </div>
                    </div>
                </div>
                <h3 class="text-xl font-bold mt-4 quantum-text">${video.title}</h3>
                <div class="flex items-center mt-2 text-gray-400">
                    <i class="fas fa-heart mr-1"></i>
                    <span>${video.likes}</span>
                    <i class="fas fa-comment ml-4 mr-1"></i>
                    <span>${video.comments.length}</span>
                </div>
            `;
            
            videosContainer.appendChild(videoElement);
        });
    } catch (error) {
        console.error('Xatolik videolarni yuklashda:', error);
        
        // Xatolik yuz berganda demo videolarni yuklash
        const videosContainer = document.getElementById('videos-container');
        videosContainer.innerHTML = `
            <div class="col-span-3 text-center py-10">
                <p class="text-xl text-gray-400 mb-4">Serverga ulanib bo'lmadi. Demo rejimda ishlamoqdasiz.</p>
                <button onclick="loadDemoVideos()" class="quantum-btn">Demo Videolarni Yuklash</button>
            </div>
        `;
    }
}

// Demo videolarni yuklash
function loadDemoVideos() {
    videos = [
        {
            _id: "1",
            title: "Demo Video 1",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
            likes: 125,
            comments: []
        },
        {
            _id: "2",
            title: "Demo Video 2",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
            thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg",
            likes: 89,
            comments: []
        },
        {
            _id: "3",
            title: "Demo Video 3",
            videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            thumbnail: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg",
            likes: 203,
            comments: []
        }
    ];
    
    const videosContainer = document.getElementById('videos-container');
    videosContainer.innerHTML = '';
    
    videos.forEach((video, index) => {
        const videoElement = document.createElement('div');
        videoElement.classList.add('quantum-card', 'p-4');
        
        videoElement.innerHTML = `
            <div class="relative cursor-pointer" onclick="openVideoModal('${video._id}', ${index})">
                <img src="${video.thumbnail}" alt="${video.title}" class="w-full h-48 object-cover rounded-lg">
                <div class="absolute inset-0 flex items-center justify-center">
                    <div class="w-16 h-16 rounded-full bg-[#0ff0fc] bg-opacity-80 flex items-center justify-center">
                        <i class="fas fa-play text-2xl text-black"></i>
                    </div>
                </div>
            </div>
            <h3 class="text-xl font-bold mt-4 quantum-text">${video.title}</h3>
            <div class="flex items-center mt-2 text-gray-400">
                <i class="fas fa-heart mr-1"></i>
                <span>${video.likes}</span>
                <i class="fas fa-comment ml-4 mr-1"></i>
                <span>${video.comments.length}</span>
            </div>
        `;
        
        videosContainer.appendChild(videoElement);
    });
}

// Keyingi videoni ijro etish
function playNextVideo() {
    if (videos.length > 0) {
        currentVideoIndex = (currentVideoIndex + 1) % videos.length;
        openVideoModal(videos[currentVideoIndex]._id, currentVideoIndex);
    }
}

// Oldingi videoni ijro etish
function playPrevVideo() {
    if (videos.length > 0) {
        currentVideoIndex = (currentVideoIndex - 1 + videos.length) % videos.length;
        openVideoModal(videos[currentVideoIndex]._id, currentVideoIndex);
    }
}

// Kommentlarni ko'rsatish/yashirish
function toggleComments() {
    const commentsSection = document.getElementById('comments-section');
    if (commentsSection.style.display === 'none') {
        commentsSection.style.display = 'block';
    } else {
        commentsSection.style.display = 'none';
    }
}

// Commentlarni render qilish
function renderComments(comments) {
    const commentsContainer = document.getElementById('comments-container');
    
    if (!comments || comments.length === 0) {
        commentsContainer.innerHTML = '<p class="text-gray-400 text-center">Hozircha izohlar yo\'q</p>';
        return;
    }
    
    commentsContainer.innerHTML = comments.map(comment => `
        <div class="comment">
            <div class="comment-header">
                <span class="comment-username">${comment.username}</span>
                <div class="comment-actions">
                    <span class="comment-action" onclick="likeComment('${comment._id}')">
                        <i class="fas fa-heart"></i> ${comment.likes}
                    </span>
                    <span class="comment-action" onclick="toggleReplyForm('${comment._id}')">
                        <i class="fas fa-reply"></i>
                    </span>
                </div>
            </div>
            <p class="comment-text">${comment.text}</p>
            <div class="text-xs text-gray-400">${new Date(comment.createdAt).toLocaleDateString()}</div>
            
            <div class="reply-form" id="reply-form-${comment._id}" style="display: none; margin-top: 10px;">
                <input type="text" id="reply-username-${comment._id}" placeholder="Ismingiz" class="w-full p-2 rounded bg-[#0a0a1a] border border-[#0ff0fc] mb-2">
                <textarea id="reply-text-${comment._id}" placeholder="Javobingiz" class="w-full p-2 rounded bg-[#0a0a1a] border border-[#0ff0fc] mb-2" rows="2"></textarea>
                <button onclick="addReply('${comment._id}')" class="quantum-btn w-full">Yuborish</button>
            </div>
            
            ${comment.replies && comment.replies.length > 0 ? `
                <div class="replies">
                    ${comment.replies.map(reply => `
                        <div class="comment">
                            <div class="comment-header">
                                <span class="comment-username">${reply.username}</span>
                                <span class="comment-action" onclick="likeReply('${comment._id}', '${reply._id}')">
                                    <i class="fas fa-heart"></i> ${reply.likes}
                                </span>
                            </div>
                            <p class="comment-text">${reply.text}</p>
                            <div class="text-xs text-gray-400">${new Date(reply.createdAt).toLocaleDateString()}</div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `).join('');
}

// Reply formani ko'rsatish/yashirish
function toggleReplyForm(commentId) {
    const replyForm = document.getElementById(`reply-form-${commentId}`);
    if (replyForm.style.display === 'none') {
        replyForm.style.display = 'block';
    } else {
        replyForm.style.display = 'none';
    }
}

// Videoni like qilish
async function likeVideo(videoId) {
    try {
        const response = await fetch(`https://husanuchun.onrender.com/api/videos/${videoId}/like`, {
            method: 'POST'
        });
        
        if (response.ok) {
            const video = await response.json();
            document.getElementById('like-count').textContent = video.likes;
            loadVideos(); // Videolar ro'yxatini yangilash
        }
    } catch (error) {
        console.error('Xatolik videoni like qilishda:', error);
    }
}

// Comment qo'shish
async function addComment(event) {
    if (event) event.preventDefault();
    
    const username = document.getElementById('comment-username').value;
    const text = document.getElementById('comment-text').value;
    
    if (!username || !text) return;
    
    try {
        const response = await fetch(`https://husanuchun.onrender.com/api/videos/${currentVideoId}/comment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, text })
        });
        
        if (response.ok) {
            const video = await response.json();
            document.getElementById('comment-text').value = '';
            document.getElementById('comment-count').textContent = video.comments.length;
            renderComments(video.comments);
            loadVideos(); // Videolar ro'yxatini yangilash
        }
    } catch (error) {
        console.error('Xatolik comment qo\'shishda:', error);
    }
}

// Commentni like qilish
async function likeComment(commentId) {
    try {
        const response = await fetch(`https://husanuchun.onrender.com/api/videos/${currentVideoId}/comment/${commentId}/like`, {
            method: 'POST'
        });
        
        if (response.ok) {
            const video = await response.json();
            renderComments(video.comments);
        }
    } catch (error) {
        console.error('Xatolik comment like qilishda:', error);
    }
}

// Reply qo'shish
async function addReply(commentId) {
    const username = document.getElementById(`reply-username-${commentId}`).value;
    const text = document.getElementById(`reply-text-${commentId}`).value;
    
    if (!username || !text) return;
    
    try {
        const response = await fetch(`https://husanuchun.onrender.com/api/videos/${currentVideoId}/comment/${commentId}/reply`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, text })
        });
        
        if (response.ok) {
            const video = await response.json();
            document.getElementById(`reply-username-${commentId}`).value = '';
            document.getElementById(`reply-text-${commentId}`).value = '';
            document.getElementById(`reply-form-${commentId}`).style.display = 'none';
            renderComments(video.comments);
        }
    } catch (error) {
        console.error('Xatolik reply qo\'shishda:', error);
    }
}

// Replyni like qilish
async function likeReply(commentId, replyId) {
    try {
        // Bu API endpointini server.js ga qo'shish kerak
        const response = await fetch(`https://husanuchun.onrender.com/api/videos/${currentVideoId}/comment/${commentId}/reply/${replyId}/like`, {
            method: 'POST'
        });
        
        if (response.ok) {
            const video = await response.json();
            renderComments(video.comments);
        }
    } catch (error) {
        console.error('Xatolik reply like qilishda:', error);
    }
}

// Contact formani yuborish
async function handleContactSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const message = document.getElementById('message').value;
    
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, message })
        });
        
        if (response.ok) {
            alert('Xabaringiz yuborildi!');
            document.getElementById('contact-form').reset();
        } else {
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    } catch (error) {
        console.error('Xatolik xabar yuborishda:', error);
        alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
    }
}

// Klaviaturada video navigatsiyasi
document.addEventListener('keydown', (e) => {
    const videoModal = document.getElementById('video-modal');
    if (videoModal.classList.contains('active')) {
        if (e.key === 'ArrowRight') {
            playNextVideo();
        } else if (e.key === 'ArrowLeft') {
            playPrevVideo();
        } else if (e.key === 'Escape') {
            videoModal.classList.remove('active');
            document.getElementById('modal-video').pause();
            document.body.style.overflow = 'auto';
        }
    }
});
