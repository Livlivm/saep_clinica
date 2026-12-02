
const API = "http://localhost:3000";

let pets = [];
let tutores = [];

const form = document.getElementById("formPet");
const lista = document.getElementById("listaPets");
const mensagem = document.getElementById("mensagemPet");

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

function limparFormulario() {
    form.reset();
    document.getElementById("idPet").value = "";
    document.getElementById("tituloFormularioPet").textContent = "Cadastrar novo pet";
    document.getElementById("botaoSalvarPet").textContent = "Cadastrar pet";
    document.getElementById("cancelarEdicaoPet").hidden = true;
}

async function carregarTutores() {
    try {
        const dados = await requisicao("/tutor/listar");
        tutores = Array.isArray(dados) ? dados : dados.tutores || dados.dados || [];

        const select = document.getElementById("idTutorPet");

        select.innerHTML = `<option value="">Selecione um tutor</option>`;

        tutores.forEach(tutor => {
            select.innerHTML += `
                <option value="${tutor.id_tutor}">
                    ${escapar(tutor.nome)}
                </option>
            `;
        });

    } catch (erro) {
        mostrarMensagem("Não foi possível carregar os tutores: " + erro.message);
    }
}

form.addEventListener("submit", async e => {
    e.preventDefault();

    const id = document.getElementById("idPet").value;

    const dados = {
        id_tutor: Number(document.getElementById("idTutorPet").value),
        nome: document.getElementById("nomePet").value.trim(),
        especie: document.getElementById("especie").value,
        raca: document.getElementById("raca").value.trim(),
        sexo: document.getElementById("sexo").value,
        data_nascimento: document.getElementById("dataNascimento").value || null,
        observacoes: document.getElementById("observacoes").value.trim() || null
    };

    if (!dados.id_tutor || !dados.nome || !dados.especie || !dados.sexo) {
        mostrarMensagem("Preencha todos os campos obrigatórios.");
        return;
    }

    try {
        const botao = document.getElementById("botaoSalvarPet");
        botao.disabled = true;
        botao.textContent = "Salvando...";

        if (id) {
            await requisicao(`/pet/atualizar/${id}`, {
                method: "PUT",
                body: JSON.stringify(dados)
            });

            mostrarMensagem("Pet atualizado com sucesso!", "sucesso");
        } else {
            await requisicao("/pet/cadastrar", {
                method: "POST",
                body: JSON.stringify(dados)
            });

            mostrarMensagem("Pet cadastrado com sucesso!", "sucesso");
        }

        limparFormulario();
        await carregarPets();

    } catch (erro) {
        mostrarMensagem(erro.message);
    } finally {
        const botao = document.getElementById("botaoSalvarPet");
        botao.disabled = false;
        botao.textContent = "Cadastrar pet";
    }
});

async function carregarPets() {
    try {
        const dados = await requisicao("/pet/listar");

        pets = Array.isArray(dados) ? dados : dados.pets || dados.dados || [];

        renderizarPets(pets);

    } catch (erro) {
        lista.innerHTML = `<tr><td colspan="6">${escapar(erro.message)}</td></tr>`;
    }
}

function renderizarPets(dados) {
    document.getElementById("contadorPets").textContent =
        `${dados.length} pet(s)`;

    if (!dados.length) {
        lista.innerHTML = `<tr><td colspan="6">Nenhum pet cadastrado.</td></tr>`;
        return;
    }

    lista.innerHTML = dados.map(pet => `
        <tr>
            <td><strong>${escapar(pet.nome)}</strong></td>
            <td>${escapar(pet.especie)}</td>
            <td>${escapar(pet.raca || "Não informada")}</td>
            <td>${escapar(pet.sexo)}</td>
            <td>${escapar(pet.tutor?.nome || "Não informado")}</td>
            <td>
                <div class="acoes-tabela">
                    <button class="botao-editar" data-acao="editar" data-id="${pet.id_pet}">Editar</button>
                    <button class="botao-excluir" data-acao="excluir" data-id="${pet.id_pet}">Excluir</button>
                </div>
            </td>
        </tr>
    `).join("");
}

lista.addEventListener("click", async e => {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;

    const id = Number(botao.dataset.id);
    const pet = pets.find(item => item.id_pet === id);

    if (botao.dataset.acao === "editar") {
        if (!pet) return;

        document.getElementById("idPet").value = pet.id_pet;
        document.getElementById("nomePet").value = pet.nome || "";
        document.getElementById("idTutorPet").value = pet.id_tutor;
        document.getElementById("especie").value = pet.especie || "";
        document.getElementById("raca").value = pet.raca || "";
        document.getElementById("sexo").value = pet.sexo || "";
        document.getElementById("dataNascimento").value =
            pet.data_nascimento ? new Date(pet.data_nascimento).toISOString().split("T")[0] : "";
        document.getElementById("observacoes").value = pet.observacoes || "";

        document.getElementById("tituloFormularioPet").textContent = "Editar pet";
        document.getElementById("botaoSalvarPet").textContent = "Salvar alterações";
        document.getElementById("cancelarEdicaoPet").hidden = false;

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (botao.dataset.acao === "excluir") {
        if (!confirm("Deseja realmente excluir este pet?")) return;

        try {
            await requisicao(`/pet/excluir/${id}`, {
                method: "DELETE"
            });

            mostrarMensagem("Pet excluído com sucesso!", "sucesso");
            await carregarPets();

        } catch (erro) {
            mostrarMensagem(erro.message);
        }
    }
});

document.getElementById("cancelarEdicaoPet").addEventListener("click", limparFormulario);

document.getElementById("buscaPet").addEventListener("input", e => {
    const termo = e.target.value.toLowerCase();

    const filtrados = pets.filter(pet =>
        [
            pet.nome,
            pet.especie,
            pet.raca,
            pet.tutor?.nome
        ].some(valor => String(valor || "").toLowerCase().includes(termo))
    );

    renderizarPets(filtrados);
});

async function iniciar() {
    await carregarTutores();
    await carregarPets();
}

iniciar();
