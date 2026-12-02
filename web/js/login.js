
const API = "http://localhost:3000";

const formLogin = document.getElementById("formLogin");
const mensagemLogin = document.getElementById("mensagemLogin");
const botaoLogin = document.getElementById("botaoLogin");

formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    mensagemLogin.textContent = "";
    mensagemLogin.className = "mensagem";

    botaoLogin.disabled = true;
    botaoLogin.textContent = "Entrando...";

    try {
        const resposta = await fetch(`${API}/usuario/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        const dados = await resposta.json();
console.log("E-mail enviado:", email);
console.log("Senha preenchida:", senha.length > 0);
        if (!resposta.ok) {
            throw new Error(dados.erro || "Não foi possível realizar o login.");
        }

        localStorage.setItem("token", dados.token);
        localStorage.setItem("usuarioId", dados.usuario.id_usuario);
        localStorage.setItem("usuarioNome", dados.usuario.nome);
        localStorage.setItem("usuarioEmail", dados.usuario.email);

        window.location.href = "inicio.html";

    } catch (erro) {
        console.error("Erro no login:", erro);

        mensagemLogin.textContent = erro.message;
        mensagemLogin.classList.add("erro");

    } finally {
        botaoLogin.disabled = false;
        botaoLogin.textContent = "Entrar na minha conta";
    }
});
