const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
    {
        // idUser: {
        //     type: mongoose.Schema.Types.ObjectId,
        //     ref: 'user',
        //     required: true
        // },
        title: {type: String, required: true},
        content: {type: String, required: true},
        image: [{type: String, required: true}],
    },
    {
        collection: "postBlog",
        timestamps: true
    }
)

module.exports = mongoose.model('post', postSchema);