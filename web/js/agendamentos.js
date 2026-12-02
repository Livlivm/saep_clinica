
const API = "http://localhost:3000";

let agendamentos = [];
let pets = [];

const form = document.getElementById("formAgendamento");
const lista = document.getElementById("listaAgendamentos");
const mensagem = document.getElementById("mensagemAgendamento");

if (!localStorage.getItem("token")) {
    window.location.href = "login.html";
}

document.getElementById("nomeUsuario").textContent =
    localStorage.getItem("usuarioNome") || "Usuário";

document.getElementById("botaoSair").addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuarioId");
    localStorage.removeItem("usuarioNome");
    localStorage.removeItem("usuarioEmail");
    window.location.href = "login.html";
});

async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(`${API}${url}`, {
        ...opcoes,
        headers: {
            "Content-Type": "application/json",
            ...(opcoes.headers || {})
        }
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        throw new Error(dados.erro || dados.mensagem || "Erro na operação.");
    }

    return dados;
}

function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

function mostrarMensagem(texto, tipo = "erro") {
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;
}

function formatarData(data) {
    if (!data) return "Não informada";

    return new Date(data).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function limparFormulario() {
    form.reset();
    document.getElementById("idAgendamento").value = "";
    document.getElementById("tituloFormularioAgendamento").textContent = "Novo agendamento";
    document.getElementById("botaoSalvarAgendamento").textContent = "Salvar agendamento";
    document.getElementById("cancelarEdicaoAgendamento").hidden = true;
}

async function carregarPets() {
    try {
        const dados = await requisicao("/pet/listar");

        pets = Array.isArray(dados) ? dados : dados.pets || dados.dados || [];

        const select = document.getElementById("idPetAgendamento");

        select.innerHTML = `<option value="">Selecione o pet</option>`;

        pets.forEach(pet => {
            select.innerHTML += `
                <option value="${pet.id_pet}">
                    ${escapar(pet.nome)} — ${escapar(pet.tutor?.nome || "Tutor não informado")}
                </option>
            `;
        });

    } catch (erro) {
        mostrarMensagem("Erro ao carregar pets: " + erro.message);
    }
}

form.addEventListener("submit", async e => {
    e.preventDefault();

    const id = document.getElementById("idAgendamento").value;

    const dados = {
        id_pet: Number(document.getElementById("idPetAgendamento").value),
        data_hora: document.getElementById("dataHora").value,
        motivo: document.getElementById("motivo").value.trim(),
        status: document.getElementById("status").value,
        observacoes: document.getElementById("observacoesAgendamento").value.trim() || null
    };

    if (!dados.id_pet || !dados.data_hora || !dados.motivo) {
        mostrarMensagem("Preencha os campos obrigatórios.");
        return;
    }

    try {
        const botao = document.getElementById("botaoSalvarAgendamento");
        botao.disabled = true;
        botao.textContent = "Salvando...";

        if (id) {
            await requisicao(`/agendamento/atualizar/${id}`, {
                method: "PUT",
                body: JSON.stringify(dados)
            });

            mostrarMensagem("Agendamento atualizado com sucesso!", "sucesso");
        } else {
            await requisicao("/agendamento/cadastrar", {
                method: "POST",
                body: JSON.stringify(dados)
            });

            mostrarMensagem("Agendamento cadastrado com sucesso!", "sucesso");
        }

        limparFormulario();
        await carregarAgendamentos();

    } catch (erro) {
        mostrarMensagem(erro.message);
    } finally {
        const botao = document.getElementById("botaoSalvarAgendamento");
        botao.disabled = false;
        botao.textContent = "Salvar agendamento";
    }
});

async function carregarAgendamentos() {
    try {
        const dados = await requisicao("/agendamento/listar");

        agendamentos = Array.isArray(dados)
            ? dados
            : dados.agendamentos || dados.dados || [];

        renderizarAgendamentos(agendamentos);

    } catch (erro) {
        lista.innerHTML = `<tr><td colspan="6">${escapar(erro.message)}</td></tr>`;
    }
}

function renderizarAgendamentos(dados) {
    document.getElementById("contadorAgendamentos").textContent =
        `${dados.length} consulta(s)`;

    if (!dados.length) {
        lista.innerHTML = `<tr><td colspan="6">Nenhum agendamento cadastrado.</td></tr>`;
        return;
    }

    lista.innerHTML = dados.map(item => {
        const status = String(item.status || "Agendado").toLowerCase();

        let classe = "";

        if (status === "confirmado") classe = "confirmado";
        if (status === "cancelado") classe = "cancelado";
        if (status === "concluído" || status === "concluido") classe = "concluido";

        return `
            <tr>
                <td>${escapar(formatarData(item.data_hora))}</td>
                <td><strong>${escapar(item.pet?.nome || "Não informado")}</strong></td>
                <td>${escapar(item.pet?.tutor?.nome || "Não informado")}</td>
                <td>${escapar(item.motivo)}</td>
                <td><span class="status-agendamento ${classe}">${escapar(item.status)}</span></td>
                <td>
                    <div class="acoes-tabela">
                        <button class="botao-editar" data-acao="editar" data-id="${item.id_agendamento}">Editar</button>
                        <button class="botao-excluir" data-acao="excluir" data-id="${item.id_agendamento}">Excluir</button>
                    </div>
                </td>
            </tr>
        `;
    }).join("");
}

lista.addEventListener("click", async e => {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const item = agendamentos.find(agendamento =>
        agendamento.id_agendamento === id
    );

    if (botao.dataset.acao === "editar") {
        if (!item) return;

        document.getElementById("idAgendamento").value = item.id_agendamento;
        document.getElementById("idPetAgendamento").value = item.id_pet;

        const data = new Date(item.data_hora);
        const dataLocal = new Date(
            data.getTime() - data.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16);

        document.getElementById("dataHora").value = dataLocal;
        document.getElementById("motivo").value = item.motivo || "";
        document.getElementById("status").value = item.status || "Agendado";
        document.getElementById("observacoesAgendamento").value =
            item.observacoes || "";

        document.getElementById("tituloFormularioAgendamento").textContent =
            "Editar agendamento";

        document.getElementById("botaoSalvarAgendamento").textContent =
            "Salvar alterações";

        document.getElementById("cancelarEdicaoAgendamento").hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (botao.dataset.acao === "excluir") {
        if (!confirm("Deseja realmente excluir este agendamento?")) return;

        try {
            await requisicao(`/agendamento/excluir/${id}`, {
                method: "DELETE"
            });

            mostrarMensagem("Agendamento excluído com sucesso!", "sucesso");
            await carregarAgendamentos();

        } catch (erro) {
            mostrarMensagem(erro.message);
        }
    }
});

document.getElementById("cancelarEdicaoAgendamento")
    .addEventListener("click", limparFormulario);

function aplicarFiltros() {
    const mes = document.getElementById("filtroMes").value;
    const termo = document.getElementById("buscaAgendamento").value.toLowerCase();

    const filtrados = agendamentos.filter(item => {
        const data = new Date(item.data_hora);

        const correspondeMes = !mes ||
            `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}` === mes;

        const texto = [
            item.pet?.nome,
            item.pet?.tutor?.nome,
            item.motivo,
            item.status
        ].join(" ").toLowerCase();

        return correspondeMes && texto.includes(termo);
    });

    renderizarAgendamentos(filtrados);
}

document.getElementById("filtroMes").addEventListener("change", aplicarFiltros);
document.getElementById("buscaAgendamento").addEventListener("input", aplicarFiltros);

async function iniciar() {
    await carregarPets();
    await carregarAgendamentos();
}

iniciar();
