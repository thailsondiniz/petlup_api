const express = require('express');
const router = express.Router();
const { registerUser, loginUser } = require('../controllers/userController');
const {findUserById} = require('../controllers/userController');
const {protect} = require('../middleware/auth');
const {updateUser} = require('../controllers/userController');
const multer = require('multer');
const path = require('path');
const {updateUserPhoto} = require('../controllers/userController')


const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
        cb(null, filename);
    },
});


const upload = multer({ storage });
router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/:id', findUserById);
router.put('/:id', protect, updateUser);
router.put('/:id/foto', protect, upload.single("imagemPerfil"), updateUserPhoto);
module.exports = router;
