// Raças de cachorro
const racasCachorro = [
  "Shih Tzu", "Poodle", "Lhasa Apso", "Yorkshire Terrier", "Pug",
  "Dachshund", "Maltês", "Buldogue Francês", "Buldogue Inglês",
  "Spitz Alemão", "Golden Retriever", "Labrador Retriever",
  "Pastor Alemão", "Rottweiler", "Beagle", "Border Collie",
  "Schnauzer", "Cocker Spaniel", "Husky Siberiano", "Akita Inu",
  "Vira-lata"
];

// Raças de gato
const racasGato = [
  "Siamês", "Persa", "Maine Coon", "Angorá Turco", "British Shorthair",
  "American Shorthair", "Ragdoll", "Sphynx", "Bengal",
  "Scottish Fold", "Norueguês da Floresta", "Abissínio",
  "Oriental Shorthair", "Burmês", "Chartreux",
  "Vira-lata"
];

const todasRacas = [...racasCachorro, ...racasGato];

const categoriaReport = {
  type: String,
  enum: [
    "conteudo_inadequado",
    "spam",
    "informacao_falsa",
    "maus_tratos"
  ]
}

module.exports = {
  racasCachorro,
  racasGato,
  todasRacas,
  categoriaReport
};