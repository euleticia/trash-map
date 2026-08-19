# AGENTS.md

TrashMap é um protótipo mobile **Expo (React Native) + TypeScript** (fase 1) para
acompanhar um caminhão de coleta em tempo real. Não há backend: o GPS do caminhão é
simulado localmente (`src/services/truckTracking.ts`). Veja o `README.md` para o
fluxo do produto e a arquitetura.

## Cursor Cloud specific instructions

### Como rodar / lint / build / testar

- Instalar dependências: `npm install` (gerenciador é **npm**, há `package-lock.json`).
- Servidor de desenvolvimento (Metro): `npx expo start` (ou `npm start`). Serve em
  `http://localhost:8081`. Os demais scripts padrão estão em `package.json`
  (`android`, `ios`, `web`, `typecheck`).
- Lint / type-check: `npm run typecheck` (`tsc --noEmit`). Não há ESLint configurado;
  o `tsc` em modo strict é a verificação estática do projeto.
- Não existe suíte de testes automatizados no repositório.

### Limitações do ambiente headless (importante)

Este é um app voltado para **dispositivo** (Expo Go em iOS/Android). Em uma VM de
cloud agent, sem celular pareado, há duas restrições não óbvias:

- **Emulador Android não inicializa aqui.** O `/dev/kvm` existe e o emulador reporta
  "KVM usable", mas as vCPUs do guest não avançam (boot trava logo após
  "Activated packet streamer for bluetooth emulation"). É limitação de virtualização
  aninhada (Firecracker). Não gaste tempo tentando subir o emulador; use a
  verificação por bundle abaixo.
- **Web não roda sem alterar o código.** As telas têm fallback `Platform.OS === 'web'`,
  mas `react-native-maps` importa `Marker`/`Polyline` (via `codegenNativeComponent`)
  no topo dos módulos, o que quebra o bundle web na importação. Rodar em web exigiria
  um wrapper que só faz `require('react-native-maps')` em nativo — não faça isso a menos
  que o objetivo seja explicitamente suportar web.

### Como validar mudanças sem dispositivo

- **Build/compilação completa:** com o Metro rodando, peça o bundle de uma plataforma
  nativa e confirme HTTP 200 (isso compila e avalia todo o grafo do app):
  `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8081/index.bundle?platform=android&dev=true&minify=false"`
- **Funcionalidade central (rastreamento):** a lógica em `src/services/truckTracking.ts`,
  `src/utils/geo.ts` e `src/utils/statusCopy.ts` é TypeScript puro (sem imports de
  React Native/Expo) e pode ser executada isoladamente com `npx tsx <arquivo>` para
  exercitar o fluxo longe → se aproximando → passou e o disparo da notificação
  (ETA < 3 min), sem precisar da UI.
