const prisma = require("../data/prisma");

const cadastrar = async (req, res) => {
    try {
        const {
            id_pet,
            data_hora,
            motivo,
            status,
            observacoes
        } = req.body;

        if (!id_pet || !data_hora || !motivo) {
            return res.status(400).json({
                erro: "Pet, data e horário e motivo são obrigatórios."
            });
        }

        const petId = Number(id_pet);

        if (!Number.isInteger(petId) || petId <= 0) {
            return res.status(400).json({
                erro: "ID do pet inválido."
            });
        }

        const dataAgendamento = new Date(data_hora);

        if (isNaN(dataAgendamento.getTime())) {
            return res.status(400).json({
                erro: "Data e horário inválidos."
            });
        }

        const pet = await prisma.pet.findUnique({
            where: {
                id_pet: petId
            }
        });

        if (!pet) {
            return res.status(404).json({
                erro: "Pet não encontrado."
            });
        }

        const agendamento = await prisma.agendamento.create({
            data: {
                id_pet: petId,
                data_hora: dataAgendamento,
                motivo,
                status: status || "Agendado",
                observacoes: observacoes || null
            },
            include: {
                pet: {
                    include: {
                        tutor: true
                    }
                }
            }
        });

        return res.status(201).json({
            mensagem: "Agendamento cadastrado com sucesso!",
            agendamento
        });

    } catch (erro) {
        console.error("Erro ao cadastrar agendamento:", erro);

        return res.status(500).json({
            erro: "Erro interno ao cadastrar agendamento."
        });
    }
};

const listar = async (req, res) => {
    try {
        const agendamentos = await prisma.agendamento.findMany({
            include: {
                pet: {
                    include: {
                        tutor: true
                    }
                }
            },
            orderBy: {
                data_hora: "asc"
            }
        });

        return res.status(200).json(agendamentos);

    } catch (erro) {
        console.error("Erro ao listar agendamentos:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar agendamentos."
        });
    }
};

const buscarPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID do agendamento inválido."
            });
        }

        const agendamento = await prisma.agendamento.findUnique({
            where: {
                id_agendamento: id
            },
            include: {
                pet: {
                    include: {
                        tutor: true
                    }
                }
            }
        });

        if (!agendamento) {
            return res.status(404).json({
                erro: "Agendamento não encontrado."
            });
        }

        return res.status(200).json(agendamento);

    } catch (erro) {
        console.error("Erro ao buscar agendamento:", erro);

        return res.status(500).json({
            erro: "Erro ao buscar agendamento."
        });
    }
};

const atualizar = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID do agendamento inválido."
            });
        }

        const {
            id_pet,
            data_hora,
            motivo,
            status,
            observacoes
        } = req.body;

        const agendamentoExistente = await prisma.agendamento.findUnique({
            where: {
                id_agendamento: id
            }
        });

        if (!agendamentoExistente) {
            return res.status(404).json({
                erro: "Agendamento não encontrado."
            });
        }

        let petId;

        if (id_pet !== undefined) {
            petId = Number(id_pet);

            if (!Number.isInteger(petId) || petId <= 0) {
                return res.status(400).json({
                    erro: "ID do pet inválido."
                });
            }

            const pet = await prisma.pet.findUnique({
                where: {
                    id_pet: petId
                }
            });

            if (!pet) {
                return res.status(404).json({
                    erro: "Pet não encontrado."
                });
            }
        }

        let dataAgendamento;

        if (data_hora !== undefined) {
            dataAgendamento = new Date(data_hora);

            if (isNaN(dataAgendamento.getTime())) {
                return res.status(400).json({
                    erro: "Data e horário inválidos."
                });
            }
        }

        const agendamento = await prisma.agendamento.update({
            where: {
                id_agendamento: id
            },
            data: {
                ...(petId !== undefined && { id_pet: petId }),
                ...(dataAgendamento !== undefined && {
                    data_hora: dataAgendamento
                }),
                ...(motivo !== undefined && { motivo }),
                ...(status !== undefined && { status }),
                ...(observacoes !== undefined && { observacoes })
            },
            include: {
                pet: {
                    include: {
                        tutor: true
                    }
                }
            }
        });

        return res.status(200).json({
            mensagem: "Agendamento atualizado com sucesso!",
            agendamento
        });

    } catch (erro) {
        console.error("Erro ao atualizar agendamento:", erro);

        return res.status(500).json({
            erro: "Erro ao atualizar agendamento."
        });
    }
};

const excluir = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID do agendamento inválido."
            });
        }

        const agendamento = await prisma.agendamento.findUnique({
            where: {
                id_agendamento: id
            }
        });

        if (!agendamento) {
            return res.status(404).json({
                erro: "Agendamento não encontrado."
            });
        }

        await prisma.agendamento.delete({
            where: {
                id_agendamento: id
            }
        });

        return res.status(200).json({
            mensagem: "Agendamento excluído com sucesso!"
        });

    } catch (erro) {
        console.error("Erro ao excluir agendamento:", erro);

        return res.status(500).json({
            erro: "Erro ao excluir agendamento."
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
