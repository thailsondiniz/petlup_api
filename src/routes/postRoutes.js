const express = require('express');
const router = express.Router();
const path = require('path');
const multer = require('multer');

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
router.post('/', upload.array('image', 1), createPost);
router.put('/:id', updatePost);
router.delete('/:id', deletePostById)


module.exports = router;