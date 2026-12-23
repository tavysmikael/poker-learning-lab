# Validação do Poker Lab

## Como repetir

- Motor: `npm test` (inclui 300 mãos com semente fixa, tamanhos de stack diferentes e conservação verificada a cada ação).
- Web: `npm run build:web && npm run test:e2e`. O teste tem fluxo desktop completo e navegação por teclado em viewport de 390 × 844.
- Avaliador: `npm run bench`. São 5.000 mãos de sete cartas, semente 84239, aquecimento com 1.000 entradas e mediana de nove repetições.
- Interface de produção: sirva `dist` com `npx serve -s dist -l 4173`, então rode `node scripts/bench-web.mjs`. Para apontar a outro build, defina `POKER_BENCH_URL`. São dez contextos de navegador novos, precedidos por uma execução de aquecimento. Abertura vai da navegação ao primeiro quadro com a mesa pronta; resposta vai do evento de ação ao primeiro quadro agendado após a atualização. Essa métrica é uma aproximação de apresentação, não uma captura de pixels.

## Medições

Mac com Apple M5 (arm64), Node 24.20.0 e Chromium headless 161.0.8219.4. A interface foi medida no **export de produção Web**, servido localmente em 1380 × 960. Os dois builds foram medidos em sequência no mesmo host, enquanto havia compilação nativa em segundo plano.

| Mediana | Inicial | Otimizado |
| --- | ---: | ---: |
| Abertura direta de `/jogar` até primeiro quadro pronto | 552 ms | 763 ms |
| `Pagar 1` até quadro da atualização para o flop | 106 ms | 109 ms |
| Avaliador puro, lote de 5.000 mãos (Node) | 778 ms | 265 ms |

O checksum foi **7.835** em ambas as versões do avaliador. A otimização substituiu a contagem e ordenação por candidato por um vetor reutilizável de frequências e passou a copiar as cinco cartas só quando um candidato vence. O trabalho desse lote caiu 66% nesta amostra. Na interface, isolar partida de progresso e reaproveitar referências de cartas evita renderizações não relacionadas, mas **a medição não demonstrou ganho** de abertura ou resposta. A carga concorrente limita conclusões sobre o tamanho das diferenças. Não use esses tempos como referência de um aparelho físico.

## Evidências

- [Guia e comparação (Web)](capturas/maos.png)
- [Showdown (Web)](capturas/showdown.png)
- [Mesa redesenhada (Web)](capturas/mesa.png)
- [Navegação inferior e controles (Web estreita)](capturas/mesa-mobile.png)
- [Histórico salvo (Web)](capturas/historico.png)
- [Showdown (simulador iOS)](capturas/ios-showdown.png)
- [Showdown (emulador Android)](capturas/android-showdown.png)

| Plataforma | Build | Execução confirmada |
| --- | --- | --- |
| Web, Chromium | Export de produção | 4 testes: fluxo guiado, teclado e menu estreito, persistência e separação dos perfis, e confirmação de apostas com valores válidos. |
| Android 16, AVD `nitida_api36` (~2,4 GiB de RAM no convidado) | Release local ARM64, JavaScript embutido | Maestro: perfil, comparação, retorno no flop, showdown e recuperação após reinício. O APK `debugOptimized` também foi gerado, mas o fluxo completo foi executado com o Release. |
| iPhone 18 Pro, iOS 27.3 simulado | Release do Xcode | Mesmo fluxo Maestro até a recuperação do histórico após reiniciar. |

Não houve teste em aparelho físico. O [roteiro de aceite manual](../README.md#última-etapa-aceite-manual) fica para o último passo.

### Revisão visual e histórico local

No mesmo Mac, com o export de produção redesenhado, as medianas observadas foram **426 ms** para abrir a mesa e **56 ms** para mostrar o flop após pagar. Em nova execução do microbenchmark, a referência levou **137 ms** contra **18,4 ms** do avaliador otimizado, com checksum idêntico. As execuções ocorreram sob cargas diferentes; a comparação Web entre etapas indica o resultado observado, não estabelece causa ou garantia de velocidade.

O fluxo Web de perfil comprova entrada por nome, gravação no showdown, recuperação após recarregar, revisão das ações e isolamento entre dois perfis. O login é **local e não autenticado**: não há senha nem sincronização e o navegador ou aparelho precisa preservar seu armazenamento.
