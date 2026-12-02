const express = require("express");
const router = express.Router();

const petController = require("../controllers/pet.controller");

router.post("/cadastrar", petController.cadastrar);
router.get("/listar", petController.listar);
router.get("/buscar/:id", petController.buscarPorId);
router.put("/atualizar/:id", petController.atualizar);
router.delete("/excluir/:id", petController.excluir);

module.exports = router;