const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/authAdmin');

const {getAllPosts, getPostById, createPost, updatePost, deletePostById} = require('../controllers/postController');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname); // pega .jpg, .png, etc.
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({ storage });

router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.post('/', protect, adminOnly, upload.array('image', 1), createPost);
router.put('/:id', protect, adminOnly, upload.array('image', 1), updatePost);
router.delete('/:id', protect, adminOnly, deletePostById)


module.exports = router;