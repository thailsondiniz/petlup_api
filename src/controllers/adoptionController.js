const Pet = require("../models/pet");
const User = require("../models/user");
const AdoptionRequest = require("../models/adoptionRequest");

exports.requestContact = async (req, res) => {
  try {
    const { petId } = req.params;
    const { nome, whatsapp, mensagem } = req.body;

    if (!nome || nome.trim() === "") {
      return res.status(400).json({ message: "Nome é obrigatório" });
    }

    // Busca o pet
    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: "Pet não encontrado" });
    }

    if (pet.status === false) {
      return res.status(400).json({ message: "Este pet já foi adotado" });
    }

    // Busca o dono do pet
    const owner = await User.findById(pet.usuario);
    if (!owner) {
      return res.status(404).json({ message: "Protetor não encontrado" });
    }

    if (!owner.telefone) {
      return res
        .status(400)
        .json({ message: "Protetor não possui telefone cadastrado" });
    }

    // Registra o interesse sem expor dados do dono
    await AdoptionRequest.create({
      pet: pet._id,
      requesterNome: nome.trim(),
      requesterWhatsapp: whatsapp || "",
      mensagem: mensagem || "",
    });

    // Gera o link do WhatsApp no servidor com dados do pet, link com preview e foto
    const numero = owner.telefone.replace(/\D/g, "");
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const apiUrl = process.env.RENDER_EXTERNAL_URL || process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`;
    const shareUrl = `${apiUrl}/api/pets/${pet._id}/share`;

    let texto = `Olá! Me chamo *${nome}* e tenho interesse no pet *${pet.nome}* pelo Petlup 🐾\n\n`;

    if (mensagem && mensagem.trim()) {
      texto += `💬 *Minha mensagem:* "${mensagem.trim()}"\n\n`;
    }

    texto += `🐾 *Pet:* ${pet.nome} (${pet.especie || "Pet"} • ${pet.raca || "Sem raça definida"})\n`;
    if (pet.cidade && pet.estado) {
      texto += `📍 *Localização:* ${pet.cidade} - ${pet.estado}\n`;
    }
    texto += `🔗 *Ver anúncio:* ${shareUrl}\n`;

    const url = `https://wa.me/55${numero}?text=${encodeURIComponent(texto)}`;

    res.json({ url });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Erro ao processar solicitação: " + error.message });
  }
};
