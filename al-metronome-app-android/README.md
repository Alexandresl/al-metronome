# MetriRamp — Android

Versão mobile para Android do **MetriRamp** (originalmente AL Metronome), desenvolvida com **Capacitor + React + Vite + TypeScript (Strict Mode) + Tone.js**, mantendo 100% das funcionalidades da versão Windows com interface e ergonomia adaptadas para uso com uma mão em dispositivos móveis.

## Funcionalidades Mantidas

- **Motor de Áudio (`Tone.js`)**: Agendamento via `Tone.Transport` com timbres `WAV` (`hi.wav` / `lo.wav`), `DIGITAL`, `MECHANICAL` e `BEEP`, além de controle de volume logarítmico.
- **3 Modos de Operação**:
  - **Livre**: Controle de BPM (20–240) com slider tátil e botões de ajuste rápido (`-5`, `-1`, `+1`, `+5`).
  - **Por Tempo (Time Trainer)**: Contagem regressiva em minutos, edição de BPM em pausa (`-1` / `+1`), barra de progresso e parada automática ao concluir.
  - **Velocidade (Speed Trainer)**: Incremento automático de BPM a cada N compassos até atingir o BPM alvo (modo cruzeiro).
- **Fórmulas de Compasso**: 12 assinaturas (`2/4`, `3/4`, `4/4`, `5/4`, `6/4`, `9/4`, `6/8`, `7/8`, `9/8`, `11/8`, `12/8`, `15/8`) com edição individual de batidas (`ACCENT`, `NORMAL`, `MUTE`).
- **Compasso de Contagem (Count-in)**: Preparação de 1 compasso antes de iniciar os treinos.
- **Temas Claro/Escuro e i18n**: Português (`PT`), Inglês (`EN`) e Espanhol (`ES`), com persistência em `localStorage`.

## Adaptações de Usabilidade Mobile

- **Thumb-Zone Action Dock**: Botão principal de Play/Pause (e Abortar nos modos de treino) fixo na barra inferior, respeitando `safe-area-inset-bottom`.
- **Seletor de Compasso em Bottom Sheet**: Modal com botões táteis agrupados por semínima (`x/4`) e colcheia (`x/8`).
- **BeatDisplay Responsivo**: Quebra de linha automática (`flex-wrap`) e numeração de tempos para evitar overflow horizontal em compassos longos como `12/8` e `15/8`.
- **Configurações em Bottom Sheet & Modais In-App**: Substituição de `window.alert()` por modal nativo do app e switches táteis.
- **Keep Awake & StatusBar**: Mantém a tela ativa durante a execução (`@capacitor-community/keep-awake` + fallback `navigator.wakeLock`), sincroniza a barra de status com o tema e trata o botão Voltar do Android.

## Scripts

```bash
npm run dev          # Servidor web local para testes rápidos
npm run typecheck    # Auditoria estática TypeScript (strict, sem any)
npm run lint         # ESLint
npm run build        # Typecheck + build de produção Vite (dist/)
npm run cap:sync     # Build + sincronização com o projeto Android (android/)
npm run cap:open     # Abre o projeto nativo no Android Studio
```

## Gerar APK / Executar no Android

1. Certifique-se de ter o **Android Studio** e o **Android SDK** instalados.
2. Execute `npm run cap:sync` para atualizar os assets em `android/`.
3. Execute `npm run cap:open` (ou abra a pasta `android/` no Android Studio) para rodar no emulador/dispositivo USB ou gerar o APK/AAB em **Build > Build Bundle(s) / APK(s)**.
