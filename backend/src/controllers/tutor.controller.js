
const prisma = require("../data/prisma");
const crypto = require("crypto");

const CHAVE_CPF = "AprovMaisSistema2026ChaveSegura123456789";

// CRIPTOGRAFAR CPF
const criptografarCPF = (cpf) => {
    const chave = crypto
        .createHash("sha256")
        .update(CHAVE_CPF)
        .digest();

    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(
        "aes-256-cbc",
        chave,
        iv
    );

    let criptografado = cipher.update(cpf, "utf8", "hex");
    criptografado += cipher.final("hex");

    return iv.toString("hex") + ":" + criptografado;
};

// GERAR ÍNDICE DO CPF
const gerarIndiceCPF = (cpf) => {
    return crypto
        .createHmac("sha256", CHAVE_CPF)
        .update(cpf)
        .digest("hex");
};

// VALIDAR CPF
const validarCPF = (cpf) => {
    cpf = cpf.replace(/\D/g, "");

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(cpf[i]) * (10 - i);
    }

    let digito1 = (soma * 10) % 11;

    if (digito1 === 10) digito1 = 0;

    if (digito1 !== Number(cpf[9])) {
        return false;
    }

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(cpf[i]) * (11 - i);
    }

    let digito2 = (soma * 10) % 11;

    if (digito2 === 10) digito2 = 0;

    return digito2 === Number(cpf[10]);
};

// CADASTRAR TUTOR
const cadastrar = async (req, res) => {
    try {
        const {
            nome,
            cpf,
            email,
            telefone,
            endereco
        } = req.body;

        if (!nome || !cpf || !telefone) {
            return res.status(400).json({
                erro: "Nome, CPF e telefone são obrigatórios."
            });
        }

        const cpfLimpo = cpf.replace(/\D/g, "");

        if (!validarCPF(cpfLimpo)) {
            return res.status(400).json({
                erro: "CPF inválido."
            });
        }

        const cpfIndice = gerarIndiceCPF(cpfLimpo);

        const tutorExistente = await prisma.tutor.findUnique({
            where: {
                cpf_indice: cpfIndice
            }
        });

        if (tutorExistente) {
            return res.status(409).json({
                erro: "Este CPF já está cadastrado."
            });
        }

        const tutor = await prisma.tutor.create({
            data: {
                nome,
                cpf_criptografado: criptografarCPF(cpfLimpo),
                cpf_indice: cpfIndice,
                email: email || null,
                telefone,
                endereco: endereco || null
            },
            select: {
                id_tutor: true,
                nome: true,
                email: true,
                telefone: true,
                endereco: true,
                data_cadastro: true
            }
        });

        return res.status(201).json({
            mensagem: "Tutor cadastrado com sucesso!",
            tutor
        });

    } catch (erro) {
        console.error("Erro ao cadastrar tutor:", erro);

        return res.status(500).json({
            erro: "Erro interno ao cadastrar tutor."
        });
    }
};

// LISTAR TUTORES
const listar = async (req, res) => {
    try {
        const tutores = await prisma.tutor.findMany({
            select: {
                id_tutor: true,
                nome: true,
                email: true,
                telefone: true,
                endereco: true,
                data_cadastro: true,
                _count: {
                    select: {
                        pets: true
                    }
                }
            },
            orderBy: {
                id_tutor: "desc"
            }
        });

        return res.status(200).json(tutores);

    } catch (erro) {
        console.error("Erro ao listar tutores:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar tutores."
        });
    }
};

// BUSCAR TUTOR POR ID
const buscarPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const tutor = await prisma.tutor.findUnique({
            where: {
                id_tutor: id
            },
            select: {
                id_tutor: true,
                nome: true,
                email: true,
                telefone: true,
                endereco: true,
                data_cadastro: true,
                pets: true
            }
        });

        if (!tutor) {
            return res.status(404).json({
                erro: "Tutor não encontrado."
            });
        }

        return res.status(200).json(tutor);

    } catch (erro) {
        console.error("Erro ao buscar tutor:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar tutor."
        });
    }
};

// ATUALIZAR TUTOR
const atualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const {
            nome,
            email,
            telefone,
            endereco
        } = req.body;

        const tutorExistente = await prisma.tutor.findUnique({
            where: {
                id_tutor: id
            }
        });

        if (!tutorExistente) {
            return res.status(404).json({
                erro: "Tutor não encontrado."
            });
        }

        const tutor = await prisma.tutor.update({
            where: {
                id_tutor: id
            },
            data: {
                ...(nome !== undefined && { nome }),
                ...(email !== undefined && { email }),
                ...(telefone !== undefined && { telefone }),
                ...(endereco !== undefined && { endereco })
            },
            select: {
                id_tutor: true,
                nome: true,
                email: true,
                telefone: true,
                endereco: true,
                data_cadastro: true
            }
        });

        return res.status(200).json({
            mensagem: "Tutor atualizado com sucesso!",
            tutor
        });

    } catch (erro) {
        console.error("Erro ao atualizar tutor:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar tutor."
        });
    }
};

// EXCLUIR TUTOR
const excluir = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const tutor = await prisma.tutor.findUnique({
            where: {
                id_tutor: id
            },
            include: {
                pets: true
            }
        });

        if (!tutor) {
            return res.status(404).json({
                erro: "Tutor não encontrado."
            });
        }

        if (tutor.pets.length > 0) {
            return res.status(409).json({
                erro: "Não é possível excluir um tutor que possui pets cadastrados."
            });
        }

        await prisma.tutor.delete({
            where: {
                id_tutor: id
            }
        });

        return res.status(200).json({
            mensagem: "Tutor excluído com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir tutor:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir tutor."
        });
    }
};

module.exports = {
    cadastrar,
    listar,
    buscarPorId,
    atualizar,
    excluir
};
