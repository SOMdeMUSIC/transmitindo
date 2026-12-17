<p align="center">
  <img src="docs/imagens/logo-transparente.png" width="180" alt="Logo TRANSMITINDO">
</p>

<h1 align="center">TRANSMITINDO V1.0.10</h1>

<p align="center">
  <strong>Espelhe e controle seu celular Android no computador, por cabo USB ou Wi-Fi.</strong><br>
  Sem login, sem mensalidade e sem servidor no meio: a ligação é direta, dentro da sua casa.
</p>

<p align="center">
  <sub>Criado por: André Lima - Salvador - BA - Brasil</sub>
</p>

![Tela principal do TRANSMITINDO](docs/imagens/tela-principal.png)

## Baixar e instalar (Windows)

1. Abra a aba **Releases** deste repositório.
2. Baixe **TRANSMITINDO-V1.0.10-Setup.exe**.
3. Abra o instalador e siga em português. Se já tiver uma versão instalada, escolha **Continuar de onde está**: suas escolhas e gravações continuam, e o instalador fecha o programa sozinho se ele estiver aberto.
4. No celular, ative a **Depuração USB** (Configurações → Opções do desenvolvedor), conecte o cabo e toque em **Permitir** quando o celular perguntar.

O motor de espelhamento já vai dentro do instalador. Você não precisa baixar nada separado.

## Abertura do programa

![Tela de abertura do TRANSMITINDO](docs/imagens/abertura.png)

## Aparelhos e transmissão

![Tela de aparelhos do TRANSMITINDO](docs/imagens/tela-aparelhos.png)

## O que ele faz

- **Espelhamento em tempo real** do Android no PC, com som, por USB ou Wi-Fi na mesma rede.
- **Controle pelo mouse e teclado**, incluindo teclado/mouse em modo HID para jogos e textos com acento.
- **Gravação** da tela do celular em MP4, MKV, MOV, WebM ou AVI, com o formato escolhido guardado para a próxima vez. As gravações ficam em `Documentos\TRANSMITINDO`.
- **Câmera do celular como webcam** no computador, com lanterna e zoom quando o aparelho permite.
- **Modo desktop** (tela virtual) para usar o Android como um segundo ambiente de trabalho.
- **Arrastar e soltar** arquivos e APKs para o celular.
- **9 interfaces profissionais** trocáveis com um clique; a escolha fica gravada e o programa reabre nela. O padrão é o grafite profissional, como nas fotos acima.
- **Atualização por dentro**: o programa verifica sozinho se há versão nova e avisa com **ATUALIZAR AGORA / DEPOIS**. O motor de espelhamento também se atualiza pela fonte oficial.
- **Tudo em um lugar só**: aparelhos, transmissão, sessão e console na mesma janela, com barra de estado e botão **TRANSMITIR AGORA** sempre visíveis.
- Interface em **português brasileiro** (outros idiomas traduzem a interface inteira, com a escolha guardada).

## Como funciona por dentro

O TRANSMITINDO é um programa de desktop feito com **Tauri 2 + React + Rust**. O espelhamento usa o motor oficial e aberto **scrcpy** (Genymobile), que já vai embutido no instalador e é atualizado pela fonte oficial quando sai versão nova.

A base da interface partiu do projeto aberto **scrcpy-gui** (licença MIT, de KB/kil0bit) e foi refeita no padrão profissional do TRANSMITINDO: painéis grafite sólidos, abas, menus e ferramentas sóbrios, tudo em português e com as funções conferidas uma a uma.

Não há conta, login nem servidor do TRANSMITINDO: o celular fala direto com o seu computador. A única verificação online é a de versão nova/motor, no canal oficial do programa.

## Compilar do código-fonte

Pré-requisitos: [Node.js](https://nodejs.org/) 18+, [Rust](https://rust-lang.org/) e os [pré-requisitos do Tauri 2](https://v2.tauri.app/start/prerequisites/).

```bash
npm install
npm run tauri dev     # desenvolvimento
npm run tauri build   # produção
```

Observação: o binário `ffmpeg.exe` (106 MB) não está neste repositório porque passa do limite de arquivo do GitHub — ele já vai dentro do instalador da Release. Para compilar, coloque um `ffmpeg.exe` compatível em `src-tauri/resources/` antes do build (veja `src-tauri/resources/LEIA-ME-FFMPEG.txt`).

## Guia rápido

Veja o [GUIA.md](GUIA.md): depuração USB, pareamento Wi-Fi (Android 11+), gravação, câmera e problemas comuns.

## Créditos e licenças

- **TRANSMITINDO** — Criado por: André Lima - Salvador - BA - Brasil.
- Base de interface: [scrcpy-gui](https://github.com/kil0bit-kb/scrcpy-gui), de KB (kil0bit), licença MIT.
- Motor de espelhamento: [scrcpy](https://github.com/Genymobile/scrcpy), da Genymobile, licença Apache 2.0.
- [Tauri](https://tauri.app/), [React](https://react.dev/) e [Lucide](https://lucide.dev/).
- FFmpeg incluído no instalador sob sua própria licença (veja `src-tauri/resources/FFMPEG-LICENSE.txt`).

Este projeto é licenciado sob a licença MIT — veja o arquivo [LICENSE](LICENSE). Os avisos de direitos autorais originais foram mantidos, como a licença exige.

<p align="center"><sub>Criado por: André Lima - Salvador - BA - Brasil</sub></p>
