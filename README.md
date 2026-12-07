# Mialera Família

App do responsável: monta os combinados do filho, liga o celular dele e responde pedidos de tempo extra. O celular do filho usa o Mialera atual em modo filho, que ainda não existe.

Design de referência: `~/OpenBot/Shared/mialera/familia/` (`telas-v1.html` e `onboarding-v2.html`).

## Estado atual (v0.2, protótipo navegável)

| Parte | Estado |
|---|---|
| Onboarding (15 telas, hard paywall) | pronto |
| Painel, Pedidos, Semana, Conta, detalhe do filho | pronto, sem dado de uso |
| Pareamento por código | **simulado** (`MockFamilyService`) |
| Compra (RevenueCat) | **simulada**, preço `R$ XX,XX` |
| Login (Apple, Google, e-mail) | **simulado** |
| Notificações de pedidos | **simuladas** (o passo só marca como feito) |
| Idiomas | só pt-BR; en e es antes da loja |

`src/lib/config.ts` tem `MOCK_BACKEND`. Ligado, a aba Conta mostra o "Modo de teste" (simular pedido, recomeçar) e o pareamento tem o botão "Simular o celular do filho".

Ordem do onboarding: boas-vindas › quem (nome, idade, celular) › palpite de uso por dia › projeção até os 18 › combinado, não espionagem › objetivos (emoji, vários) › montando o plano › o que vai ser bloqueado (grupos) › combinados › seu painel › prévia do celular do filho › paywall › conta › primeiros passos › pareamento. A projeção é conta feita com o palpite (`src/lib/projecao.ts`), e a tela diz isso. Objetivos e grupos seguem `Shared/mialera/familia/SPEC-OBJETIVOS-E-BLOQUEIOS.md`: cada objetivo liga um combinado (`sugerirPlano`) ou um grupo de apps (`sugerirGrupos`), e os apps de cada grupo são exemplos até o pareamento.

`src/services/analytics.ts` define os eventos (`onboarding_objetivos`, `onboarding_grupos_alterados`); o envio ao PostHog ainda não está ligado.

## Arquitetura

- `src/app`: rotas (expo-router). `(onboarding)` e `(tabs)` são grupos; `parear` e `entrou` servem aos dois.
- `src/lib`: domínio puro e testado (plano sugerido por idade, código de pareamento, checklist).
- `src/services/family.ts`: fronteira com o backend. Telas e store só conhecem `FamilyService`; a implementação real (mialera-api) troca a simulação sem mexer em tela.
- `src/store/useFamilyStore.ts`: zustand com persist no AsyncStorage.
- `src/theme/tokens.ts`: cópia dos tokens do mialera-app. Se mudar lá, copiar aqui (ou extrair um pacote comum quando os dois apps estiverem estáveis).

Mesmas versões de Expo, React Native e bibliotecas do mialera-app.

## Comandos

```bash
npm test            # jest
npm run typecheck   # tsc
./build-android.sh  # APK release em android/app/build/outputs/apk/release/
```

O `build-android.sh` usa o JDK 17 em `~/.local/toolchains/jdk17` e o SDK em `~/Android/Sdk`.

## Próximos passos

1. Teste técnico no iPhone (`FamilyControls` `.child`): o que o pai consegue ver e controlar.
2. API da família no mialera-api: convites, pareamento, combinados, pedidos e push.
3. Modo filho no mialera-app ("Tenho um código da família").
4. RevenueCat com os produtos da família e preço definido pelo produto.
5. en e es.
