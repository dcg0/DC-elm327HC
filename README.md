# DC-ELM327HC

Aplicación Android para diagnóstico OBD-II con adaptadores ELM327. Incluye Bluetooth clásico SPP y BLE, tablero de sensores, lectura y borrado de códigos de falla (DTC), terminal AT y generación local de reportes PDF.

<p align="center">
  <a href="https://github.com/dcg0/DC-elm327HC/actions/workflows/ci.yml"><img src="https://github.com/dcg0/DC-elm327HC/actions/workflows/ci.yml/badge.svg" alt="Comprobaciones CI"></a>
  <a href="https://github.com/dcg0/DC-elm327HC/actions/workflows/security.yml"><img src="https://github.com/dcg0/DC-elm327HC/actions/workflows/security.yml/badge.svg" alt="Comprobaciones de seguridad"></a>
</p>

![Icono DC-ELM327HC](assets/images/icon.png)

## Repositorio y descargas

- Código fuente: [dcg0/DC-elm327HC](https://github.com/dcg0/DC-elm327HC).
- APK de prueba publicada: [última versión en GitHub Releases](https://github.com/dcg0/DC-elm327HC/releases/latest). La release incluye `app-release.apk` y `SHA256SUMS.txt`.
- También puedes generar una APK debug desde GitHub: abre [Build Android APK](https://github.com/dcg0/DC-elm327HC/actions/workflows/android-apk.yml), elige **Run workflow** y descarga el artefacto `DC-ELM327-debuggable-review-apk` al terminar.

Las APK de revisión son para pruebas en dispositivos. Para distribuir en Google Play, genera una compilación de producción con el perfil EAS `production` y protege las credenciales de firma.

## Funciones

- Escaneo de adaptadores Bluetooth clásico y BLE, con nombre, dirección, modo y estado de emparejamiento.
- Permisos Bluetooth de Android 12+ y permisos de ubicación en versiones anteriores cuando el sistema los requiere.
- Emparejamiento manual cuando el adaptador lo solicita; algunos usan PIN como `0000` o `1234`.
- Conexión SPP con el UUID estándar y perfiles BLE comunes de adaptadores ELM327.
- Handshake ELM327 con `ATZ`, `ATE0`, `ATL0`, `ATS0`, `ATH0`, `ATAT1` y `ATSP0`, reintentos y reconexión ante pérdida del enlace.
- Cola serial para evitar que las lecturas automáticas, la terminal AT y el diagnóstico interfieran entre sí.
- Detección automática del protocolo y fallback entre protocolos OBD-II comunes cuando la ECU no responde a la autodetección.
- Telemetría de los PIDs disponibles: RPM, velocidad, temperaturas, carga, acelerador, MAF, presiones, voltaje del módulo y otros valores estándar.
- Lectura de DTC almacenados (`03`), pendientes (`07`), permanentes (`0A`) y freeze frame (`02`), además de VIN/identificación de ECU y estado de monitores cuando el vehículo los proporciona.
- Base local de códigos con referencias SAE J2012 y referencias OEM seleccionadas por marca, modelo y año. Los códigos no reconocidos aparecen sin una descripción inventada.
- Las fichas de códigos catalogados incluyen síntomas, causas probables, pruebas sugeridas, pasos de reparación y avisos de seguridad; contrástalas con el manual de servicio específico del vehículo.
- Reporte PDF local con lecturas y códigos de la sesión.

La vista previa web sirve para revisar la interfaz, pero un navegador no puede probar el Bluetooth nativo de Android. USB OTG aparece como método previsto en la interfaz, pero el transporte USB aún no está implementado en esta versión.

## Instalar dependencias y validar

Requisitos: Node.js 22 y pnpm 9.12.0. Desde la raíz del repositorio:

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm test
pnpm exec eslint .
```

GitHub Actions ejecuta TypeScript, Vitest y ESLint en cada push y pull request hacia `main`; la configuración está en `.github/workflows/ci.yml`. La prueba `auth.logout` permanece omitida porque depende de su entorno de autenticación.

## Generar una APK con EAS

El archivo [`eas.json`](eas.json) ya define dos perfiles: `preview` genera una APK interna para probar en dispositivos; `production` genera un Android App Bundle para distribución en tienda. Instala EAS CLI e inicia sesión:

```bash
npm install --global eas-cli
eas login
```

Para generar la APK de prueba:

```bash
eas build --platform android --profile preview
```

Para generar el AAB de producción:

```bash
eas build --platform android --profile production
```

Los archivos quedan disponibles en la página de la compilación de EAS. El perfil `preview` es la opción indicada para instalar y probar una APK directamente; el AAB de `production` se distribuye mediante Google Play.

## Generar una APK local

Primero instala las dependencias y genera el proyecto Android nativo, que no se versiona en este repositorio:

```bash
pnpm install --frozen-lockfile
npx expo prebuild --platform android --non-interactive
cd android
./gradlew assembleDebug --no-daemon
```

En Windows, ejecuta el mismo `prebuild` y luego, dentro de `android`, usa:

```powershell
.\gradlew.bat assembleDebug --no-daemon
```

La APK queda en `android/app/build/outputs/apk/debug/app-debug.apk`. `local.properties` es local a cada equipo y no debe subirse al repositorio. Android Studio debe abrir la carpeta `android` generada.

Para instalar una APK debug local en un dispositivo conectado con ADB y depuración USB habilitada:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## Prueba física

1. Instala una APK de prueba en un Android real y concede los permisos Bluetooth que solicite el sistema.
2. Enciende el ELM327 y empareja desde Android si el adaptador lo requiere.
3. Abre la pantalla de conexión, busca el adaptador y conéctalo por SPP o BLE.
4. Comprueba la respuesta `ATZ`, el estado de conexión y las lecturas reales de la ECU.

La detección depende del adaptador, el teléfono, la distancia, la interferencia y los permisos Android. Las funciones disponibles y los datos dependen del vehículo, la ECU y el firmware del adaptador.

## Seguridad

Consulta [SECURITY.md](SECURITY.md) para reportar vulnerabilidades de forma privada. No publiques detalles explotables en issues, discusiones o pull requests.

Las reglas portables de `.gitignore` se mantienen alineadas con la plantilla universal de `dcg0/DC-LAB`; se conservan además las reglas específicas de este proyecto.
