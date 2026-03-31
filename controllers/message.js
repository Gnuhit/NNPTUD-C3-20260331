let messageModel = require("../schemas/message");

module.exports = {
    CreateMessage: async function (from, to, type, text) {
        let newItem = new messageModel({
            from: from,
            to: to,
            messageContent: {
                type: type,
                text: text
            }
        });
        await newItem.save();
        return newItem;
    },
    GetMessagesBetweenUsers: async function (user1, user2) {
        return await messageModel
            .find({
                $or: [
                    { from: user1, to: user2 },
                    { from: user2, to: user1 }
                ]
            })
            .populate('from', 'username fullName')
            .populate('to', 'username fullName')
            .sort({ createdAt: 1 });
    },
    GetLastMessagesForUser: async function (userId) {
        // Lấy danh sách user mà user hiện tại đã nhắn hoặc nhận tin
        let users = await messageModel.distinct('from', { to: userId });
        let users2 = await messageModel.distinct('to', { from: userId });
        let allUsers = [...new Set([...users, ...users2])];

        let lastMessages = [];
        for (let otherUser of allUsers) {
            if (otherUser.toString() !== userId.toString()) {
                let lastMsg = await messageModel
                    .findOne({
                        $or: [
                            { from: userId, to: otherUser },
                            { from: otherUser, to: userId }
                        ]
                    })
                    .populate('from', 'username fullName')
                    .populate('to', 'username fullName')
                    .sort({ createdAt: -1 })
                    .limit(1);
                if (lastMsg) {
                    lastMessages.push(lastMsg);
                }
            }
        }
        return lastMessages;
    }
};