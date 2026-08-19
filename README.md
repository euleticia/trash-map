# TrashMap

Protótipo mobile (fase 1) para acompanhar o caminhão de coleta em tempo real. Sem backend real: o GPS é simulado localmente para validar a interface no Expo Go.

## Stack

- React Native + Expo SDK 57
- TypeScript
- React Navigation (tabs)
- `react-native-maps`
- AsyncStorage para o endereço
- `expo-notifications` para alerta local quando o caminhão está a menos de 3 minutos

## Como rodar

```bash
npm install
npx expo start
```

Abra no **Expo Go** (iOS ou Android). O mapa não é o foco no web.

1. Cadastre a rua e toque no mapa para soltar o pin (ou use a localização atual).
2. Acompanhe o caminhão mockado na aba **Mapa**.
3. Veja o estado (**longe / se aproximando / passou**) na aba **Status**.

## Identidade visual

A UI segue o arquivo community [Travel App UI Design](https://www.figma.com/design/O6JIX9y71kFITNWT3tEjFd/Travel-App-UI-Design--Community-): navy `#1C1C2E`, indigo `#5B4DFF`, cards bem arredondados, tipografia Poppins e tab bar escura com botão central elevado.

O mock parte a ~5 km do pin (estado **longe**), entra em **se aproximando** abaixo de 4 min e dispara a notificação local abaixo de 3 min. Use **Reiniciar rota** para repetir o ciclo.

## Trocar o mock pelo backend

O contrato está em `src/types/entities.ts` (`TruckTrackingService`). A implementação atual vive só em `src/services/truckTracking.ts`. Para plugar GPS real, crie outra classe com o mesmo contrato e troque o singleton `truckTrackingService` — as telas não precisam mudar.

## Fora desta fase

- Backend, autenticação e integração com prefeitura/empresa de coleta
- Crowdsourcing de posições
