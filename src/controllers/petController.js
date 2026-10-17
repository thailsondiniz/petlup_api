const petService = require("../services/petService");
const Pet = require("../models/pet");

exports.getAllPets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort || "recent";
    const status = req.query.status;
    const pets = await petService.getAllPets(page, limit, sort, status);
    res.status(200).json({
      message: "Pets encontrados com sucesso",
      data: pets,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os pets",
      error: error.message,
    });
  }
};

exports.getPetById = async (req, res) => {
  try {
    const pet = await petService.getPetById(req.params.id);
    if (pet) {
      res.json(pet);
    } else {
      res.status(404).send("Pet não encontrado");
    }
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar o pet",
      error: error.message,
    });
  }
};

// exports.getAvaiableOldPets = async (req, res) => {
//   try {
//     const limit = parseInt(req.query.limit) || 8;
//     const pets = await petService.getAvaiableOldPets(limit);
//     res.status(200).json({
//       message: "Pets disponíveis encontrados com sucesso",
//       data: pets,
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: "Erro ao buscar os pets disponíveis",
//       error: error.message,
//     });
//   }
// };
exports.getPetByUserId = async (req, res) => {
  try {
    const pets = await petService.getPetsByUserId(req.params.id);
    res.json(pets);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os pets do usuário",
      error: error.message,
    });
  }
};

exports.getMyPets = async (req, res) => {
  try {
    const pets = await petService.getMyPets(req.user._id);
    res.json(pets);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar os meus pets",
      error: error.message,
    });
  }
};
exports.getPetsByLocation = async (req, res) => {
  try {
    const { estado, cidade, page, limit } = req.body.body || req.body;
    const pageNum = parseInt(page || req.query.page) || 1;
    const limitNum = parseInt(limit || req.query.limit) || 10;
    
    const result = await petService.getPetsByLocation(
      estado,
      cidade,
      pageNum,
      limitNum
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar pets por localização",
      error: error.message
    })
  }
}
exports.createPet = async (req, res) => {
  try {
    const novoPet = await petService.createPet({
      body: req.body,
      files: req.files,
      userId: req.user._id,
    });
    res.status(201).json({
      message: "Pet cadastrado com sucesso",
      data: novoPet,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      message: error.message || "Erro ao cadastrar o pet",
      error: error.message,
    });
  }
};
exports.updatePet = async (req, res) => {
  try {
    const petAtualizado = await petService.updatePet(
      req.params.id,
      req.user._id,
      req.body,
      req.files,
    );
    res.json({
      message: "Pet atualizado com sucesso",
      data: petAtualizado,
    });
  } catch (error) {
    if (error.message === "NOT_FOUND") {
      return res.status(404).send("Pet não encontrado");
    }

    if (error.message === "FORBIDDEN") {
      return res
        .status(403)
        .send("Usuário não autorizado a atualizar este pet");
    }

    if (error.message === "IMAGENS_OBRIGATORIAS") {
      return res
        .status(400)
        .json({ message: "O pet precisa ter pelo menos uma foto." });
    }

    res.status(500).json({
      message: "Erro ao atualizar o pet",
      error: error.message,
    });
  }
};

exports.deletePetById = async (req, res) => {
  try {
    const pet = await petService.deletePetById(req.params.id);
    if (pet) {
      res.json({
        message: "Pet deletado com sucesso",
        data: pet,
      });
    } else {
      res.status(404).send("Pet não encontrado");
    }
  } catch (error) {
    res.status(500).json({
      message: "Erro ao deletar o pet",
      error: error.message,
    });
  }
};

exports.getPublicStats = async (req, res) => {
  try {
    const adoptedCount = await Pet.countDocuments({ status: false });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const adoptedTodayCount = await Pet.countDocuments({
      status: false,
      updatedAt: { $gte: startOfToday }
    });

    res.status(200).json({
      message: "Estatísticas obtidas com sucesso",
      adoptedCount,
      adoptedTodayCount
    });
  } catch (error) {
    res.status(500).json({
      message: "Erro ao buscar estatísticas",
      error: error.message
    });
  }
};

function formatOgImageUrl(image, apiUrl) {
  if (!image) return "";
  let fullUrl = image;
  if (!fullUrl.startsWith("http://") && !fullUrl.startsWith("https://")) {
    fullUrl = `${apiUrl.replace(/\/$/, "")}/${image.replace(/^\//, "")}`;
  }
  // Se for Cloudinary, otimiza para o rastreador do WhatsApp (JPG, 800x800)
  if (fullUrl.includes("res.cloudinary.com") && fullUrl.includes("/upload/")) {
    fullUrl = fullUrl.replace("/upload/", "/upload/w_800,h_800,c_fill,q_auto,f_jpg/");
  }
  return fullUrl;
}

exports.sharePetPreview = async (req, res) => {
  try {
    const pet = await petService.getPetById(req.params.id);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const apiUrl = process.env.RENDER_EXTERNAL_URL || process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;

    if (!pet) {
      return res.redirect(frontendUrl);
    }

    const targetUrl = `${frontendUrl}/pet/${pet._id}`;
    const rawImage = pet.imagens && pet.imagens.length > 0 ? pet.imagens[0] : "";
    const imageUrl = formatOgImageUrl(rawImage, apiUrl);

    const title = `Adote ${pet.nome || "um Pet"} no Petlup 🐾`;
    const especie = pet.especie || "Pet";
    const raca = pet.raca ? ` • ${pet.raca}` : "";
    const local = pet.cidade && pet.estado ? ` em ${pet.cidade} - ${pet.estado}` : "";
    const description = `Conheça ${pet.nome} (${especie}${raca})${local}. Disponível para adoção responsável no Petlup!`;

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <meta name="description" content="${description}">

  <!-- Open Graph / WhatsApp / Facebook / Telegram -->
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Petlup">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  ${imageUrl ? `<meta property="og:image" content="${imageUrl}">` : ""}
  ${imageUrl ? `<meta property="og:image:secure_url" content="${imageUrl}">` : ""}
  ${imageUrl ? `<meta property="og:image:type" content="image/jpeg">` : ""}
  ${imageUrl ? `<meta property="og:image:width" content="800">` : ""}
  ${imageUrl ? `<meta property="og:image:height" content="800">` : ""}
  <meta property="og:url" content="${targetUrl}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  ${imageUrl ? `<meta name="twitter:image" content="${imageUrl}">` : ""}

  <!-- Redirecionamento instantâneo para navegadores normais -->
  <meta http-equiv="refresh" content="0;url=${targetUrl}">
  <script>
    window.location.replace("${targetUrl}");
  </script>

  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f8fafc;
      color: #1e293b;
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .card {
      background: #ffffff;
      border-radius: 20px;
      padding: 24px;
      max-width: 420px;
      width: 100%;
      text-align: center;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
    }
    .pet-img {
      width: 100%;
      height: 260px;
      object-fit: cover;
      border-radius: 14px;
      margin-bottom: 16px;
    }
    h1 {
      font-size: 22px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 8px 0;
    }
    p {
      font-size: 14px;
      line-height: 1.5;
      color: #64748b;
      margin: 0 0 20px 0;
    }
    .btn {
      display: inline-block;
      width: 100%;
      background: #059669;
      color: #ffffff;
      padding: 14px 20px;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 600;
      font-size: 15px;
      transition: background 0.2s;
    }
    .btn:hover {
      background: #047857;
    }
  </style>
</head>
<body>
  <div class="card">
    ${imageUrl ? `<img class="pet-img" src="${imageUrl}" alt="${pet.nome}">` : ""}
    <h1>${title}</h1>
    <p>${description}</p>
    <a class="btn" href="${targetUrl}">Abrir anúncio no Petlup 🐾</a>
  </div>
</body>
</html>`;

    res.set("Content-Type", "text/html; charset=utf-8");
    res.send(html);
  } catch (error) {
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(frontendUrl);
  }
};

