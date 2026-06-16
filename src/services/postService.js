const Post = require('../models/postBlog');
const { uploadToCloudinary, deleteFromCloudinary, extractPublicIdFromUrl } = require("./cloudinaryService");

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

            if(!title || !content || !files || files.length === 0){
                throw new Error(
                    "Campos obrigatórios ausentes: título, conteúdo e pelo menos uma imagem são necessários."
                );
            }

            // Faz upload das imagens para o Cloudinary
            const uploadPromises = files.map((file) => uploadToCloudinary(file.buffer, "petlup/blog"));
            const uploadResults = await Promise.all(uploadPromises);
            const image = uploadResults.map((result) => result.secure_url);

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
        // Deleta as imagens antigas do Cloudinary
        if (post.image && post.image.length > 0) {
          for (const imgUrl of post.image) {
            const publicId = extractPublicIdFromUrl(imgUrl);
            if (publicId) {
              await deleteFromCloudinary(publicId);
            }
          }
        }

        // Faz upload das novas imagens
        const uploadPromises = files.map((file) => uploadToCloudinary(file.buffer, "petlup/blog"));
        const uploadResults = await Promise.all(uploadPromises);
        updateData.image = uploadResults.map((result) => result.secure_url);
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
            const post = await Post.findById(id);
            if (!post) {
              return null;
            }

            // Deleta as imagens antigas do Cloudinary
            if (post.image && post.image.length > 0) {
              for (const imgUrl of post.image) {
                const publicId = extractPublicIdFromUrl(imgUrl);
                if (publicId) {
                  await deleteFromCloudinary(publicId);
                }
              }
            }

            const postDeletado = await Post.findByIdAndDelete(id);
            return postDeletado;
        } catch (error) {
            throw new Error("Erro ao deletar o post: " + error.message);
        }
    }
}

module.exports = new PostService();