# Verbum 🐑

Olá, bem-vindo ao meu projeto Verbum.

![Telas do Verbum: boas-vindas, trilha, leitura e lista de livros](docs/telas.png)

## 📌 Sobre o projeto

O Verbum é um aplicativo gratuito para ler a Bíblia inteira em um ano, um pouco por dia. Foi feito para um grupo de jovens, com a companhia do Pantufo, a ovelhinha que lê junto, comemora e sente falta de quem não apareceu.

Ele funciona no navegador e pode ser instalado no celular, no Android e no iPhone, sem passar por loja de aplicativos.

## ✨ Funcionalidades

- Trilha de leitura com 364 dias, de Gênesis a Apocalipse
- Ofensiva de dias seguidos, conquistas e uma loja que usa só os diamantes ganhos na leitura
- Leitura livre de qualquer livro, com versículos para guardar e tamanho de letra ajustável
- Amigos por TAG, para acompanhar a ofensiva um do outro
- Funciona sem internet depois de aberto uma vez
- Dá para usar sem conta. Com a conta Google, o progresso vai junto para outros aparelhos
- Notificação do Pantufo, uma vez por dia, **só para quem ainda não leu**
- Tema claro e escuro, conforme o aparelho

## 🛠️ Ferramentas utilizadas

- HTML, CSS e JavaScript puro, em módulos (sem framework e sem etapa de build)
- [Supabase](https://supabase.com): login com Google, banco Postgres e a função que envia as notificações
- TypeScript, na função de envio
- Service worker e Web Push, para o uso sem internet e as notificações
- Netlify, para a hospedagem

## 💡 Destaques técnicos

- **Cada um só vê o que é seu:** as regras ficam no próprio banco (*Row Level Security*). Mesmo com a chave pública do site em mãos, ninguém lê o progresso dos outros. Os amigos veem só o perfil: nome, TAG, ofensiva e quantidade de capítulos.
- **Quem decide se avisa é o servidor:** de hora em hora, o banco escolhe quem está no horário marcado e ainda não leu, e já registra o envio no mesmo passo. Assim, ninguém recebe duas vezes no mesmo dia.
- **Notificações sem biblioteca:** a criptografia da mensagem (RFC 8291) e a identificação do servidor (RFC 8292) usam só o que já vem na plataforma.
- **Atualização sozinha:** a versão nova só entra depois que todos os arquivos chegam. Se a internet cair no meio, a antiga continua valendo.

## 📂 Estrutura do projeto

```
/
├── site/                   → o aplicativo, do jeito que é publicado
│   ├── index.html
│   ├── app.js              → as telas e as ações
│   ├── logica.js           → plano de leitura, ofensiva, diamantes e conquistas
│   ├── nuvem.js            → login, sincronização e amizades (Supabase)
│   ├── lembretes.js        → ativar e desativar as notificações no aparelho
│   ├── pwa.js              → instalação no celular
│   ├── sw.js               → uso sem internet e chegada das notificações
│   ├── desenhos.js         → o Pantufo e os ícones, em SVG
│   ├── cartao.js           → imagem para compartilhar
│   ├── config.js           → endereço e chave pública do Supabase
│   ├── estilo.css
│   ├── privacidade.html
│   ├── dados/              → lista de livros e o texto da Bíblia
│   ├── fontes/
│   ├── icones/
│   └── vendor/             → biblioteca do Supabase
├── supabase/
│   ├── migrations/         → tabelas, regras de acesso e agendamento, em ordem
│   └── functions/lembrar/  → envio das notificações e as frases do Pantufo
├── ferramentas/
│   └── versao.mjs          → gera a versão nova antes de publicar
└── docs/                   → imagens deste README
```

## ▶️ Como usar

**Para ler:** abra [verbum-jovens.netlify.app](https://verbum-jovens.netlify.app) e toque em **Instalar app**.

**Para estudar e mexer no código:**

```bash
git clone https://github.com/lirar0757/verbum.git
cd verbum
npx serve site
```

Depois é só abrir o endereço que aparecer e escolher **Continuar sem conta**.

**Para publicar uma mudança** (precisa do [Node.js](https://nodejs.org) 20.12 ou mais novo):

```bash
node ferramentas/versao.mjs
```

Esse comando grava uma versão nova em `site/sw.js`. Sem ele, quem já instalou continua vendo a versão antiga. Em seguida, envie a pasta `site/` para a hospedagem.

**Para montar uma cópia com seu próprio Supabase:**

1. Crie um projeto e rode os arquivos de `supabase/migrations/` em ordem. No terceiro, troque o endereço pelo do seu projeto.
2. Publique a função `supabase/functions/lembrar` com a verificação de JWT desligada (ela confere uma senha interna) e troque o endereço do site em `index.ts`.
3. Ative o login com Google no Supabase.
4. Coloque o endereço e a chave **pública** do projeto em `site/config.js`. A chave secreta nunca vai para o código.

## 🔗 Acesso ao projeto

👉 [verbum-jovens.netlify.app](https://verbum-jovens.netlify.app)

## 📖 Créditos

- Texto bíblico: Bíblia Livre, © 2018 Diego Santos, Mario Sérgio e Marco Teles, licença [CC BY 3.0 BR](https://creativecommons.org/licenses/by/3.0/br/), com ajustes de espaçamento
- Cronograma: Plano Capa-a-Capa, de VoltemosAoEvangelho.com
- Fontes: Baloo 2, Nunito e Literata

## 👨‍💻 Feito por

### Rafael Lira

- GitHub: https://www.github.com/lirar0757
- LinkedIn: [www.linkedin.com/in/rafael-lira-337b52381](https://www.linkedin.com/in/rafael-lira-337b52381)
