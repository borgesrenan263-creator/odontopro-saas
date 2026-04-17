function getPlan(req, res) {
  return res.json({
    plano: "free",
    limite: 10,
    mensagem: "Upgrade para Premium via PIX"
  });
}

function gerarPix(req, res) {
  return res.json({
    pix: "00020126580014BR.GOV.BCB.PIX",
    valor: 29.90,
    plano: "premium",
    status: "pendente"
  });
}

module.exports = { getPlan, gerarPix };
