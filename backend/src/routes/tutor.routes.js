const express = require("express");
const router = express.Router();

const tutorController = require("../controllers/tutor.controller");

router.post("/cadastrar", tutorController.cadastrar);

router.get("/listar", tutorController.listar);
router.get("/buscar/:id", tutorController.buscarPorId);

router.put("/atualizar/:id", tutorController.atualizar);
router.delete("/excluir/:id", tutorController.excluir);

module.exports = router;