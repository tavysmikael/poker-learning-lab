# Poker Lab

Jogo educativo de Texas Hold’em em português do Brasil. Aprenda no seu ritmo e jogue heads-up contra um bot com fichas fictícias reiniciáveis. Não há conta na nuvem, pagamentos, servidor de jogo ou prêmios.

| Área | O que você pode fazer |
| --- | --- |
| **Aprender** | Oito lições curtas, feedback imediato e desafios de melhores cinco cartas, desempate e ações válidas. |
| **Jogar** | Mão guiada com as quatro rodadas marcadas, ações fixas abaixo da mesa e explicação no showdown. Partida livre com baralho embaralhado no menu lateral. |
| **Perfil e histórico** | Entre por nome no dispositivo e consulte as últimas 100 mãos de cada perfil. |
| **Mãos** | Ranking crescente com dez exemplos, desempates e destaque das cinco cartas válidas. Pode ser aberto durante uma mão. |

## Executar no macOS

Requisito: Node 24 (versão em [.nvmrc](.nvmrc)). A aplicação usa Expo SDK 58, React Native 0.88, React 19.3 e TypeScript estrito, seguindo o [template estável e a tabela oficial do Expo](https://docs.expo.dev/versions/v58.0.0/). O npm fixa as dependências pelo [lockfile](package-lock.json).

```sh
nvm use
npm ci
npm run web
```

Abra o endereço indicado pelo Expo. Para servir a versão Web de produção, use `npm run build:web` e depois `npx serve -s dist -l 4173`. O modo SPA precisa que o servidor também sirva `index.html` para acessos diretos a `/jogar` e `/maos`.

### Android

Instale os componentes do [Android Studio](https://developer.android.com/studio), JDK 17, um SDK compatível com Expo 58 e inicie um emulador; alternativamente, conecte um aparelho via ADB. Configure `JAVA_HOME`, `ANDROID_HOME` e adicione `$ANDROID_HOME/platform-tools` ao PATH. Para executar pelo Expo Go: `npm start -- --go --android`. Para compilar e instalar um APK local de desenvolvimento:

```sh
npm run android -- --variant debugOptimized
```

O APK gerado fica em `android/app/build/outputs/apk/debugOptimized/`. Para instalar o APK em outro aparelho compatível com a ABI do build, use `adb install -r CAMINHO_DO_APK`. Se precisar do Metro, mantenha `npm start -- --localhost` ativo e rode `adb reverse tcp:8081 tcp:8081`. Para um APK local sem Metro, use `npm run android -- --variant release --no-bundler`. O APK de teste usa a assinatura de desenvolvimento, não a de distribuição comercial.

### iOS no Xcode

Instale Xcode, um runtime de simulador e CocoaPods. Caso o terminal aponte para Command Line Tools sem Xcode, execute `export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer`.

```sh
npm run ios -- --configuration Release --no-bundler
open ios/PokerLab.xcworkspace
```

O primeiro comando gera o workspace e instala o app no simulador. No Xcode, selecione o esquema **PokerLab** e um simulador; use **Product → Run**. Para executar pelo Xcode sem Metro, use **Edit Scheme → Run → Build Configuration: Release**. Para Debug, execute `npm start` em paralelo. Os diretórios nativos são gerados pelo Expo, não versionados. Executar no simulador não requer conta de desenvolvedor paga.

## Arquitetura e regras

- [Motor](src/poker.ts): funções TypeScript independentes da interface. A mão recebe um baralho e um botão; cada ação retorna um novo estado com turnos, stacks, apostas desta rodada e pote. No heads-up o botão é o small blind, age primeiro pré-flop e por último depois do flop.
- [Avaliador](src/cards.ts): enumera cada subconjunto de cinco cartas (até **21** combinações de sete), classifica cada candidato e compara categoria e vetor de desempate em ordem. Só retém a melhor combinação, com as próprias referências das cartas para permitir o destaque visual. O [guia](src/guide.ts) e os testes compartilham a categoria e a ordem do avaliador.
- **Conservação**: apostas pendentes e pote são contabilizados separadamente. Ao fechar uma rodada, apenas valores igualados entram no pote; o excedente é devolvido. O all-in sem decisões pendentes revela o restante da mesa. Em empate, o motor reparte o pote igualmente; naipes não desempatarão. Em desistência, o vencedor recebe o pote coberto e as cartas fechadas permanecem ocultas.
- [Estado](src/state.tsx): o jogo vive acima das rotas e mantém a ação pendente ao consultar Mãos. O progresso usa AsyncStorage no dispositivo. Fechar/recarregar o app conserva as lições, não a mão em andamento.
- **Bot**: recebe suas cartas, cartas comunitárias e ações válidas, nunca as cartas do aluno. É passivo na mão guiada para permitir observar todas as rodadas. Na partida livre, reage à força das próprias cartas e ao preço para pagar. Não é um oponente ótimo.
- **Escopo**: dois jogadores, sem potes laterais. Nenhuma animação é necessária para cartas ou controles; o feedback e os naipes são legíveis sem depender da cor.

## Testes automatizados

```sh
npm run lint
npm run typecheck
npm test
npm run build:web
npx playwright install chromium
npm run test:e2e
```

A [CI](.github/workflows/ci.yml) também gera o pacote Web. O [fluxo Playwright](e2e/flow.spec.ts) abre Mãos, compara um par com dois pares, verifica a preservação da mão no flop, chega ao showdown e valida feedback, lição, navegação lateral por teclado e histórico por perfil após reload. Os [testes do motor](tests/poker.test.ts) cobrem ranking, exemplos, desempates, turnos, mínimos de aposta, all-in, desistência e conservação em 300 mãos pseudoaleatórias reproduzíveis.

Com o APK Release instalado no Android ou com o app iOS no simulador, use `maestro test e2e/native.yaml`. O fluxo salva uma mão no perfil de teste e reinicia o app para verificar o histórico.

## Demonstração em três minutos

Use **☰** no canto superior esquerdo para abrir o menu lateral e alternar os tipos de mesa. A barra flutuante inferior dá acesso a Aprender, Jogar, Mãos e Perfil. Na mesa, **Pagar** mostra o custo, **Passar** não gasta fichas e **Apostar/Aumentar** abre o editor antes de enviar. O atalho **All-in** só seleciona o valor; é preciso confirmar.

1. **0:00–0:50 · Mãos.** Percorra o ranking do mais fraco ao mais forte. Abra **Explorar Sequência** para mostrar o ás baixo e as cinco cartas destacadas. Compare **um par** com **dois pares**.
2. **0:50–1:30 · Aprender.** Abra **Desafio: desempate**, selecione a primeira mão e explique por que o ás vence a dama. Mostre como o feedback identifica o kicker, em vez de apenas informar acerto.
3. **1:30–3:00 · Jogar.** No menu lateral, abra Mesa guiada e pague 1. No flop, abra **Abrir guia de mãos** e toque em **Ir para a mesa**: o flop e as 38 fichas continuam iguais. Passe no flop, turn e river. No showdown, compare seus dois pares de reis e noves com os dois pares de ases e noves do bot. Diga o que você sabia antes da revelação e por que pagar o blind não se torna uma decisão errada apenas por ter perdido.

Veja [medições e evidências](docs/validacao.md) para separar o que foi medido do que foi executado em simulador.

## Última etapa: aceite manual

Depois dos checks automáticos, use o roteiro acima num Android e num iPhone (ou nos simuladores, se não houver aparelhos). Com VoiceOver/TalkBack, confirme que o leitor anuncia valor, naipe e se a carta conta. Na Web, refaça a sequência com Tab, Enter ou Espaço, confirme o foco visível e repita com a janela estreita. Entre em Perfil e histórico, conclua uma mão e uma lição, feche e reabra o app e confirme o histórico e o contador. Em **Partida livre**, jogue duas mãos; observe o botão alternar e reinicie as fichas. Se testar num Android físico mais modesto, anote modelo, versão do sistema e versão do build ao reportar diferenças.
