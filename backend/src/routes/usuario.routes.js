const express = require("express");
const router = express.Router();

const usuarioController = require("../controllers/usuario.controller");
router.post("/cadastrar", usuarioController.cadastrar);
router.post("/login", usuarioController.login);
router.get("/listar", usuarioController.listar);
router.get("/buscar/:id", usuarioController.buscarPorId);
router.put("/atualizar/:id", usuarioController.atualizar);
router.delete("/excluir/:id", usuarioController.excluir);

module.exports = router;
