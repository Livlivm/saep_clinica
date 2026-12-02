
const API = "http://localhost:3000";

const token = localStorage.getItem("token");
const usuarioId = localStorage.getItem("usuarioId");

if (!token || !usuarioId) {
    window.location.href = "login.html";
}

const nomeUsuario = document.getElementById("nomeUsuario");
const listaAgendamentos = document.getElementById("listaProximosAgendamentos");

function obterLista(dados) {
    if (Array.isArray(dados)) return dados;
    if (Array.isArray(dados?.dados)) return dados.dados;
    if (Array.isArray(dados?.tutores)) return dados.tutores;
    if (Array.isArray(dados?.pets)) return dados.pets;
    if (Array.isArray(dados?.agendamentos)) return dados.agendamentos;

    return [];
}

async function buscarDados(url) {
    const resposta = await fetch(`${API}${url}`);

    if (!resposta.ok) {
        throw new Error(`Erro ao buscar ${url}`);
    }

    return resposta.json();
}

function formatarData(data) {
    if (!data) return "Data não informada";

    return new Date(data).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function mostrarAgendamentos(agendamentos) {
    if (!listaAgendamentos) return;

    const agora = new Date();

    const proximos = agendamentos
        .filter(item => {
            const data = new Date(item.data_hora);

            return !Number.isNaN(data.getTime()) && data >= agora;
        })
        .sort((a, b) => new Date(a.data_hora) - new Date(b.data_hora))
        .slice(0, 5);

    listaAgendamentos.innerHTML = "";

    if (proximos.length === 0) {
        listaAgendamentos.innerHTML = `
            <p class="mensagem-vazia">
                Nenhum próximo agendamento cadastrado.
            </p>
        `;
        return;
    }

    proximos.forEach(item => {
        const card = document.createElement("div");
        card.className = "agendamento-item";

        const informacoes = document.createElement("div");
        informacoes.className = "agendamento-info";

        const nomePet = document.createElement("h4");
        nomePet.textContent = item.pet?.nome || "Pet não informado";

        const detalhes = document.createElement("p");
        detalhes.textContent =
            `${item.pet?.tutor?.nome || "Tutor não informado"} • ${item.motivo || "Consulta"}`;

        const data = document.createElement("div");
        data.className = "agendamento-data";
        data.textContent = formatarData(item.data_hora);

        informacoes.appendChild(nomePet);
        informacoes.appendChild(detalhes);

        card.appendChild(informacoes);
        card.appendChild(data);

        listaAgendamentos.appendChild(card);
    });
}

async function carregarInicio() {
    try {
        const nomeSalvo = localStorage.getItem("usuarioNome") || "Usuário";

        if (nomeUsuario) {
            nomeUsuario.textContent = nomeSalvo;
        }

        const resultados = await Promise.allSettled([
            buscarDados("/tutor/listar"),
            buscarDados("/pet/listar"),
            buscarDados("/agendamento/listar"),
            buscarDados(`/usuario/buscar/${usuarioId}`)
        ]);

        const totalTutores = document.getElementById("totalTutores");
        const totalPets = document.getElementById("totalPets");
        const totalAgendamentos = document.getElementById("totalAgendamentos");

        if (resultados[0].status === "fulfilled") {
            if (totalTutores) {
                totalTutores.textContent = obterLista(resultados[0].value).length;
            }
        } else {
            console.error("Erro ao buscar tutores:", resultados[0].reason);
        }

        if (resultados[1].status === "fulfilled") {
            if (totalPets) {
                totalPets.textContent = obterLista(resultados[1].value).length;
            }
        } else {
            console.error("Erro ao buscar pets:", resultados[1].reason);
        }

        if (resultados[2].status === "fulfilled") {
            const agendamentos = obterLista(resultados[2].value);

            if (totalAgendamentos) {
                totalAgendamentos.textContent = agendamentos.length;
            }

            mostrarAgendamentos(agendamentos);
        } else {
            console.error("Erro ao buscar agendamentos:", resultados[2].reason);

            if (listaAgendamentos) {
                listaAgendamentos.innerHTML = `
                    <p class="mensagem-vazia">
                        Não foi possível carregar os agendamentos.
                    </p>
                `;
            }
        }

        if (resultados[3].status === "fulfilled") {
            const resposta = resultados[3].value;
            const usuario = resposta.usuario || resposta;

            if (usuario.nome) {
                localStorage.setItem("usuarioNome", usuario.nome);

                if (nomeUsuario) {
                    nomeUsuario.textContent = usuario.nome;
                }
            }
        } else {
            console.error("Erro ao buscar usuário:", resultados[3].reason);
        }

    } catch (erro) {
        console.error("Erro ao carregar página inicial:", erro);
    }
}

const botaoSair = document.getElementById("botaoSair");

if (botaoSair) {
    botaoSair.addEventListener("click", () => {
        localStorage.removeItem("token");
        localStorage.removeItem("usuarioId");
        localStorage.removeItem("usuarioNome");
        localStorage.removeItem("usuarioEmail");

        window.location.href = "login.html";
    });
}

carregarInicio();
