import test from "node:test";
import assert from "node:assert/strict";
import { convertKeymapXml, convertRunConfigurationsXml } from "../src/migrator.mjs";

test("convertKeymapXml converts standard JetBrains keyboard shortcuts into VSCode keybindings", () => {
  const xml = `
<keymap version="1" name="MyCustom" parent="$default">
  <action id="SearchEverywhere">
    <keyboard-shortcut first-keystroke="shift shift" />
  </action>
  <action id="FindInPath">
    <keyboard-shortcut first-keystroke="ctrl shift f" />
  </action>
  <action id="ReformatCode">
    <keyboard-shortcut first-keystroke="ctrl alt l" />
  </action>
</keymap>`;

  const bindings = convertKeymapXml(xml);
  assert.equal(bindings.length, 3);
  assert.equal(bindings[0].command, "workbench.action.quickOpen");
  assert.equal(bindings[0].key, "shift+shift");
  assert.equal(bindings[1].command, "workbench.action.findInFiles");
  assert.equal(bindings[1].key, "ctrl+shift+f");
  assert.equal(bindings[2].command, "editor.action.formatDocument");
});

test("convertRunConfigurationsXml converts Python and Node run configurations into launch.json", () => {
  const xml = `
<component name="ProjectRunConfigurationManager">
  <configuration name="Run Server" type="PythonConfigurationType" factoryName="Python">
    <option name="SCRIPT_NAME" value="$PROJECT_DIR$/server.py" />
    <option name="PARAMETERS" value="--port 8080 --debug" />
  </configuration>
  <configuration name="App Dev" type="NodeJSConfigurationType">
    <option name="filePath" value="src/index.js" />
  </configuration>
</component>`;

  const launchJson = convertRunConfigurationsXml(xml);
  assert.equal(launchJson.version, "0.2.0");
  assert.equal(launchJson.configurations.length, 2);

  const py = launchJson.configurations[0];
  assert.equal(py.name, "Run Server");
  assert.equal(py.type, "python");
  assert.equal(py.program, "$PROJECT_DIR$/server.py");
  assert.deepEqual(py.args, ["--port", "8080", "--debug"]);

  const node = launchJson.configurations[1];
  assert.equal(node.name, "App Dev");
  assert.equal(node.type, "node");
  assert.equal(node.program, "src/index.js");
});

test("convertKeymapXml and convertRunConfigurationsXml safely handle empty inputs", () => {
  assert.deepEqual(convertKeymapXml(""), []);
  assert.deepEqual(convertRunConfigurationsXml("").configurations, []);
});
