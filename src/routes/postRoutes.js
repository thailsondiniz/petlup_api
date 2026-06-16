const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/authAdmin');
const upload = require('../middleware/upload');
const {getAllPosts, getPostById, createPost, updatePost, deletePostById} = require('../controllers/postController');

router.get('/', getAllPosts);
router.get('/:id', getPostById);
router.post('/', protect, adminOnly, upload.array('image', 1), createPost);
router.put('/:id', protect, adminOnly, upload.array('image', 1), updatePost);
router.delete('/:id', protect, adminOnly, deletePostById);

module.exports = router;