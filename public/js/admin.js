// public/js/admin.js
document.addEventListener('DOMContentLoaded', function() {
    // Tab navigatsiyasi
    const navItems = document.querySelectorAll('.admin-nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            
            // Faol tabni o'zgartirish
            navItems.forEach(navItem => navItem.classList.remove('active'));
            tabContents.forEach(tab => tab.classList.remove('active'));
            
            item.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Ma'lumotlarni yuklash
            if (tabId === 'posts') {
                loadPosts();
            } else if (tabId === 'gallery') {
                loadGallery();
            } else if (tabId === 'videos') {
                loadVideos();
            } else if (tabId === 'messages') {
                loadMessages();
            }
        });
    });
    
    // Post media turini o'zgartirish
    const postMediaType = document.getElementById('post-media-type');
    const postImageField = document.getElementById('post-image-field');
    const postVideoField = document.getElementById('post-video-field');
    
    postMediaType.addEventListener('change', () => {
        if (postMediaType.value === 'image') {
            postImageField.classList.remove('hidden');
            postVideoField.classList.add('hidden');
        } else {
            postImageField.classList.add('hidden');
            postVideoField.classList.remove('hidden');
        }
    });
    
    // Formalar
    const postForm = document.getElementById('post-form');
    const galleryForm = document.getElementById('gallery-form');
    const videoForm = document.getElementById('video-form');
    
    postForm.addEventListener('submit', handlePostSubmit);
    galleryForm.addEventListener('submit', handleGallerySubmit);
    videoForm.addEventListener('submit', handleVideoSubmit);
    
    // Dastlabki ma'lumotlarni yuklash
    loadPosts();
});

// Post qo'shish
async function handlePostSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('post-title').value;
    const content = document.getElementById('post-content').value;
    const mediaType = document.getElementById('post-media-type').value;
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('mediaType', mediaType);
    
    if (mediaType === 'image') {
        const imageFile = document.getElementById('post-image').files[0];
        if (imageFile) {
            formData.append('postImage', imageFile);
        }
    } else {
        const videoFile = document.getElementById('post-video').files[0];
        if (videoFile) {
            formData.append('postVideo', videoFile);
        }
    }
    
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/posts', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            alert('Post muvaffaqiyatli qo\'shildi!');
            postForm.reset();
            loadPosts();
        } else {
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    } catch (error) {
        console.error('Xatolik post qo\'shishda:', error);
        alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
    }
}

// Galereyaga rasm qo'shish
async function handleGallerySubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('gallery-title').value;
    const imageFile = document.getElementById('gallery-image').files[0];
    
    if (!imageFile) {
        alert('Iltimos, rasm tanlang!');
        return;
    }
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('galleryImage', imageFile);
    
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/gallery', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            alert('Rasm muvaffaqiyatli qo\'shildi!');
            galleryForm.reset();
            loadGallery();
        } else {
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    } catch (error) {
        console.error('Xatolik rasm qo\'shishda:', error);
        alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
    }
}

// Video qo'shish
async function handleVideoSubmit(event) {
    event.preventDefault();
    
    const title = document.getElementById('video-title').value;
    const videoFile = document.getElementById('gallery-video').files[0];
    const thumbnailFile = document.getElementById('video-thumbnail').files[0];
    
    if (!videoFile || !thumbnailFile) {
        alert('Iltimos, video va thumbnail rasmini tanlang!');
        return;
    }
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('galleryVideo', videoFile);
    formData.append('videoThumbnail', thumbnailFile);
    
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/videos', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            alert('Video muvaffaqiyatli qo\'shildi!');
            videoForm.reset();
            loadVideos();
        } else {
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    } catch (error) {
        console.error('Xatolik video qo\'shishda:', error);
        alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
    }
}

// Postlarni yuklash
async function loadPosts() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/posts');
        const posts = await response.json();
        
        const postsList = document.getElementById('posts-list');
        postsList.innerHTML = '';
        
        posts.forEach(post => {
            const postElement = document.createElement('div');
            postElement.classList.add('quantum-card', 'p-4');
            
            postElement.innerHTML = `
                <h3 class="text-xl font-bold quantum-text">${post.title}</h3>
                <p class="my-2">${post.content}</p>
                ${post.mediaUrl ? `
                    ${post.mediaType === 'image' ? 
                        `<img src="${post.mediaUrl}" alt="${post.title}" class="w-full h-48 object-cover rounded-lg my-2">` : 
                        `<video src="${post.mediaUrl}" class="w-full h-48 object-cover rounded-lg my-2" controls></video>`
                    }
                ` : ''}
                <div class="text-sm text-gray-400">${new Date(post.createdAt).toLocaleDateString()}</div>
                <button onclick="deletePost('${post._id}')" class="mt-2 px-4 py-2 bg-red-500 rounded-lg">O'chirish</button>
            `;
            
            postsList.appendChild(postElement);
        });
    } catch (error) {
        console.error('Xatolik postlarni yuklashda:', error);
    }
}

// Galereyani yuklash
async function loadGallery() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/gallery');
        const gallery = await response.json();
        
        const galleryList = document.getElementById('gallery-list');
        galleryList.innerHTML = '';
        
        gallery.forEach(item => {
            const galleryItem = document.createElement('div');
            galleryItem.classList.add('quantum-card', 'p-4');
            
            galleryItem.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.title}" class="w-full h-48 object-cover rounded-lg mb-2">
                <h3 class="text-lg font-bold quantum-text">${item.title}</h3>
                <div class="text-sm text-gray-400 mb-2">${new Date(item.createdAt).toLocaleDateString()}</div>
                <button onclick="deleteGalleryItem('${item._id}')" class="px-4 py-2 bg-red-500 rounded-lg">O'chirish</button>
            `;
            
            galleryList.appendChild(galleryItem);
        });
    } catch (error) {
        console.error('Xatolik galereyani yuklashda:', error);
    }
}

// Videolarni yuklash
async function loadVideos() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/videos');
        const videos = await response.json();
        
        const videosList = document.getElementById('videos-list');
        videosList.innerHTML = '';
        
        videos.forEach(video => {
            const videoElement = document.createElement('div');
            videoElement.classList.add('quantum-card', 'p-4');
            
            videoElement.innerHTML = `
                <div class="flex">
                    <div class="w-1/3">
                        <img src="${video.thumbnail}" alt="${video.title}" class="w-full h-32 object-cover rounded-lg">
                    </div>
                    <div class="w-2/3 pl-4">
                        <h3 class="text-xl font-bold quantum-text">${video.title}</h3>
                        <div class="flex items-center mt-2">
                            <i class="fas fa-heart mr-1"></i>
                            <span class="mr-4">${video.likes}</span>
                            <i class="fas fa-comment mr-1"></i>
                            <span>${video.comments.length}</span>
                        </div>
                        <div class="text-sm text-gray-400 mt-2">${new Date(video.createdAt).toLocaleDateString()}</div>
                        <button onclick="deleteVideo('${video._id}')" class="mt-2 px-4 py-2 bg-red-500 rounded-lg">O'chirish</button>
                    </div>
                </div>
            `;
            
            videosList.appendChild(videoElement);
        });
    } catch (error) {
        console.error('Xatolik videolarni yuklashda:', error);
    }
}

// Xabarlarni yuklash
async function loadMessages() {
    try {
        const response = await fetch('https://husanuchun.onrender.com/api/messages');
        const messages = await response.json();
        
        const messagesList = document.getElementById('messages-list');
        messagesList.innerHTML = '';
        
        messages.forEach(message => {
            const messageElement = document.createElement('div');
            messageElement.classList.add('quantum-card', 'p-4');
            
            messageElement.innerHTML = `
                <h3 class="text-xl font-bold quantum-text">${message.name}</h3>
                <div class="text-blue-400 mb-2">${message.email}</div>
                <p class="my-2">${message.message}</p>
                <div class="text-sm text-gray-400">${new Date(message.createdAt).toLocaleDateString()}</div>
                <button onclick="deleteMessage('${message._id}')" class="mt-2 px-4 py-2 bg-red-500 rounded-lg">O'chirish</button>
            `;
            
            messagesList.appendChild(messageElement);
        });
    } catch (error) {
        console.error('Xatolik xabarlarni yuklashda:', error);
    }
}

// Postni o'chirish
async function deletePost(postId) {
    if (confirm('Postni o\'chirishni istaysizmi?')) {
        try {
            const response = await fetch(`https://husanuchun.onrender.com/api/posts/${postId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('Post muvaffaqiyatli o\'chirildi!');
                loadPosts();
            } else {
                alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
            }
        } catch (error) {
            console.error('Xatolik postni o\'chirishda:', error);
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    }
}

// Galereya elementini o'chirish
async function deleteGalleryItem(itemId) {
    if (confirm('Rasmni o\'chirishni istaysizmi?')) {
        try {
            const response = await fetch(`https://husanuchun.onrender.com/api/gallery/${itemId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('Rasm muvaffaqiyatli o\'chirildi!');
                loadGallery();
            } else {
                alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
            }
        } catch (error) {
            console.error('Xatolik rasmini o\'chirishda:', error);
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    }
}

// Videoni o'chirish
async function deleteVideo(videoId) {
    if (confirm('Videoni o\'chirishni istaysizmi?')) {
        try {
            const response = await fetch(`https://husanuchun.onrender.com/api/videos/${videoId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('Video muvaffaqiyatli o\'chirildi!');
                loadVideos();
            } else {
                alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
            }
        } catch (error) {
            console.error('Xatolik videoni o\'chirishda:', error);
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    }
}

// Xabarni o'chirish
async function deleteMessage(messageId) {
    if (confirm('Xabarni o\'chirishni istaysizmi?')) {
        try {
            const response = await fetch(`https://husanuchun.onrender.com/api/messages/${messageId}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('Xabar muvaffaqiyatli o\'chirildi!');
                loadMessages();
            } else {
                alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
            }
        } catch (error) {
            console.error('Xatolik xabarni o\'chirishda:', error);
            alert('Xatolik yuz berdi, qayta urunib ko\'ring.');
        }
    }
}
