
const API = "http://localhost:3000";

let tutores = [];

const form = document.getElementById("formTutor");
const lista = document.getElementById("listaTutores");
const mensagem = document.getElementById("mensagemTutor");
const busca = document.getElementById("buscaTutor");

const token = localStorage.getItem("token");

if (!token) {
    window.location.href = "login.html";
}

document.getElementById("nomeUsuario").textContent =
    localStorage.getItem("usuarioNome") || "Usuário";

document.getElementById("botaoSair").addEventListener("click", sair);

function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuarioId");
    localStorage.removeItem("usuarioNome");
    localStorage.removeItem("usuarioEmail");
    window.location.href = "login.html";
}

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

function limparFormulario() {
    form.reset();
    document.getElementById("idTutor").value = "";
    document.getElementById("cpf").disabled = false;
    document.getElementById("tituloFormulario").textContent = "Cadastrar novo tutor";
    document.getElementById("botaoSalvarTutor").textContent = "Cadastrar tutor";
    document.getElementById("cancelarEdicao").hidden = true;
}

function formatarCPF(valor) {
    let cpf = valor.replace(/\D/g, "").slice(0, 11);

    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d)/, "$1.$2");
    cpf = cpf.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    return cpf;
}

document.getElementById("cpf").addEventListener("input", e => {
    e.target.value = formatarCPF(e.target.value);
});

form.addEventListener("submit", async e => {
    e.preventDefault();

    const id = document.getElementById("idTutor").value;

    const dados = {
        nome: document.getElementById("nome").value.trim(),
        cpf: document.getElementById("cpf").value.replace(/\D/g, ""),
        email: document.getElementById("email").value.trim(),
        telefone: document.getElementById("telefone").value.trim(),
        endereco: document.getElementById("endereco").value.trim()
    };

    if (!dados.nome || !dados.cpf || !dados.telefone) {
        mostrarMensagem("Preencha os campos obrigatórios.");
        return;
    }

    try {
        const botao = document.getElementById("botaoSalvarTutor");
        botao.disabled = true;
        botao.textContent = "Salvando...";

        if (id) {
            delete dados.cpf;

            await requisicao(`/tutor/atualizar/${id}`, {
                method: "PUT",
                body: JSON.stringify(dados)
            });

            mostrarMensagem("Tutor atualizado com sucesso!", "sucesso");
        } else {
            await requisicao("/tutor/cadastrar", {
                method: "POST",
                body: JSON.stringify(dados)
            });

            mostrarMensagem("Tutor cadastrado com sucesso!", "sucesso");
        }

        limparFormulario();
        await carregarTutores();

    } catch (erro) {
        mostrarMensagem(erro.message);
    } finally {
        const botao = document.getElementById("botaoSalvarTutor");
        botao.disabled = false;
        botao.textContent = "Cadastrar tutor";
    }
});

async function carregarTutores() {
    try {
        const dados = await requisicao("/tutor/listar");

        tutores = Array.isArray(dados) ? dados : dados.tutores || dados.dados || [];

        renderizarTutores(tutores);

    } catch (erro) {
        lista.innerHTML = `<tr><td colspan="5">${escapar(erro.message)}</td></tr>`;
    }
}

function renderizarTutores(dados) {
    document.getElementById("contadorTutores").textContent =
        `${dados.length} tutor(es)`;

    if (!dados.length) {
        lista.innerHTML = `<tr><td colspan="5">Nenhum tutor cadastrado.</td></tr>`;
        return;
    }

    lista.innerHTML = dados.map(tutor => `
        <tr>
            <td><strong>${escapar(tutor.nome)}</strong></td>
            <td>${escapar(tutor.email || "Não informado")}</td>
            <td>${escapar(tutor.telefone)}</td>
            <td>${escapar(tutor.endereco || "Não informado")}</td>
            <td>
                <div class="acoes-tabela">
                    <button class="botao-editar" data-acao="editar" data-id="${tutor.id_tutor}">Editar</button>
                    <button class="botao-excluir" data-acao="excluir" data-id="${tutor.id_tutor}">Excluir</button>
                </div>
            </td>
        </tr>
    `).join("");
}

lista.addEventListener("click", async e => {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const tutor = tutores.find(item => item.id_tutor === id);

    if (botao.dataset.acao === "editar") {
        if (!tutor) return;

        document.getElementById("idTutor").value = tutor.id_tutor;
        document.getElementById("nome").value = tutor.nome || "";
        document.getElementById("email").value = tutor.email || "";
        document.getElementById("telefone").value = tutor.telefone || "";
        document.getElementById("endereco").value = tutor.endereco || "";
        document.getElementById("cpf").value = "";
        document.getElementById("cpf").disabled = true;

        document.getElementById("tituloFormulario").textContent = "Editar tutor";
        document.getElementById("botaoSalvarTutor").textContent = "Salvar alterações";
        document.getElementById("cancelarEdicao").hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (botao.dataset.acao === "excluir") {
        if (!confirm("Deseja realmente excluir este tutor?")) return;

        try {
            await requisicao(`/tutor/excluir/${id}`, {
                method: "DELETE"
            });

            mostrarMensagem("Tutor excluído com sucesso!", "sucesso");
            await carregarTutores();

        } catch (erro) {
            mostrarMensagem(erro.message);
        }
    }
});

document.getElementById("cancelarEdicao").addEventListener("click", limparFormulario);

busca.addEventListener("input", () => {
    const termo = busca.value.toLowerCase();

    const filtrados = tutores.filter(tutor =>
        [tutor.nome, tutor.email, tutor.telefone]
            .some(valor => String(valor || "").toLowerCase().includes(termo))
    );

    renderizarTutores(filtrados);
});

carregarTutores();
