/**
 * jetbrains-to-vscode migrator engine:
 * 1. Converts JetBrains XML keymaps (<action id="..."><keyboard-shortcut first-keystroke="..." /></action>)
 *    into VSCode keybindings.json format: [{"key": "...", "command": "..."}]
 * 2. Converts JetBrains .idea/runConfigurations XML (Python, Node, Go)
 *    into VSCode .vscode/launch.json format: {"version": "0.2.0", "configurations": [...]}
 */

const KEYMAP_ACTION_MAP = {
  "GotoClass": "workbench.action.quickOpen",
  "GotoFile": "workbench.action.quickOpen",
  "SearchEverywhere": "workbench.action.quickOpen",
  "FindInPath": "workbench.action.findInFiles",
  "ReplaceInPath": "workbench.action.replaceInFiles",
  "ReformatCode": "editor.action.formatDocument",
  "CommentByLineComment": "editor.action.commentLine",
  "OptimizeImports": "editor.action.organizeImports",
  "RenameElement": "editor.action.rename",
  "FindUsages": "editor.action.referenceSearch.trigger",
  "GotoDeclaration": "editor.action.revealDefinition",
  "GotoImplementation": "editor.action.goToImplementation",
  "RecentFiles": "workbench.action.openRecent",
  "RunClass": "workbench.action.debug.start",
  "Debug": "workbench.action.debug.start",
  "Stop": "workbench.action.debug.stop",
  "Terminal.OpenInTerminal": "workbench.action.terminal.toggleTerminal"
};

function normalizeKeystroke(keystroke) {
  if (!keystroke) return "";
  return keystroke
    .replace(/\bmeta\b/gi, "cmd")
    .replace(/\bcontrol\b/gi, "ctrl")
    .replace(/\s+/g, "+")
    .toLowerCase();
}

export function convertKeymapXml(xmlString) {
  const keybindings = [];
  const actionRegex = /<action\s+id="([^"]+)">([\s\S]*?)<\/action>/g;
  let match;

  while ((match = actionRegex.exec(xmlString)) !== null) {
    const actionId = match[1];
    const body = match[2];
    const shortcutMatch = /<keyboard-shortcut\s+first-keystroke="([^"]+)"/i.exec(body);
    if (shortcutMatch) {
      const rawKey = shortcutMatch[1];
      const normalizedKey = normalizeKeystroke(rawKey);
      const command = KEYMAP_ACTION_MAP[actionId] || `jetbrains.${actionId}`;
      keybindings.push({
        key: normalizedKey,
        command: command,
        when: "editorTextFocus"
      });
    }
  }

  return keybindings;
}

export function convertRunConfigurationsXml(xmlString) {
  const configurations = [];
  const configRegex = /<configuration\s+name="([^"]+)"\s+type="([^"]+)"([\s\S]*?)<\/configuration>/g;
  let match;

  while ((match = configRegex.exec(xmlString)) !== null) {
    const name = match[1];
    const type = match[2];
    const body = match[3];

    let vscodeType = "node";
    let request = "launch";
    let program = "${file}";
    let args = [];

    if (type.toLowerCase().includes("python")) {
      vscodeType = "python";
    } else if (type.toLowerCase().includes("node") || type.toLowerCase().includes("javascript")) {
      vscodeType = "node";
    } else if (type.toLowerCase().includes("go")) {
      vscodeType = "go";
    }

    const scriptMatch = /name="SCRIPT_NAME"\s+value="([^"]+)"/i.exec(body) ||
                        /name="MAIN_FILE"\s+value="([^"]+)"/i.exec(body) ||
                        /<option\s+name="filePath"\s+value="([^"]+)"/i.exec(body);
    if (scriptMatch) {
      program = scriptMatch[1];
    }

    const argsMatch = /name="PARAMETERS"\s+value="([^"]+)"/i.exec(body) ||
                      /name="PROGRAM_PARAMETERS"\s+value="([^"]+)"/i.exec(body);
    if (argsMatch && argsMatch[1]) {
      args = argsMatch[1].split(/\s+/).filter(Boolean);
    }

    configurations.push({
      name: name,
      type: vscodeType,
      request: request,
      program: program,
      args: args.length > 0 ? args : undefined,
      console: "integratedTerminal"
    });
  }

  return {
    version: "0.2.0",
    configurations: configurations
  };
}
