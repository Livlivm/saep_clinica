const prisma = require("../data/prisma");

const cadastrar = async (req, res) => {
    try {
        const {
            id_tutor,
            nome,
            especie,
            raca,
            sexo,
            data_nascimento,
            observacoes
        } = req.body;

        if (!id_tutor || !nome || !especie || !sexo) {
            return res.status(400).json({
                erro: "Tutor, nome, espécie e sexo são obrigatórios."
            });
        }

        const tutorId = Number(id_tutor);

        if (!Number.isInteger(tutorId) || tutorId <= 0) {
            return res.status(400).json({
                erro: "ID do tutor inválido."
            });
        }

        const tutor = await prisma.tutor.findUnique({
            where: {
                id_tutor: tutorId
            }
        });

        if (!tutor) {
            return res.status(404).json({
                erro: "Tutor não encontrado."
            });
        }

        let nascimento = null;

        if (data_nascimento) {
            nascimento = new Date(data_nascimento);

            if (isNaN(nascimento.getTime())) {
                return res.status(400).json({
                    erro: "Data de nascimento inválida."
                });
            }
        }

        const pet = await prisma.pet.create({
            data: {
                id_tutor: tutorId,
                nome,
                especie,
                raca: raca || null,
                sexo,
                data_nascimento: nascimento,
                observacoes: observacoes || null
            },
            include: {
                tutor: true
            }
        });

        return res.status(201).json({
            mensagem: "Pet cadastrado com sucesso!",
            pet
        });

    } catch (erro) {
        console.error("Erro ao cadastrar pet:", erro);

        return res.status(500).json({
            erro: "Erro interno ao cadastrar pet."
        });
    }
};

const listar = async (req, res) => {
    try {
        const pets = await prisma.pet.findMany({
            include: {
                tutor: true,
                _count: {
                    select: {
                        agendamentos: true
                    }
                }
            },
            orderBy: {
                id_pet: "desc"
            }
        });

        return res.status(200).json(pets);

    } catch (erro) {
        console.error("Erro ao listar pets:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar pets."
        });
    }
};

const buscarPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID do pet inválido."
            });
        }

        const pet = await prisma.pet.findUnique({
            where: {
                id_pet: id
            },
            include: {
                tutor: true,
                agendamentos: {
                    orderBy: {
                        data_hora: "desc"
                    }
                }
            }
        });

        if (!pet) {
            return res.status(404).json({
                erro: "Pet não encontrado."
            });
        }

        return res.status(200).json(pet);

    } catch (erro) {
        console.error("Erro ao buscar pet:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar pet."
        });
    }
};

const atualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID do pet inválido."
            });
        }

        const {
            id_tutor,
            nome,
            especie,
            raca,
            sexo,
            data_nascimento,
            observacoes
        } = req.body;

        const petExistente = await prisma.pet.findUnique({
            where: {
                id_pet: id
            }
        });

        if (!petExistente) {
            return res.status(404).json({
                erro: "Pet não encontrado."
            });
        }

        let tutorId;

        if (id_tutor !== undefined) {
            tutorId = Number(id_tutor);

            if (!Number.isInteger(tutorId) || tutorId <= 0) {
                return res.status(400).json({
                    erro: "ID do tutor inválido."
                });
            }

            const tutor = await prisma.tutor.findUnique({
                where: {
                    id_tutor: tutorId
                }
            });

            if (!tutor) {
                return res.status(404).json({
                    erro: "Tutor não encontrado."
                });
            }
        }

        let nascimento;

        if (data_nascimento !== undefined) {
            nascimento = data_nascimento
                ? new Date(data_nascimento)
                : null;

            if (nascimento && isNaN(nascimento.getTime())) {
                return res.status(400).json({
                    erro: "Data de nascimento inválida."
                });
            }
        }

        const pet = await prisma.pet.update({
            where: {
                id_pet: id
            },
            data: {
                ...(tutorId !== undefined && { id_tutor: tutorId }),
                ...(nome !== undefined && { nome }),
                ...(especie !== undefined && { especie }),
                ...(raca !== undefined && { raca }),
                ...(sexo !== undefined && { sexo }),
                ...(data_nascimento !== undefined && {
                    data_nascimento: nascimento
                }),
                ...(observacoes !== undefined && { observacoes })
            },
            include: {
                tutor: true
            }
        });

        return res.status(200).json({
            mensagem: "Pet atualizado com sucesso!",
            pet
        });

    } catch (erro) {
        console.error("Erro ao atualizar pet:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar pet."
        });
    }
};

const excluir = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID do pet inválido."
            });
        }

        const pet = await prisma.pet.findUnique({
            where: {
                id_pet: id
            },
            include: {
                agendamentos: true
            }
        });

        if (!pet) {
            return res.status(404).json({
                erro: "Pet não encontrado."
            });
        }

        if (pet.agendamentos.length > 0) {
            return res.status(409).json({
                erro: "Não é possível excluir um pet que possui agendamentos cadastrados."
            });
        }

        await prisma.pet.delete({
            where: {
                id_pet: id
            }
        });

        return res.status(200).json({
            mensagem: "Pet excluído com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir pet:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir pet."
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

