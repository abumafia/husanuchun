// server.js
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB ulanish
mongoose.connect('mongodb+srv://apl:apl00@gamepaymentbot.ffcsj5v.mongodb.net/husan?retryWrites=true&w=majority', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Modellar
const PostSchema = new mongoose.Schema({
  title: String,
  content: String,
  mediaType: String, // 'image' or 'video'
  mediaUrl: String,
  createdAt: { type: Date, default: Date.now }
});

const GallerySchema = new mongoose.Schema({
  title: String,
  imageUrl: String,
  createdAt: { type: Date, default: Date.now }
});

const VideoSchema = new mongoose.Schema({
  title: String,
  videoUrl: String,
  thumbnail: String,
  likes: { type: Number, default: 0 },
  comments: [{
    username: String,
    text: String,
    likes: Number,
    replies: [{
      username: String,
      text: String,
      likes: Number
    }],
    createdAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

const MessageSchema = new mongoose.Schema({
  name: String,
  email: String,
  message: String,
  createdAt: { type: Date, default: Date.now }
});

const Post = mongoose.model('Post', PostSchema);
const Gallery = mongoose.model('Gallery', GallerySchema);
const Video = mongoose.model('Video', VideoSchema);
const Message = mongoose.model('Message', MessageSchema);

// Middleware
app.use(express.json());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Rasm va video yuklash uchun konfiguratsiya
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let dir = '';
    if (file.fieldname === 'postImage' || file.fieldname === 'galleryImage') {
      dir = 'public/uploads/images/';
    } else if (file.fieldname === 'postVideo' || file.fieldname === 'galleryVideo') {
      dir = 'public/uploads/videos/';
    } else if (file.fieldname === 'videoThumbnail') {
      dir = 'public/uploads/thumbnails/';
    }
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// API Routelari

// Postlar uchun
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts', upload.fields([
  { name: 'postImage', maxCount: 1 },
  { name: 'postVideo', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, content, mediaType } = req.body;
    let mediaUrl = '';

    if (mediaType === 'image' && req.files.postImage) {
      mediaUrl = '/uploads/images/' + req.files.postImage[0].filename;
    } else if (mediaType === 'video' && req.files.postVideo) {
      mediaUrl = '/uploads/videos/' + req.files.postVideo[0].filename;
    }

    const newPost = new Post({ title, content, mediaType, mediaUrl });
    await newPost.save();
    res.json(newPost);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Galereya uchun
app.get('/api/gallery', async (req, res) => {
  try {
    const gallery = await Gallery.find().sort({ createdAt: -1 });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/gallery', upload.single('galleryImage'), async (req, res) => {
  try {
    const { title } = req.body;
    const imageUrl = '/uploads/images/' + req.file.filename;

    const newGalleryItem = new Gallery({ title, imageUrl });
    await newGalleryItem.save();
    res.json(newGalleryItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Videolar uchun
app.get('/api/videos', async (req, res) => {
  try {
    const videos = await Video.find().sort({ createdAt: -1 });
    res.json(videos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/videos', upload.fields([
  { name: 'galleryVideo', maxCount: 1 },
  { name: 'videoThumbnail', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title } = req.body;
    const videoUrl = '/uploads/videos/' + req.files.galleryVideo[0].filename;
    const thumbnail = '/uploads/thumbnails/' + req.files.videoThumbnail[0].filename;

    const newVideo = new Video({ title, videoUrl, thumbnail });
    await newVideo.save();
    res.json(newVideo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Like qo'shish
app.post('/api/videos/:id/like', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    video.likes += 1;
    await video.save();
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Comment qo'shish
app.post('/api/videos/:id/comment', async (req, res) => {
  try {
    const { username, text } = req.body;
    const video = await Video.findById(req.params.id);
    video.comments.push({ username, text, likes: 0, replies: [] });
    await video.save();
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Comment like
app.post('/api/videos/:videoId/comment/:commentId/like', async (req, res) => {
  try {
    const video = await Video.findById(req.params.videoId);
    const comment = video.comments.id(req.params.commentId);
    comment.likes += 1;
    await video.save();
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reply qo'shish
app.post('/api/videos/:videoId/comment/:commentId/reply', async (req, res) => {
  try {
    const { username, text } = req.body;
    const video = await Video.findById(req.params.videoId);
    const comment = video.comments.id(req.params.commentId);
    comment.replies.push({ username, text, likes: 0 });
    await video.save();
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Xabarlar uchun
app.post('/api/messages', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const newMessage = new Message({ name, email, message });
    await newMessage.save();
    res.json(newMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/messages', async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reply like uchun endpoint
app.post('/api/videos/:videoId/comment/:commentId/reply/:replyId/like', async (req, res) => {
  try {
    const video = await Video.findById(req.params.videoId);
    const comment = video.comments.id(req.params.commentId);
    const reply = comment.replies.id(req.params.replyId);
    reply.likes += 1;
    await video.save();
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Post, gallery va videolarni o'chirish uchun endpointlar
app.delete('/api/posts/:id', async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/gallery/:id', async (req, res) => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ message: 'Gallery item deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/videos/:id', async (req, res) => {
  try {
    await Video.findByIdAndDelete(req.params.id);
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Video ma'lumotlarini olish
app.get('/api/videos/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ error: 'Video topilmadi' });
    }
    res.json(video);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/messages/:id', async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serverni ishga tushirish
app.listen(PORT, () => {
  console.log(`Server ${PORT}-portda ishga tushdi`);
});