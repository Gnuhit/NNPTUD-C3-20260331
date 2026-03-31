var express = require("express");
var router = express.Router();
let messageModel = require("../schemas/message");
let messageController = require('../controllers/message');
let { CheckLogin } = require('../utils/authHandler');
let uploadHandler = require('../utils/uploadHandler');

// GET /messages/:userID - Lấy toàn bộ messages giữa user hiện tại và userID
router.get("/:userID", CheckLogin, async function (req, res, next) {
  try {
    let currentUser = req.user._id;
    let targetUser = req.params.userID;
    let messages = await messageController.GetMessagesBetweenUsers(currentUser, targetUser);
    res.send(messages);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

// POST /messages - Tạo message mới
router.post("/", CheckLogin, uploadHandler.uploadImage.single('file'), async function (req, res, next) {
  try {
    let from = req.user._id;
    let { to, type, text } = req.body;

    if (req.file) {
      // Nếu có file upload, type = 'file', text = path
      type = 'file';
      text = req.file.path;
    } else {
      // Nếu không có file, type = 'text', text từ body
      type = 'text';
    }

    let message = await messageController.CreateMessage(from, to, type, text);
    res.send(message);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// GET /messages - Lấy message cuối cùng với mỗi user
router.get("/", CheckLogin, async function (req, res, next) {
  try {
    let currentUser = req.user._id;
    let lastMessages = await messageController.GetLastMessagesForUser(currentUser);
    res.send(lastMessages);
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
});

module.exports = router;