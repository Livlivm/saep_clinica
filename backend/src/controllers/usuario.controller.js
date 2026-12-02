
const prisma = require("../data/prisma");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// CADASTRAR USUÁRIO
const cadastrar = async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                erro: "Preencha todos os campos."
            });
        }

        if (senha.length < 6) {
            return res.status(400).json({
                erro: "A senha deve ter pelo menos 6 caracteres."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const usuarioExistente = await prisma.usuario.findUnique({
            where: { email: emailNormalizado }
        });

        if (usuarioExistente) {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        const senhaCriptografada = await bcrypt.hash(senha, 10);

        const usuario = await prisma.usuario.create({
            data: {
                nome: nome.trim(),
                email: emailNormalizado,
                senha: senhaCriptografada
            },
            select: {
                id_usuario: true,
                nome: true,
                email: true,
                data_cadastro: true
            }
        });

        return res.status(201).json({
            mensagem: "Usuário cadastrado com sucesso!",
            usuario
        });

    } catch (erro) {
        console.error("ERRO AO CADASTRAR:", erro);

        return res.status(500).json({
            erro: "Erro interno ao cadastrar usuário.",
            detalhe: erro.message
        });
    }
};

// LOGIN
const login = async (req, res) => {
    let etapa = "início do login";

    try {
        const { email, senha } = req.body;

        etapa = "validação dos campos";

        if (
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                erro: "Informe um e-mail e uma senha válidos."
            });
        }

        etapa = "busca do usuário no banco";

        const emailNormalizado = email.trim().toLowerCase();

        const usuario = await prisma.usuario.findUnique({
            where: {
                email: emailNormalizado
            }
        });

        if (!usuario) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        etapa = "verificação da senha";

        const senhaValida = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaValida) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        etapa = "verificação do JWT";

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET não está configurada no arquivo .env.");
        }

        etapa = "geração do token";

        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "8h"
            }
        );

        return res.status(200).json({
            mensagem: "Login realizado com sucesso!",
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {
        console.error("ERRO NO LOGIN");
        console.error("Etapa:", etapa);
        console.error("Mensagem:", erro.message);
        console.error("Código:", erro.code);
        console.error(erro.stack);

        return res.status(500).json({
            erro: "Erro interno ao realizar login.",
            etapa: etapa,
            detalhe: erro.message
        });
    }
};

// LISTAR USUÁRIOS
const listar = async (req, res) => {
    try {
        const usuarios = await prisma.usuario.findMany({
            select: {
                id_usuario: true,
                nome: true,
                email: true,
                data_cadastro: true
            },
            orderBy: {
                id_usuario: "desc"
            }
        });

        return res.status(200).json(usuarios);

    } catch (erro) {
        console.error("ERRO AO LISTAR:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar usuários.",
            detalhe: erro.message
        });
    }
};

// BUSCAR USUÁRIO POR ID
const buscarPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const usuario = await prisma.usuario.findUnique({
            where: { id_usuario: id },
            select: {
                id_usuario: true,
                nome: true,
                email: true,
                data_cadastro: true
            }
        });

        if (!usuario) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        return res.status(200).json(usuario);

    } catch (erro) {
        console.error("ERRO AO BUSCAR:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar usuário.",
            detalhe: erro.message
        });
    }
};

// ATUALIZAR USUÁRIO
const atualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { nome, email, senha } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const usuarioExistente = await prisma.usuario.findUnique({
            where: { id_usuario: id }
        });

        if (!usuarioExistente) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        const dados = {};

        if (email) {
            const emailNormalizado = email.trim().toLowerCase();

            const emailExistente = await prisma.usuario.findFirst({
                where: {
                    email: emailNormalizado,
                    NOT: { id_usuario: id }
                }
            });

            if (emailExistente) {
                return res.status(409).json({
                    erro: "Este e-mail já está cadastrado."
                });
            }

            dados.email = emailNormalizado;
        }

        if (nome) dados.nome = nome.trim();

        if (senha) {
            if (senha.length < 6) {
                return res.status(400).json({
                    erro: "A senha deve ter pelo menos 6 caracteres."
                });
            }

            dados.senha = await bcrypt.hash(senha, 10);
        }

        if (Object.keys(dados).length === 0) {
            return res.status(400).json({
                erro: "Informe pelo menos um campo para atualizar."
            });
        }

        const usuario = await prisma.usuario.update({
            where: { id_usuario: id },
            data: dados,
            select: {
                id_usuario: true,
                nome: true,
                email: true,
                data_cadastro: true
            }
        });

        return res.status(200).json({
            mensagem: "Usuário atualizado com sucesso!",
            usuario
        });

    } catch (erro) {
        console.error("ERRO AO ATUALIZAR:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar usuário.",
            detalhe: erro.message
        });
    }
};

// EXCLUIR USUÁRIO
const excluir = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const usuarioExistente = await prisma.usuario.findUnique({
            where: { id_usuario: id }
        });

        if (!usuarioExistente) {
            return res.status(404).json({
                erro: "Usuário não encontrado."
            });
        }

        await prisma.usuario.delete({
            where: { id_usuario: id }
        });

        return res.status(200).json({
            mensagem: "Usuário excluído com sucesso!"
        });

    } catch (erro) {
        console.error("ERRO AO EXCLUIR:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir usuário.",
            detalhe: erro.message
        });
    }
};

module.exports = {
    cadastrar,
    login,
    listar,
    buscarPorId,
    atualizar,
    excluir
};
