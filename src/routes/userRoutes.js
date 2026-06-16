const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');
const {findUserById} = require('../controllers/userController');
const {protect} = require('../middleware/auth');
const {updateUser} = require('../controllers/userController');
const upload = require('../middleware/upload');
const {updateUserPhoto} = require('../controllers/userController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/:id', findUserById);
router.put('/:id', protect, updateUser);
router.put('/:id/foto', protect, upload.single("imagemPerfil"), updateUserPhoto);

module.exports = router;

