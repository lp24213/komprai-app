# 🚀 INSTRUÇÕES PARA GERAR AAB - KOMPRAI

## ⚠️ REQUISITO: Java 17

O Android Gradle Plugin 8.1+ requer **Java 17** ou superior.

### 🔧 Instalar Java 17:

1. **Baixar Java 17:**
   - Acesse: https://adoptium.net/temurin/releases/?version=17
   - Baixe o **JDK 17** (Windows x64)
   - Instale normalmente

2. **Configurar JAVA_HOME:**
   ```powershell
   # No PowerShell (como Administrador):
   setx JAVA_HOME "C:\Program Files\Eclipse Adoptium\jdk-17.0.x-hotspot" /M
   ```

3. **Verificar instalação:**
   ```powershell
   java -version
   # Deve mostrar versão 17.x.x
   ```

### 📦 Gerar AAB:

1. **Executar o script:**
   ```powershell
   .\scripts\build-aab.bat
   ```

   OU manualmente:

2. **Build Next.js:**
   ```bash
   npm run build
   ```

3. **Sync Capacitor:**
   ```bash
   npx cap sync android
   ```

4. **Build AAB:**
   ```bash
   cd android
   .\gradlew.bat bundleRelease
   ```

5. **O AAB estará em:**
   ```
   android\app\build\outputs\bundle\release\app-release.aab
   ```

6. **Copiar para Desktop:**
   - O script automaticamente copia para: `%USERPROFILE%\Desktop\komprai-release.aab`

### ✅ Configurações já prontas:

- ✅ Keystore criado: `android/app/komprai-release.keystore`
- ✅ Senha: `komprai2024`
- ✅ Alias: `komprai`
- ✅ App ID: `br.app.komprai`
- ✅ App Name: `KOMPRAI`
- ✅ Assinatura configurada no build.gradle

### 📱 Upload na Google Play:

1. Acesse: https://play.google.com/console
2. Vá em "Produção" > "Versões" > "Criar nova versão"
3. Faça upload do arquivo: `komprai-release.aab`
4. Preencha as informações da versão
5. Publique!

---

**Nota:** Se não tiver Java 17, instale primeiro. O build não funcionará com Java 11.


