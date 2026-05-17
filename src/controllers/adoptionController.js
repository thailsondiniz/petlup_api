const Pet = require('../models/pet');
const User = require('../models/user');
const AdoptionRequest = require('../models/adoptionRequest');

exports.requestContact = async (req, res) => {
  try {
    const { petId } = req.params;
    const { nome, whatsapp, mensagem } = req.body;

    if (!nome || nome.trim() === '') {
      return res.status(400).json({ message: 'Nome é obrigatório' });
    }

    // Busca o pet
    const pet = await Pet.findById(petId);
    if (!pet) {
      return res.status(404).json({ message: 'Pet não encontrado' });
    }

    if (pet.status === false) {
      return res.status(400).json({ message: 'Este pet já foi adotado' });
    }

    // Busca o dono do pet
    const owner = await User.findById(pet.usuario);
    if (!owner) {
      return res.status(404).json({ message: 'Protetor não encontrado' });
    }

    if (!owner.telefone) {
      return res.status(400).json({ message: 'Protetor não possui telefone cadastrado' });
    }

    // Registra o interesse sem expor dados do dono
    await AdoptionRequest.create({
      pet: pet._id,
      requesterNome: nome.trim(),
      requesterWhatsapp: whatsapp || '',
      mensagem: mensagem || '',
    });

    // Gera o link do WhatsApp no servidor — o número nunca vai para o front-end
    const numero = owner.telefone.replace(/\D/g, '');
    const whatsappInfo = whatsapp ? ` (meu WhatsApp: ${whatsapp})` : '';
    const texto = mensagem
      ? `Olá! Me chamo ${nome}${whatsappInfo} e tenho interesse no pet *${pet.nome}*.\n\n${mensagem}`
      : `Olá! Me chamo ${nome}${whatsappInfo} e vi o pet *${pet.nome}* no Petlup. Poderia me dar mais informações?`;

    const url = `https://wa.me/55${numero}?text=${encodeURIComponent(texto)}`;

    res.json({ url });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao processar solicitação: ' + error.message });
  }
};
