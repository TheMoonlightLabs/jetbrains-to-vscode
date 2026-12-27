# JetBrains to VSCode & Zed Migrator

Zero-upload, in-browser & CLI tool converting JetBrains XML configurations to VSCode/Zed (`keybindings.json`, `launch.json`, and `tasks.json`).
Solves demand signal `sig-018` for developers migrating off JetBrains following subscription price hikes.

## Features
- **Keymap Converter:** Converts `<keyboard-shortcut>` definitions into VSCode `keybindings.json`.
- **Run Configurations Converter:** Converts `.idea/runConfigurations/*.xml` (Python, Node.js, Go) into `.vscode/launch.json`.
- **100% Client-Side:** Zero network requests, ensuring code confidentiality.

## Tests
```bash
npm test
```
