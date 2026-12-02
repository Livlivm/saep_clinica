
# 🐶 BABYDOG
### Sistema de Gerenciamento de Clínica Veterinária

**Organização, praticidade e cuidado em um só lugar.**

---

## 📌 Sobre o projeto

O **BABYDOG** é um sistema web desenvolvido para facilitar o gerenciamento de clínicas veterinárias. A plataforma permite organizar os cadastros de tutores, pets e agendamentos, mantendo todas as informações em um só lugar.

## ✨ Funcionalidades

- **Login:** acesso ao sistema por meio de autenticação.
- **Página inicial:** resumo dos cadastros e próximos agendamentos.
- **Tutores:** cadastro, consulta, edição e exclusão.
- **Pets:** cadastro dos animais e associação aos seus tutores.
- **Agendamentos:** organização e gerenciamento de consultas.

## 💻 Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Node.js
- Express
- Prisma ORM
- MySQL

## 🎨 Identidade visual

O sistema utiliza uma identidade visual com tons suaves de azul, laranja, amarelo e verde, proporcionando um ambiente agradável e organizado.

## ⚙️ Como executar o projeto

**1. Requisitos**

- Node.js instalado
- MySQL instalado
- Visual Studio Code
- Extensão Live Server

**2. Configurar o banco de dados**

Crie o banco de dados no MySQL:

```sql
CREATE DATABASE saep_db_sql;
```

**3. Configurar o arquivo `.env`**

```env
PORT=3000
DATABASE_URL="mysql://root@localhost:3306/saep_db_sql"
JWT_SECRET=sua_chave_secreta
```

**4. Instalar as dependências**

No terminal, acesse a pasta `backend` e execute:

```bash
npm install
```

**5. Preparar o banco de dados**

```bash
npx prisma db push
```

**6. Iniciar o servidor**

```bash
npm run dev
```

**7. Abrir o sistema**

Abra a pasta `frontend` no Visual Studio Code e execute o arquivo `login.html` utilizando o Live Server.

## 👩‍💻 Desenvolvedora

**Livia Morais Pereira**

Projeto desenvolvido no SESI/SENAI — 2026.
