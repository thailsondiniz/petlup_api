const Post = require('../models/postBlog')

class PostService{
    async getAllPosts(limit){
        try {
            const posts = await Post.find().limit(limit);
            return posts;
        } catch (error) {
            throw new Error('Erro ao buscar os posts: ' + error.message);
        }
    }

    async getPostById(id){
        try {
            const post = await Post.findById(id);
            return post;
        } catch (error) {
            throw new Error('Erro ao buscar o post: ' + error.message);
        }
    }

    async createPost({body, files}){
        try {
            const {title, content} = body;
            const image = files?.map((file) => file.filename) || [];

            if(!title || !content || image.length === 0){
                throw new Error(
                    "Campos obrigatórios ausentes: título, conteúdo e pelo menos uma imagem são necessários."
                );
            }

            const newPost = new Post({
                title,
                content,
                image
            });
            await newPost.save();
            return newPost;
        } catch (error) {
            throw new Error("Erro ao criar o post: " + error.message);
        }
    }

    async updatePost(id, { body, files }) {
    try {
      const post = await Post.findById(id);
      if (!post) {
        throw new Error('NOT_FOUND');
      }
      const { title, content } = body;
      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      
      if (files && files.length > 0) {
        updateData.image = files.map((file) => file.filename);
      }

      const postUpdate = await Post.findByIdAndUpdate(id, updateData, {
        new: true,
      });
      return postUpdate;
    } catch (error) {
      throw error;
    }
  } 

    async deletePostById(id){
        try {
            const post = await Post.findByIdAndDelete(id);
            return post;
        } catch (error) {
            throw new Error("Erro ao deletar o post: " + error.message);
        }
    }
}

module.exports = new PostService();