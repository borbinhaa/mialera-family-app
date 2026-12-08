# Mialera Família

App do responsável: monta os combinados do filho, liga o celular dele e responde pedidos de tempo extra. O celular do filho usa o Mialera em modo filho (branch `familia/modo-filho` do mialera-app).

Design de referência: `~/OpenBot/Shared/mialera/familia/` (`telas-v1.html` e `onboarding-v2.html`).

## Estado atual (v0.2, protótipo navegável)

| Parte | Estado |
|---|---|
| Onboarding (15 telas, hard paywall) | pronto |
| Painel, Pedidos, Semana, Conta, detalhe do filho | pronto; o painel mostra o dia do filho quando o celular dele manda |
| Pareamento, combinados e pedidos | mialera-api (`/v1/family/*`) com `EXPO_PUBLIC_API_URL` e sessão; sem isso, **simulado** |
| Compra (RevenueCat) | **simulada**, preço `R$ XX,XX` |
| Login (Apple, Google, e-mail) | **simulado**; a sessão com a API só existe no ambiente local de desenvolvimento |
| Notificações de pedidos | **simuladas** (o passo só marca como feito) |
| Idiomas | só pt-BR; en e es antes da loja |

`src/lib/config.ts` decide o backend: `MOCK_BACKEND` fica ligado enquanto não há `EXPO_PUBLIC_API_URL` e uma sessão. Simulado, a aba Conta mostra o "Modo de teste" (simular pedido, recomeçar) e o pareamento tem o botão "Simular o celular do filho".

### Com a API local (desenvolvimento)

A conta de verdade (Supabase) ainda não existe aqui. Para testar contra o mialera-api, o ambiente local dele serve um token de responsável falso:

```bash
# mialera-api (branch familia)
PG_BIN=<pasta com initdb/pg_ctl> node scripts/dev-familia.mjs
adb reverse tcp:8788 tcp:8788 && adb reverse tcp:8799 tcp:8799

# aqui, build de desenvolvimento
EXPO_PUBLIC_API_URL=http://localhost:8788 \
EXPO_PUBLIC_FAMILY_DEV_TOKEN_URL=http://localhost:8799/dev/parent-token \
npx expo start
```

Só em `__DEV__`: num build de release o token de desenvolvimento é ignorado e o app volta ao simulado.

Ordem do onboarding: boas-vindas › quem (nome, idade, celular) › palpite de uso por dia › projeção até os 18 › combinado, não espionagem › objetivos (emoji, vários) › montando o plano › o que vai ser bloqueado (grupos) › combinados › seu painel › prévia do celular do filho › paywall › conta › primeiros passos › pareamento. A projeção é conta feita com o palpite (`src/lib/projecao.ts`), e a tela diz isso. Objetivos e grupos seguem `Shared/mialera/familia/SPEC-OBJETIVOS-E-BLOQUEIOS.md`: cada objetivo liga um combinado (`sugerirPlano`) ou um grupo de apps (`sugerirGrupos`), e os apps de cada grupo são exemplos até o pareamento.

`src/services/analytics.ts` define os eventos (`onboarding_objetivos`, `onboarding_grupos_alterados`); o envio ao PostHog ainda não está ligado.

## Arquitetura

- `src/app`: rotas (expo-router). `(onboarding)` e `(tabs)` são grupos; `parear` e `entrou` servem aos dois.
- `src/lib`: domínio puro e testado (plano sugerido por idade, código de pareamento, checklist).
- `src/services/family.ts`: fronteira do pareamento (`FamilyService`): `ApiFamilyService` ou `MockFamilyService`.
- `src/services/familyApi.ts`: cliente das rotas do responsável. Nunca lança: `auth`, `failed`, `not_found`, `limit`, `already_answered`.
- `src/services/sync.ts`: o filho nasce no servidor no primeiro convite; combinado editado vai em ~1 s; a cada 30 s com o app aberto (e ao voltar a ele) traz pareamento, o dia do filho e os pedidos. Responder pedido aparece na hora e volta a "aberto" se o servidor recusar.
- `src/services/auth.ts`: o token do responsável. Hoje só o de desenvolvimento; o login de verdade entra aqui.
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
2. Login de verdade (Supabase, como no mialera-app) em `src/services/auth.ts`, e a API em staging.
3. Push dos pedidos para o responsável (`PUT /v1/family/push`, já existe na API).
4. RevenueCat com os produtos da família e preço definido pelo produto.
5. en e es.
