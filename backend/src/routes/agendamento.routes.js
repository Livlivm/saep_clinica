
const express = require("express");
const router = express.Router();

const agendamentoController = require("../controllers/agendamento.controller");
router.post("/cadastrar", agendamentoController.cadastrar);
router.get("/listar", agendamentoController.listar);
router.get("/buscar/:id", agendamentoController.buscarPorId);
router.put("/atualizar/:id", agendamentoController.atualizar);
router.delete("/excluir/:id", agendamentoController.excluir);

module.exports = router;
