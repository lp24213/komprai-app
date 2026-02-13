# 📱 GERAR AAB PARA GOOGLE PLAY

## ⚡ MÉTODO RÁPIDO:

**Execute este comando:**
```bash
.\scripts\quick-build-aab.bat
```

O script vai:
1. ✅ Buildar o Next.js
2. ✅ Sincronizar com Capacitor
3. ✅ Gerar o AAB assinado
4. ✅ Copiar para `%USERPROFILE%\Desktop\komprai-release.aab`

## ⚠️ IMPORTANTE: Java 17

**O Android Gradle Plugin requer Java 17.**

Se você receber erro sobre Java, instale:
- Download: https://adoptium.net/temurin/releases/?version=17
- Instale o JDK 17
- Reinicie o terminal/PowerShell

## 📋 Configurações já prontas:

- ✅ **Keystore:** `android/app/komprai-release.keystore`
- ✅ **Senha:** `komprai2024`
- ✅ **Alias:** `komprai`
- ✅ **App ID:** `br.app.komprai`
- ✅ **App Name:** KOMPRAI
- ✅ **Versão:** 1.0 (versionCode: 1)
- ✅ **Assinatura:** Configurada

## 📤 Upload na Google Play:

1. Acesse: https://play.google.com/console
2. Selecione seu app (ou crie um novo)
3. Vá em "Produção" > "Versões" > "Criar nova versão"
4. Faça upload do arquivo: `komprai-release.aab` (está na sua Área de Trabalho)
5. Preencha as informações da versão
6. Publique!

---

**Nota:** O primeiro build pode demorar 10-15 minutos (Gradle baixa dependências).


