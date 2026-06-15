const PostService = require("../services/postService");

exports.getAllPosts = async (req, res) => {
  try {
    const posts = await PostService.getAllPosts(10);
    res.status(200).json({
      message: "Posts encontrados com sucesso",
      dataPosts: posts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os posts",
      error: error.message,
    });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const post = await PostService.getPostById(req.params.id);
    if (post) {
      res.json(post);
    } else {
      res.status(404).send("Post não encontrado");
    }
  } catch (error) {
    res.status(500).json({
      message: `Erro ao buscar o post`,
    });
  }
};

exports.createPost = async (req, res) => {
  try {
    const newPost = await PostService.createPost({
      body: req.body,
      files: req.files,
    });
    res.status(201).json({
      message: "Post cadastrado com sucesso",
      data: newPost,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao cadastrar o Post",
      error: error.message,
    });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const postUpdate = await PostService.updatePost(req.params.id, {
      body: req.body,
      files: req.files,
    });
    res.json({
      message: "Post atualizado com sucesso",
      data: postUpdate,
    });
  } catch (error) {
    if (error.message === "NOT_FOUND") {
      return res.status(404).send("Pet não encontrado");
    }

    res.status(500).json({
      message: "Erro ao atualizar o post",
      error: error.message,
    });
  }
};

exports.deletePostById = async (req, res) => {
  try {
    const post = await PostService.deletePostById(req.params.id);
    if (post) {
      res.json({
        message: "Post deletado com sucesso",
        data: post,
      });
    } else {
      res.status(404).send("Post não encontrado");
    }
  } catch (error) {
    res.status(500).json({
      message: "Erro ao deletar o post",
      error: error.message,
    });
  }
};
